// Logique pure des outils développeur (SemVer, Conventional Commits, .gitignore).

// ---------- SemVer 2.0.0 ----------
const SEMVER_RE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

export interface SemVer { major: number; minor: number; patch: number; prerelease: string[]; build: string[] }

export function parseSemver(s: string): SemVer | null {
  const m = s.trim().match(SEMVER_RE);
  if (!m) return null;
  return { major: +m[1], minor: +m[2], patch: +m[3], prerelease: m[4] ? m[4].split('.') : [], build: m[5] ? m[5].split('.') : [] };
}

export function formatSemver(v: SemVer): string {
  return `${v.major}.${v.minor}.${v.patch}${v.prerelease.length ? '-' + v.prerelease.join('.') : ''}${v.build.length ? '+' + v.build.join('.') : ''}`;
}

/** Comparaison de précédence SemVer §11 (les métadonnées de build sont ignorées). */
export function compareSemver(a: SemVer, b: SemVer): number {
  for (const k of ['major', 'minor', 'patch'] as const) if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1;
  if (!a.prerelease.length && !b.prerelease.length) return 0;
  if (!a.prerelease.length) return 1;
  if (!b.prerelease.length) return -1;
  const n = Math.max(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < n; i++) {
    const x = a.prerelease[i], y = b.prerelease[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const xn = /^\d+$/.test(x), yn = /^\d+$/.test(y);
    if (xn && yn) { if (+x !== +y) return +x < +y ? -1 : 1; }
    else if (xn) return -1;
    else if (yn) return 1;
    else if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

export function bumpSemver(v: SemVer, kind: 'major' | 'minor' | 'patch' | 'prerelease'): SemVer {
  const base = { ...v, build: [] as string[] };
  if (kind === 'major') return { ...base, major: v.major + 1, minor: 0, patch: 0, prerelease: [] };
  if (kind === 'minor') return { ...base, minor: v.minor + 1, patch: 0, prerelease: [] };
  if (kind === 'patch') return { ...base, patch: v.prerelease.length ? v.patch : v.patch + 1, prerelease: [] };
  const pre = [...v.prerelease];
  const last = pre[pre.length - 1];
  if (!pre.length) return { ...base, patch: v.patch + 1, prerelease: ['0'] };
  if (last !== undefined && /^\d+$/.test(last)) pre[pre.length - 1] = String(+last + 1); else pre.push('0');
  return { ...base, prerelease: pre };
}

/** Une version par ligne : analyse, bumps ; avec plusieurs lignes, tri par précédence. */
export function semverReport(input: string): string {
  const lines = input.split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return 'Enter one or more versions (one per line), e.g. 1.4.0-rc.1+build.5';
  const out: string[] = [];
  const valid: SemVer[] = [];
  for (const l of lines) {
    const v = parseSemver(l);
    if (!v) { out.push(`${l}\n  ✗ Not a valid SemVer 2.0.0 version`); continue; }
    valid.push(v);
    const f = (x: SemVer) => formatSemver(x);
    out.push([
      `${l}`,
      `  Major: ${v.major}   Minor: ${v.minor}   Patch: ${v.patch}`,
      `  Pre-release: ${v.prerelease.length ? v.prerelease.join('.') : '(none)'}`,
      `  Build: ${v.build.length ? v.build.join('.') : '(none)'}`,
      `  Next patch: ${f(bumpSemver(v, 'patch'))}   Next minor: ${f(bumpSemver(v, 'minor'))}   Next major: ${f(bumpSemver(v, 'major'))}`,
      `  Next pre-release: ${f(bumpSemver(v, 'prerelease'))}`,
    ].join('\n'));
  }
  if (valid.length > 1) {
    const sorted = [...valid].sort(compareSemver).map(formatSemver);
    out.push(`Sorted (lowest → highest):\n  ${sorted.join('\n  ')}`);
  }
  return out.join('\n\n');
}

// ---------- Conventional Commits 1.0.0 ----------
export const CC_TYPES = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'] as const;
const CC_HEADER = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;
const CC_HINTS: [RegExp, (typeof CC_TYPES)[number]][] = [
  [/\b(fix(es|ed)?|bug|crash|error|patch|hotfix|repair)\b/i, 'fix'],
  [/\b(doc(s|umentation)?|readme|comment)\b/i, 'docs'],
  [/\b(refactor|restructure|cleanup|clean up|rename)\b/i, 'refactor'],
  [/\b(perf|performance|faster|speed up|optimi[sz]e)\b/i, 'perf'],
  [/\b(test(s|ing)?|spec|coverage)\b/i, 'test'],
  [/\b(ci|pipeline|workflow|github actions)\b/i, 'ci'],
  [/\b(build|webpack|vite|bundle|dependenc(y|ies)|upgrade|bump)\b/i, 'build'],
  [/\b(revert)\b/i, 'revert'],
  [/\b(style|format(ting)?|lint|prettier)\b/i, 'style'],
  [/\b(add(s|ed)?|new|feature|implement|introduce|support)\b/i, 'feat'],
];

/** Normalise un message en Conventional Commit et signale les écarts. Ligne 1 = en-tête ; le reste = corps/pied. */
export function conventionalCommit(input: string): string {
  const raw = input.replace(/\r/g, '').trim();
  if (!raw) return 'Describe the change, e.g. "add retry to http client in api" or "fix(auth)!: drop legacy token".';
  const [first, ...rest] = raw.split('\n');
  const notes: string[] = [];
  let type: string, scope = '', breaking = false, subject: string;
  const m = first.trim().match(CC_HEADER);
  if (m) {
    type = m[1].toLowerCase(); scope = m[2]?.trim() ?? ''; breaking = !!m[3]; subject = m[4].trim();
    if (!(CC_TYPES as readonly string[]).includes(type)) notes.push(`Type "${type}" is not in the standard set (${CC_TYPES.join(', ')})`);
  } else {
    subject = first.trim();
    type = CC_HINTS.find(([re]) => re.test(subject))?.[1] ?? 'chore';
    if (type === 'fix') subject = subject.replace(/^fix(es|ed)?\s+/i, '') || subject;
    const sm = subject.match(/\b(?:in|for|on|of)\s+(?:the\s+)?([a-z][\w/-]{1,24})\s*$/i);
    if (sm) { scope = sm[1].toLowerCase(); subject = subject.slice(0, sm.index).trim(); }
    notes.push(`Type "${type}" inferred from wording — adjust if needed`);
  }
  if (/\bbreaking[ -]change\b/i.test(raw) && !breaking) { breaking = true; notes.push('"BREAKING CHANGE" found: "!" added to the header'); }
  subject = subject.replace(/\.+$/, '');
  subject = subject.charAt(0).toLowerCase() + subject.slice(1);
  const header = `${type}${scope ? `(${scope})` : ''}${breaking ? '!' : ''}: ${subject}`;
  if (header.length > 72) notes.push(`Header is ${header.length} characters (recommended ≤ 72)`);
  const body = rest.join('\n').trim();
  const msg = [header, body].filter(Boolean).join('\n\n');
  return notes.length ? `${msg}\n\n---\n${notes.map((n) => `• ${n}`).join('\n')}` : msg;
}

// ---------- .gitignore ----------
const GI: Record<string, string> = {
  node: 'node_modules/\nnpm-debug.log*\nyarn-error.log*\n.pnpm-store/\n.npm/\n*.tsbuildinfo',
  nextjs: '.next/\nout/\nnext-env.d.ts',
  react: 'build/\ncoverage/',
  vue: 'dist/\n.nuxt/\n.output/',
  python: '__pycache__/\n*.py[cod]\n.venv/\nvenv/\n*.egg-info/\n.pytest_cache/\n.mypy_cache/\ndist/\nbuild/',
  go: '*.exe\n*.test\n*.out\nvendor/\nbin/',
  rust: 'target/\nCargo.lock\n**/*.rs.bk',
  java: '*.class\n*.jar\n*.war\ntarget/\n.gradle/\nbuild/',
  dotnet: 'bin/\nobj/\n*.user\n.vs/\npackages/',
  php: 'vendor/\n.phpunit.result.cache\ncomposer.phar',
  ruby: '*.gem\n.bundle/\nvendor/bundle/\nlog/\ntmp/',
  docker: '.docker/\ndocker-compose.override.yml',
  terraform: '.terraform/\n*.tfstate\n*.tfstate.*\ncrash.log\n*.tfvars',
  macos: '.DS_Store\n.AppleDouble\n.LSOverride\n._*',
  windows: 'Thumbs.db\nehthumbs.db\nDesktop.ini\n$RECYCLE.BIN/',
  linux: '*~\n.directory\n.Trash-*',
  vscode: '.vscode/*\n!.vscode/settings.json\n!.vscode/extensions.json\n*.code-workspace',
  jetbrains: '.idea/\n*.iml\n*.ipr\n*.iws',
  vim: '*.swp\n*.swo\nSession.vim',
  env: '.env\n.env.*\n!.env.example',
  logs: '*.log\nlogs/',
};
const GI_ALIASES: Record<string, string> = { next: 'nextjs', 'next.js': 'nextjs', js: 'node', javascript: 'node', typescript: 'node', ts: 'node', npm: 'node', py: 'python', golang: 'go', csharp: 'dotnet', 'c#': 'dotnet', '.net': 'dotnet', mac: 'macos', osx: 'macos', win: 'windows', idea: 'jetbrains', intellij: 'jetbrains', pycharm: 'jetbrains', vscodium: 'vscode', nuxt: 'vue', rails: 'ruby', laravel: 'php' };
export const GITIGNORE_TEMPLATES = Object.keys(GI);

/** Entrée : noms de modèles séparés par virgules/espaces/lignes (ex. "node, nextjs, macos, vscode"). */
export function gitignoreFor(input: string): string {
  const names = input.toLowerCase().split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
  if (!names.length) return `# Type template names, e.g. "node, nextjs, macos, vscode"\n# Available: ${GITIGNORE_TEMPLATES.join(', ')}`;
  const seen = new Set<string>();
  const parts: string[] = [];
  const unknown: string[] = [];
  for (const n of names) {
    const key = GI[n] ? n : GI_ALIASES[n];
    if (!key) { unknown.push(n); continue; }
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(`# ${key}\n${GI[key]}`);
  }
  if (unknown.length) parts.push(`# Unknown template(s): ${unknown.join(', ')}\n# Available: ${GITIGNORE_TEMPLATES.join(', ')}`);
  return parts.join('\n\n');
}

// ---------- Bac à sable JavaScript ----------
/** Document srcdoc d'une iframe `sandbox="allow-scripts"` : console relayée à la page parente par postMessage. */
export function jsSandboxDoc(code: string): string {
  const shim =
    "(function(){var s=function(l){parent.postMessage({st:'log',line:l},'*')};" +
    "var f=function(a){return Array.prototype.map.call(a,function(x){try{return typeof x==='object'&&x!==null?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')};" +
    "console.log=console.info=console.debug=function(){s(f(arguments))};" +
    "console.warn=function(){s('WARN: '+f(arguments))};console.error=function(){s('ERR: '+f(arguments))};" +
    "window.onerror=function(m){s('Error: '+m);return true};" +
    "window.onunhandledrejection=function(e){s('Error (promise): '+(e.reason&&e.reason.message||e.reason))};})();";
  return `<!doctype html><meta charset="utf-8"><script>${shim}</script><script>${code.replace(/<\/script/gi, '<\\/script')}</script>`;
}
