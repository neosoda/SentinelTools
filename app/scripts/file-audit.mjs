// Audit des outils à entrée fichier : fournit un vrai fichier (PNG/JPEG/PDF/WAV/WebM/ZIP) et vérifie
// qu'un résultat réel est produit (téléchargement, aperçu, canvas, texte) sans erreur interne.
// Usage : serveur statique sur app/out (8899) ; node scripts/file-audit.mjs [--json out.json]
import { chromium } from 'playwright';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const BASE = process.env.BASE_URL || 'http://localhost:8899';
const slugs = readdirSync(join(root, 'out/tools')).sort();
const dir = mkdtempSync(join(tmpdir(), 'st-fixtures-'));
const BAD = /no engine yet|Cannot (read|mix|convert)|is not a function|is not defined|\bundefined\b|\[object |NaN(?!\w)|TypeError|ReferenceError|Maximum call stack/;
const launch = process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] } : {};
const browser = await chromium.launch(launch);

// ---- fixtures ----
const fx = {};
{
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++) { const p = pdf.addPage([400, 300]); p.drawText(`SentinelTools test page ${i}`, { x: 40, y: 220, size: 20, font }); }
  fx.pdf = join(dir, 'sample.pdf'); writeFileSync(fx.pdf, await pdf.save());
  const zip = new JSZip(); zip.file('hello.txt', 'hello'); zip.file('data/a.csv', 'a,b\n1,2');
  fx.zip = join(dir, 'sample.zip'); writeFileSync(fx.zip, await zip.generateAsync({ type: 'nodebuffer' }));
  fx.txt = join(dir, 'sample.txt'); writeFileSync(fx.txt, 'Hello SentinelTools\nline 2\n');
  // Independent AES-GCM fixture for the decrypt-file audit.
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode('sentinel-file-test-only'), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new Uint8Array(readFileSync(fx.txt)));
  fx.enc = join(dir, 'sample.txt.enc');
  writeFileSync(fx.enc, Buffer.concat([salt, iv, Buffer.from(ciphertext)]));
  // WAV 1 s, 440 Hz, 16-bit mono 22.05 kHz
  const sr = 22050, n = sr, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / sr) * 12000), 44 + i * 2);
  fx.wav = join(dir, 'sample.wav'); writeFileSync(fx.wav, buf);
  // images + webm générés dans le navigateur (canvas / MediaRecorder)
  const pg = await browser.newPage();
  await pg.goto(BASE + '/');
  const media = await pg.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d');
    const draw = (t) => { x.fillStyle = '#e8eef7'; x.fillRect(0, 0, 320, 200); x.fillStyle = '#c0392b'; x.fillRect(20 + t, 30, 120, 90); x.fillStyle = '#1b2a41'; x.font = '24px sans-serif'; x.fillText('Sentinel', 40, 160); };
    draw(0);
    const b64 = (blob) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(blob); });
    const toBlob = (t, q) => new Promise((r) => c.toBlob(r, t, q));
    const out = { png: await b64(await toBlob('image/png')), jpg: await b64(await toBlob('image/jpeg', 0.9)), webp: await b64(await toBlob('image/webp', 0.9)) };
    try {
      const rec = new MediaRecorder(c.captureStream(15), { mimeType: 'video/webm' }); const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data); const done = new Promise((r) => (rec.onstop = r)); rec.start();
      for (let i = 0; i < 20; i++) { draw(i * 5); await new Promise((r) => setTimeout(r, 60)); }
      rec.stop(); await done; out.webm = await b64(new Blob(chunks, { type: 'video/webm' }));
    } catch { /* pas de MediaRecorder */ }
    return out;
  });
  await pg.close();
  for (const [k, v] of Object.entries(media)) { fx[k] = join(dir, 'sample.' + k); writeFileSync(fx[k], Buffer.from(v, 'base64')); }
}
const pick = (accept) => {
  if (/pdf/.test(accept)) return fx.pdf;
  if (/audio\/\*,video/.test(accept)) return fx.wav;
  if (/^audio/.test(accept)) return fx.wav;
  if (/^video/.test(accept)) return fx.webm;
  if (/image/.test(accept)) return fx.png;
  if (/zip/.test(accept)) return fx.zip;
  if (/docx|pptx|woff|ttf/.test(accept)) return null;
  return fx.txt;
};

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const findings = []; const ok = []; const skipped = []; const weak = [];
const snapshot = (page) => page.evaluate(() => {
  const m = document.querySelector('main') || document.body;
  const nonBlank = [...m.querySelectorAll('canvas')].some((c) => { try { const d = c.getContext('2d').getImageData(0, 0, Math.min(c.width, 64), Math.min(c.height, 64)).data; return d.some((v, i) => i % 4 === 3 && v > 0); } catch { return true; } });
  return { text: m.innerText.replace(/\s+/g, ' ').split('More in')[0], dl: m.querySelectorAll('a[download], a[href^="blob:"]').length, img: m.querySelectorAll('img[src^="blob:"], img[src^="data:"]').length, canvas: nonBlank, vid: m.querySelectorAll('video[src], audio[src]').length };
});

async function audit(page, slug) {
  const errs = []; const onErr = (e) => errs.push(e.message.slice(0, 120)); page.on('pageerror', onErr);
  let downloaded = 0; const checks = [];
  const onDl = (d) => { downloaded++; checks.push((async () => {
    const buf = readFileSync(await d.path()); const name = d.suggestedFilename(); const h = buf.subarray(0, 8);
    if (!buf.length) return `${name}: fichier vide`;
    if (/\.pdf$/i.test(name)) { if (h.subarray(0, 4).toString() !== '%PDF') return `${name}: pas un PDF`; try { const n = (await PDFDocument.load(buf, { ignoreEncryption: true })).getPageCount(); if (n < 1) return `${name}: 0 page`; } catch (e) { return `${name}: PDF illisible (${e.message.slice(0, 40)})`; } }
    if (/\.png$/i.test(name) && h[1] !== 0x50) return `${name}: pas un PNG`;
    if (/\.jpe?g$/i.test(name) && !(h[0] === 0xff && h[1] === 0xd8)) return `${name}: pas un JPEG`;
    if (/\.zip$/i.test(name) && h.subarray(0, 2).toString() !== 'PK') return `${name}: pas un ZIP`;
    return null;
  })().catch((e) => `download: ${e.message.slice(0, 50)}`)); };
  page.on('download', onDl);
  await page.goto(`${BASE}/tools/${slug}/`, { waitUntil: 'domcontentloaded', timeout: 20000 }); await page.waitForTimeout(500);
  const input = page.locator('main input[type=file]').first();
  const accept = (await input.getAttribute('accept')) || '';
  // The binary crypto pair has a byte-for-byte browser journey; also supply valid inputs here.
  const cryptoTool = slug === 'encrypt-file' || slug === 'decrypt-file';
  const file = slug === 'decrypt-file' ? fx.enc : pick(accept);
  if (cryptoTool) await page.locator('main input[type=password]').fill('sentinel-file-test-only');
  if (!file) { skipped.push(`${slug} (${accept})`); page.off('pageerror', onErr); page.off('download', onDl); return; }
  if (!file) return;
  const before = await snapshot(page);
  await input.setInputFiles(accept.includes('multi') || (await input.evaluate((e) => e.multiple)) ? [file, file === fx.png ? fx.jpg : file] : file);
  await page.waitForTimeout(1800);
  const action = page.locator('main button:visible', { hasText: /^(Run|Process|Convert|Merge|Split|Compress|Generate|Apply|Create|Extract|Export|Rotate|Start|Build|Add|Remove|Protect|Unlock|Encrypt|Decrypt|Flatten|Redact|Sign|Crop|Resize|Trim|Join|Analy|Inspect|Make|Stitch|Download|Save)/i });
  for (let i = 0; i < Math.min(2, await action.count()); i++) { await action.nth(i).click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(1500); }
  const after = await snapshot(page);
  for (const r of await Promise.all(checks)) if (r) findings.push({ slug, kind: 'bad-download', detail: r });
  const body = after.text; const bad = body.match(BAD);
  const strong = downloaded > 0 || after.dl > before.dl || after.img > before.img || (after.canvas && !before.canvas) || after.vid > before.vid;
  const textOnly = !strong && after.text.replace(/sample\.\w+/g, '').replace(/\(\d[\d.]* ?KB\)/g, '') !== before.text.replace(/sample\.\w+/g, '').replace(/\(\d[\d.]* ?KB\)/g, '');
  const produced = downloaded > 0 || after.dl > before.dl || after.img > before.img || (after.canvas && !before.canvas) || after.vid > before.vid || after.text !== before.text;
  if (bad) findings.push({ slug, kind: 'error', detail: body.slice(Math.max(0, bad.index - 60), bad.index + 100) });
  else if (!produced) findings.push({ slug, kind: 'no-output', detail: `accept=${accept}` });
  else { ok.push(slug); if (textOnly) weak.push(slug); }
  if (errs.length) findings.push({ slug, kind: 'pageerror', detail: errs[0] });
  page.off('pageerror', onErr); page.off('download', onDl);
}

const targets = slugs.filter((s) => !process.env.ONLY || process.env.ONLY.split(',').includes(s));
const N = 4;
await Promise.all(Array.from({ length: N }, async (_, i) => {
  const page = await ctx.newPage();
  for (const s of targets.filter((_, j) => j % N === i)) {
    try {
      const has = await (async () => { await page.goto(`${BASE}/tools/${s}/`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(300); return page.locator('main input[type=file]').count(); })();
      if (has) await audit(page, s);
    } catch (e) { findings.push({ slug: s, kind: 'audit-failure', detail: e.message.slice(0, 100) }); }
  }
  await page.close();
}));
await browser.close();
findings.sort((a, b) => a.kind.localeCompare(b.kind) || a.slug.localeCompare(b.slug));
const j = process.argv.indexOf('--json'); if (j > 0) writeFileSync(process.argv[j + 1], JSON.stringify({ ok, weak, skipped, findings }, null, 1));
console.log(`sortie textuelle seule (${weak.length}): ${weak.join(', ')}`);
console.log(`OK ${ok.length} · ignorés ${skipped.length} (${skipped.slice(0, 6).join('; ')}) · constats ${findings.length}`);
for (const f of findings) console.log(`${f.kind.padEnd(14)} ${f.slug.padEnd(30)} ${f.detail}`);
process.exit(findings.length ? 1 : 0);
