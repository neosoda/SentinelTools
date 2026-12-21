// Recette locale complète : enchaîne les validations et pilote le serveur statique de
// recette (scripts/serve-out.mjs) — démarrage, sonde /healthz, arrêt garanti.
// Aucune dépendance externe, aucun Docker, aucun accès réseau sortant.
//
// Usage : node scripts/verify-full.mjs [--skip-build] [--only e2e,journeys,behavior,files,a11y]
// Étapes : typecheck, vitest, build, smoke, check-pages, puis serveur + e2e, journeys,
// behavior, files, a11y. Code de sortie non nul si une étape échoue ; rien n'est masqué.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const appDir = fileURLToPath(new URL('..', import.meta.url));
const PORT = process.env.PORT || '8899';
const BASE = `http://127.0.0.1:${PORT}`;

const args = process.argv.slice(2);
const skipBuild = args.includes('--skip-build');
const onlyIdx = args.indexOf('--only');
const only = onlyIdx > 0 ? new Set(args[onlyIdx + 1].split(',')) : null;
const want = (name) => !only || only.has(name);

const results = [];
function run(step, command, argsList, options = {}) {
  return new Promise((resolve) => {
    const label = `=== ${step} ===`;
    console.log(`\n${label}`);
    const child = spawn(command, argsList, {
      cwd: appDir,
      stdio: 'inherit',
      shell: false,
      env: { ...process.env, ...options.env },
    });
    child.on('error', (e) => {
      console.error(`${step}: échec de lancement: ${e.message}`);
      results.push([step, false]);
      resolve(false);
    });
    child.on('exit', (code, signal) => {
      const ok = code === 0 && !signal;
      results.push([step, ok, code, signal]);
      resolve(ok);
    });
  });
}

const node = process.execPath;
const script = (name) => path.join(appDir, 'scripts', name);

async function waitHealthz(timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/healthz`);
      if (res.status === 200) return true;
    } catch {
      /* pas encore prêt */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

let server = null;
async function startServer() {
  server = spawn(node, [script('serve-out.mjs')], {
    cwd: appDir,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT },
  });
  server.stdout.on('data', (d) => process.stdout.write(`[serve] ${d}`));
  server.stderr.on('data', (d) => process.stderr.write(`[serve] ${d}`));
  const ready = await waitHealthz();
  if (!ready) {
    console.error('serve-out: /healthz ne répond pas — arrêt.');
    stopServer();
    return false;
  }
  console.log(`serve-out prêt sur ${BASE}`);
  return true;
}

function stopServer() {
  if (server && !server.killed) {
    server.kill('SIGTERM');
    server = null;
  }
}

process.on('SIGINT', () => { stopServer(); process.exit(130); });
process.on('SIGTERM', () => { stopServer(); process.exit(143); });

try {
  if (!only) {
    if (!skipBuild) {
      await run('typecheck', node, [path.join(appDir, 'node_modules', 'typescript', 'bin', 'tsc'), '--noEmit']);
      await run('vitest', node, [path.join(appDir, 'node_modules', 'vitest', 'vitest.mjs'), 'run']);
      await run('build', node, [path.join(appDir, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build']);
    }
    await run('smoke', node, [script('smoke.mjs')]);
    await run('check-pages', node, [script('check-pages.mjs')]);
  }

  const browserSteps = [
    ['e2e', 'e2e-check.mjs'],
    ['journeys', 'journeys.mjs'],
    ['behavior', 'behavior-audit.mjs'],
    ['files', 'file-audit.mjs'],
    ['a11y', 'a11y-audit.mjs'],
  ].filter(([name]) => want(name));

  if (browserSteps.length) {
    if (!(await startServer())) {
      for (const [name] of browserSteps) results.push([name, false, null, 'serveur indisponible']);
    } else {
      for (const [name, file] of browserSteps) {
        await run(name, node, [script(file)], { env: { BASE_URL: BASE } });
      }
    }
  }
} finally {
  stopServer();
}

console.log('\n=== Résumé verify:full ===');
let failed = 0;
for (const [step, ok, code, signal] of results) {
  if (!ok) failed++;
  const detail = ok ? '' : ` (code=${code ?? '?'}${signal ? ` signal=${signal}` : ''})`;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${step}${detail}`);
}
console.log(failed ? `\n${failed} étape(s) en échec.` : '\nToutes les étapes passent.');
process.exit(failed ? 1 : 0);
