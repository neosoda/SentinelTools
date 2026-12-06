// Smoke test: serve out/ and check key routes return 200 + expected content
import http from 'http';
import fs from 'fs';
import path from 'path';

const root = 'out';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mjs': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.resolve(root, '.' + p);
  if (!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    // SPA fallback to 404.html
    const nf = path.join(root, '404.html');
    res.writeHead(404, { 'content-type': 'text/html' });
    res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : '404');
    return;
  }
  res.writeHead(200, { 'content-type': mime[path.extname(f)] ?? 'application/octet-stream' });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(4871, r));

const checks = [
  ['/', 200, 'SentinelTools'],
  ['/network/', 200, 'Network'],
  ['/tools/ipv4-subnet-calculator/', 200, 'IPv4 Subnet Calculator'],
  ['/tools/dns-record-generator/', 200, 'DNS Record Generator'],
  ['/tools/pdf-to-epub/', 200, 'EPUB'],
  ['/tools/passphrase-generator/', 200, 'Passphrase'],
  ['/tools/csv-transpose/', 200, 'CSV'],
  ['/tools/wordle-solver/', 200, 'Wordle'],
  ['/tools/currency-converter/', 200, 'Currency'],
  ['/tools/svg-to-pdf/', 200, 'SVG'],
  ['/pdf/', 200, 'PDF'],
  ['/tools/this-tool-does-not-exist/', 404, null],
  ['/pdf.worker.min.mjs', 200, null],
];
let fail = 0;
for (const [url, code, needle] of checks) {
  const res = await fetch('http://127.0.0.1:4871' + url);
  const body = res.status === 200 ? await res.text() : '';
  const ok = res.status === code && (!needle || body.includes(needle));
  if (!ok) fail++;
  console.log(`${ok ? 'OK ' : 'FAIL'} ${res.status} ${url}${needle ? ' ~ ' + needle : ''}`);
}
server.close();
process.exit(fail ? 1 : 0);
