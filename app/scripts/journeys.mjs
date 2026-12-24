// Parcours fonctionnels ciblés (outils dont la sortie n'est pas un simple texte) : chaque assertion vérifie un résultat réel.
// Usage : serveur sur BASE_URL (défaut 8899) ; node scripts/journeys.mjs
import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://localhost:8899';
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] } : {});
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const results = [];
const check = (name, ok, extra = '') => results.push([name, !!ok, extra]);
const open = async (slug) => { await page.goto(`${BASE}/tools/${slug}/`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(600); };
const main = () => page.locator('main');
const ta = (i = 0) => page.locator('main textarea:visible').nth(i);

async function pdfFrom(slug, text, btn) {
  await open(slug);
  if (text !== null) await ta(0).fill(text);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.getByRole('button', { name: btn }).first().click()]);
  const buf = readFileSync(await dl.path());
  const doc = await PDFDocument.load(buf);
  return { pages: doc.getPageCount(), size: buf.length, name: dl.suggestedFilename() };
}

// PDF depuis texte / Markdown / HTML
for (const [slug, input] of [['text-to-pdf', 'Bonjour SentinelTools\nDeuxième ligne'], ['markdown-to-pdf', '# Titre\n\n- a\n- b'], ['html-to-pdf', '<h1>Hi</h1><p>para</p>']]) {
  try { const r = await pdfFrom(slug, input, /Download|Generate|Create|Export|Convert|Save/i); check(`${slug} -> PDF valide`, r.pages >= 1 && r.size > 500, `${r.pages}p ${r.size}o`); }
  catch (e) { check(`${slug} -> PDF valide`, false, e.message.slice(0, 80)); }
}

// QR / Wi-Fi / vCard : l'image change quand la saisie change
for (const slug of ['qr-generator', 'wifi-qr', 'vcard-qr']) {
  await open(slug);
  const sig = () => page.evaluate(() => { const m = document.querySelector('main'); const c = m.querySelector('canvas'); const i = m.querySelector('img[src^="data:"], img[src^="blob:"]'); return (c ? c.toDataURL() : '') + (i ? i.src : ''); });
  const a = await sig();
  const box = ta(0); (await box.count()) ? await box.fill('https://example.com/changed?x=' + slug) : await page.locator('main input:visible').first().fill('changed-' + slug);
  await page.waitForTimeout(700);
  const b = await sig();
  check(`${slug} : le QR est régénéré`, a !== b && b.length > 200);
}

// Chiffrement : aller-retour AES-GCM
await open('encrypt-text');
await page.locator('main input[type=password]').fill('sentinel-test-only');
await ta(0).fill('Message secret 123');
await page.getByRole('button', { name: /^Encrypt/ }).click(); await page.waitForTimeout(800);
const cipher = await ta(1).inputValue().catch(() => '');
check('encrypt-text : produit un chiffré base64 distinct', cipher.length > 20 && !cipher.includes('secret'));
await ta(0).fill(cipher);
await page.getByRole('button', { name: /^Decrypt/ }).click(); await page.waitForTimeout(800);
check('encrypt-text : déchiffrement restitue le message', (await ta(1).inputValue()).includes('Message secret 123'));

// File crypto: real downloads, wrong-password rejection and byte equality.
const filePlain = Buffer.from([0, 1, 2, 0xff, 0x80, 10, 0, 42]);
const fixturePassword = 'sentinel-file-test-only';
await open('encrypt-file');
await page.locator('main input[type=file]').setInputFiles({ name: 'fixture.bin', mimeType: 'application/octet-stream', buffer: filePlain });
await page.locator('main input[type=password]').fill(fixturePassword);
await page.getByRole('button', { name: /^Encrypt$/ }).click();
const encLink = main().locator('a[download]');
await encLink.waitFor({ timeout: 15000 });
const [encDownload] = await Promise.all([page.waitForEvent('download'), encLink.click()]);
const encBytes = readFileSync(await encDownload.path());
check('encrypt-file: binary envelope + .enc filename', encBytes.length === filePlain.length + 44 && !encBytes.equals(filePlain) && encDownload.suggestedFilename() === 'fixture.bin.enc');
await open('decrypt-file');
await page.locator('main input[type=file]').setInputFiles({ name: 'fixture.bin.enc', mimeType: 'application/octet-stream', buffer: encBytes });
await page.locator('main input[type=password]').fill('incorrect-password');
await page.getByRole('button', { name: /^Decrypt$/ }).click();
await main().getByRole('alert').waitFor({ timeout: 15000 });
check('decrypt-file: rejects wrong password without a downloadable result', await main().locator('a[download]').count() === 0);
await page.locator('main input[type=password]').fill(fixturePassword);
await page.getByRole('button', { name: /^Decrypt$/ }).click();
const decLink = main().locator('a[download]');
await decLink.waitFor({ timeout: 15000 });
const [decDownload] = await Promise.all([page.waitForEvent('download'), decLink.click()]);
check('decrypt-file: exact binary round trip', readFileSync(await decDownload.path()).equals(filePlain) && decDownload.suggestedFilename() === 'fixture.bin');

// Générateurs
await open('lorem-ipsum');
const l1 = await ta(0).inputValue();
await page.locator('main input[type=number]').first().fill('5'); await page.waitForTimeout(400);
check('lorem-ipsum : nombre de paragraphes pris en compte', (await ta(0).inputValue()).split(/\n\s*\n/).length === 5 && l1 !== '');
for (const slug of ['mock-json', 'mock-csv', 'mock-data-generator']) {
  await open(slug);
  const t = await ta(0).inputValue();
  await page.locator('main input[type=number]').first().fill('7'); await page.waitForTimeout(500);
  const t2 = await ta(0).inputValue();
  const rows = /csv/.test(slug) ? t2.trim().split('\n').length - 1 : (() => { try { return JSON.parse(t2).length; } catch { return t2.trim().split('\n').length; } })();
  check(`${slug} : 7 lignes générées`, rows === 7 && t !== t2, `rows=${rows}`);
}
await open('random-picker');
await ta(0).fill('a\nb\nc');
await page.getByRole('button', { name: /Generate|Roll|Pick/i }).first().click(); await page.waitForTimeout(400);
check('random-picker : produit un résultat parmi la liste', /\b[abc]\b/.test((await main().innerText()).split('Generate')[1] || ''));

// Playgrounds HTML/CSS : l'iframe reflète le code
for (const slug of ['html-playground', 'css-playground']) {
  await open(slug);
  await ta(0).fill(slug === 'html-playground' ? '<h1 id="x">PLAY-OK</h1>' : '.box{color:red}');
  await page.waitForTimeout(500);
  const doc = await page.locator('main iframe').first().getAttribute('srcdoc');
  check(`${slug} : aperçu iframe mis à jour`, /PLAY-OK|color:red/.test(doc || ''));
}
// Code → image
await open('code-to-image');
const cv = () => page.evaluate(() => document.querySelector('main canvas')?.toDataURL().length ?? 0);
const c1 = await cv(); await ta(0).fill('const answer = 42;\nconsole.log(answer);'); await page.waitForTimeout(700);
check('code-to-image : canvas redessiné', (await cv()) !== c1 && (await cv()) > 500);

// DOCX / PPTX -> PDF : une diapositive par page, texte extrait (entités décodées)
{
  const dir = mkdtempSync(join(tmpdir(), 'st-office-'));
  const ct = '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>';
  const docx = new JSZip(); docx.file('[Content_Types].xml', ct);
  docx.file('word/document.xml', '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + Array.from({ length: 70 }, (_, i) => `<w:p><w:r><w:t>Paragraphe ${i + 1} Tom &amp; Jerry</w:t></w:r></w:p>`).join('') + '</w:body></w:document>');
  const pptx = new JSZip(); pptx.file('[Content_Types].xml', ct);
  for (const i of [1, 2, 10]) pptx.file(`ppt/slides/slide${i}.xml`, `<p:sld xmlns:p="x" xmlns:a="y"><a:p><a:r><a:t>Slide ${i} titre</a:t></a:r></a:p></p:sld>`);
  const files = { docx: join(dir, 't.docx'), pptx: join(dir, 't.pptx') };
  writeFileSync(files.docx, await docx.generateAsync({ type: 'nodebuffer' })); writeFileSync(files.pptx, await pptx.generateAsync({ type: 'nodebuffer' }));
  for (const [slug, f, minPages, exact] of [['docx-to-pdf', files.docx, 2, false], ['pptx-to-pdf', files.pptx, 3, true]]) {
    try {
      await open(slug);
      await page.locator('main input[type=file]').first().setInputFiles(f); await page.waitForTimeout(800);
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.getByRole('button', { name: /Convert|Run|Download|Create|Generate/i }).first().click()]);
      const doc = await PDFDocument.load(readFileSync(await dl.path()));
      check(`${slug} : ${exact ? minPages + ' diapositives = ' + minPages + ' pages' : 'document long -> plusieurs pages'}`, exact ? doc.getPageCount() === minPages : doc.getPageCount() >= minPages, `${doc.getPageCount()} pages`);
    } catch (e) { check(`${slug} -> PDF`, false, e.message.slice(0, 80)); }
  }
}

// Consolidation : outils fusionnés, champs conditionnels, confidentialité DoH, français, hors ligne
{
  await page.goto(`${BASE}/tools/ip-converter/`, { waitUntil: 'domcontentloaded' });
  check('ancienne adresse ip-converter -> ip-representations', page.url().endsWith('/tools/ip-representations/'), page.url());
  await page.goto(`${BASE}/subnetting/vlsm-calculator`, { waitUntil: 'domcontentloaded' });
  check('ancienne adresse networking-toolbox redirigée', page.url().endsWith('/tools/vlsm-calculator/'), page.url());
  await page.evaluate(() => localStorage.setItem('sentinelstudio_favorites_v1', JSON.stringify(['cidr-union', 'random-hex'])));
  await page.goto(`${BASE}/favorites/`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(600);
  check('favoris : les outils fusionnés suivent', /CIDR Aggregator/.test(await main().innerText()) && /Secret Key Generator/.test(await main().innerText()));

  await open('dns-record-generator');
  await page.locator('main select').first().selectOption('SRV'); await page.waitForTimeout(300);
  check('dns-record-generator : champs SRV affichés', /Weight/.test(await main().innerText()) && !/Latitude/.test(await main().innerText()));

  const sent = [];
  await ctx.route(/dns\.google|cloudflare-dns|quad9/, (r) => { sent.push(r.request().url()); return r.fulfill({ json: { Status: 0, AD: true, Answer: [{ name: 'x', type: 16, TTL: 60, data: 'v=spf1 ip4:192.0.2.0/24 -all' }] }, headers: { 'access-control-allow-origin': '*' } }); });
  await open('dns-spf-check');
  await page.locator('main input').first().fill('example.org'); await page.waitForTimeout(400);
  check('DoH : aucune requête pendant la saisie', sent.length === 0, `${sent.length}`);
  await page.getByRole('button', { name: /^\s*Run/ }).first().click(); await page.waitForTimeout(500);
  check('dns-spf-check : évaluation après clic', sent.length > 0 && /-all/.test(await main().innerText()));

  await open('password-generator');
  const list = await page.locator('main ul code').allInnerTexts();
  check('password-generator : 4 propositions complètes', list.length === 4 && list.every((p) => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p)));
  await open('dkim-keygen'); await page.waitForTimeout(2500);
  check('dkim-keygen : clé privée fournie', /BEGIN PRIVATE KEY/.test(await main().innerText()));

  const fr = await browser.newContext({ locale: 'fr-FR' });
  const p2 = await fr.newPage();
  await p2.goto(`${BASE}/tools/network-concepts/`); await p2.waitForTimeout(900);
  const t = await p2.locator('main').innerText();
  check('français suivi automatiquement (langue système)', /Notion réseau|Notions réseau/.test(t) && /Le nombre après la barre/.test(t));
  // Hors ligne : la page visitée reste utilisable (contexte sécurisé : localhost ou HTTPS)
  await p2.evaluate(() => navigator.serviceWorker.ready); await p2.reload(); await p2.waitForTimeout(900);
  await fr.setOffline(true);
  await p2.reload(); await p2.waitForTimeout(700);
  check('hors ligne : page visitée disponible', /Le nombre après la barre/.test(await p2.locator('main').innerText()));
  await fr.close();
}

await browser.close();
let fail = 0;
for (const [n, ok, x] of results) { if (!ok) fail++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); }
console.log(`\n${results.length - fail}/${results.length} parcours OK`);
process.exit(fail ? 1 : 0);
