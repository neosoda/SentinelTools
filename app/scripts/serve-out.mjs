// Serveur statique local de recette pour l'export Next.js (app/out).
// Sans aucune dépendance : réplique nginx.conf (try_files, 404, /healthz, en-têtes de
// sécurité de security-headers.inc) et évite l'erreur EMFILE rencontrée avec `serve`
// sous Windows : chaque fichier est lu en une opération bornée (ouverture/fermeture
// immédiate), sans stream persistant ni watcher.
//
// Usage : node scripts/serve-out.mjs  (PORT=8899 par défaut, HOST=127.0.0.1)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../out', import.meta.url));
// Mêmes redirections que legacy-redirects.conf (outils fusionnés, anciennes adresses).
const legacy = JSON.parse(readFileSync(new URL('../src/data/legacy-routes.json', import.meta.url), 'utf8'));
const REDIRECTS = new Map([
  ...Object.entries(legacy.aliases).map(([a, b]) => [`/tools/${a}`, `/tools/${b}/`]),
  ...Object.entries(legacy.networkingToolbox),
]);
const PORT = Number(process.env.PORT || 8899);
const HOST = process.env.HOST || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json',
  '.wasm': 'application/wasm',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.csv': 'text/csv; charset=utf-8',
};

// Identique à security-headers.inc (CSP de production, allowlist DoH incluse).
const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'SAMEORIGIN',
  'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=()',
  'cross-origin-opener-policy': 'same-origin',
  'content-security-policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; connect-src 'self' blob: data: https://dns.google https://cloudflare-dns.com https://dns.quad9.net:5053; frame-src 'self' blob: data:; child-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
};

function resolveFile(urlPath) {
  // try_files $uri $uri/ $uri/index.html =404 (nginx.conf), avec rejet de traversal.
  let p;
  try {
    p = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  } catch {
    return null;
  }
  if (p.includes('\0')) return null;
  const abs = path.resolve(root, '.' + p);
  if (abs !== root && !abs.startsWith(root + path.sep)) return null;
  const candidates = [abs];
  if (p.endsWith('/')) candidates.push(path.join(abs, 'index.html'));
  else {
    candidates.push(path.join(abs, 'index.html'), abs + '.html');
  }
  for (const c of candidates) {
    try {
      if (existsSync(c) && statSync(c).isFile()) return c;
    } catch {
      /* candidat illisible : suivant */
    }
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const urlPath = req.url || '/';

  if (urlPath === '/healthz') {
    res.writeHead(200, { ...SECURITY_HEADERS, 'content-type': 'text/plain; charset=utf-8' });
    res.end('ok\n');
    return;
  }

  const target = REDIRECTS.get(urlPath.split('?')[0].replace(/(.)\/$/, '$1'));
  if (target) {
    res.writeHead(301, { ...SECURITY_HEADERS, location: target });
    res.end();
    return;
  }

  const file = resolveFile(urlPath);
  if (!file) {
    let body = '404';
    try {
      body = await readFile(path.join(root, '404.html'));
    } catch {
      /* 404.html absent : corps minimal */
    }
    res.writeHead(404, { ...SECURITY_HEADERS, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
    res.end(body);
    return;
  }

  try {
    const body = await readFile(file);
    const ext = path.extname(file).toLowerCase();
    const headers = { ...SECURITY_HEADERS, 'content-type': MIME[ext] ?? 'application/octet-stream' };
    if (file.includes(`${path.sep}_next${path.sep}`)) headers['cache-control'] = 'public, max-age=31536000, immutable';
    else if (ext === '.html') headers['cache-control'] = 'no-cache';
    else headers['cache-control'] = 'public, max-age=86400';
    res.writeHead(200, headers);
    res.end(body);
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('500 ' + String(e && e.code || e));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`serve-out: ${root} sur http://${HOST}:${PORT} (healthz: /healthz)`);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1000).unref();
  });
}
