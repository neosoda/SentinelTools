// Audit comportemental : chaque outil doit réagir à une entrée réelle et ne jamais afficher d'erreur interne.
// Usage : (serveur statique sur app/out, port 8899)  node scripts/behavior-audit.mjs [--json out.json]
import { chromium } from 'playwright';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const BASE = process.env.BASE_URL || 'http://localhost:8899';
const slugs = readdirSync(join(root, 'out/tools')).sort();
const BAD = /no engine yet|Cannot (read|mix|convert)|is not a function|is not defined|\bundefined\b|\[object |NaN(?!\w)|Unexpected token|TypeError|ReferenceError|Maximum call stack/;
const BAD_AFTER = /no engine yet|Cannot (read|mix|convert)|is not a function|is not defined|\bundefined\b|\[object |NaN(?!\w)|TypeError|ReferenceError|Maximum call stack/;
const SAMPLE = '  Hello   World. This is a test, hello again!  \n\n<b>Bold</b> &amp; &lt;i&gt; "quotes" it\'s\nbanana\napple\napple\n\nSecond line 123 https://example.com a@b.co';
const CSV_SAMPLE = 'name,age,city\nAnn,30,Paris\nAnn,30,Paris\nBob,,Lyon\n';
const sampleFor = (slug) => (slug.startsWith('csv-') ? CSV_SAMPLE : SAMPLE);
// Outils dont la sortie n'est pas visible dans le texte de la page (canvas, iframe, PDF, bouton d'action explicite) :
// vérifiés avec de vraies assertions dans scripts/journeys.mjs.
const COVERED_BY_JOURNEYS = new Set(['code-to-image', 'css-playground', 'html-playground', 'javascript-playground', 'decrypt-file', 'decrypt-text', 'encrypt-file', 'encrypt-text',
  'html-to-pdf', 'markdown-to-pdf', 'text-to-pdf', 'lorem-ipsum', 'mock-csv', 'mock-data-generator', 'mock-json', 'qr-generator', 'vcard-qr', 'wifi-qr', 'random-picker']);
// Entrée sans effet attendu avec l'échantillon générique (saisie requise d'un autre type : fichier PDF, image QR…)
const NEEDS_SPECIFIC_INPUT = new Set(['pdf-form-fill', 'qr-scanner', 'find-replace', 'smart-quotes', 'url-decoder']);
// Outils d'analyse : la zone de sortie peut légitimement répéter le texte saisi.
const ANALYZERS = /^(character|word|line|sentence|paragraph)-counter$|^(reading-time|text-analyzer|csv-(analyzer|chart|studio|validator))$/;
const launch = process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] } : {};
const browser = await chromium.launch(launch);
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const findings = [];
const stats = { total: 0, textReactive: 0, numberReactive: 0, fileOnly: 0, selfContained: 0 };

// Signature visible : texte rendu + valeurs des champs (les sorties de nombreux outils sont des <textarea>).
const mainText = (page, skipFirstTextarea = false) => page.evaluate((skip) => {
  const m = document.querySelector('main') || document.body;
  const vals = [...m.querySelectorAll('textarea,input')].filter((e, i) => !(skip && e === m.querySelector('textarea')) && e.type !== 'file').map((e) => e.value);
  return (m.innerText.replace(/\s+/g, ' ').split('More in')[0]) + '||' + vals.join('|');
}, skipFirstTextarea);

async function audit(page, slug) {
  const errs = [];
  const onErr = (e) => errs.push(e.message.slice(0, 120));
  page.on('pageerror', onErr);
  await page.goto(`${BASE}/tools/${slug}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(700);
  const info = await page.evaluate(() => {
    const m = document.querySelector('main') || document.body;
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight);
    return {
      ta: [...m.querySelectorAll('textarea')].filter(vis).length,
      num: [...m.querySelectorAll('input[type=number]')].filter(vis).length,
      txt: [...m.querySelectorAll('input[type=text],input:not([type])')].filter(vis).length,
      file: m.querySelectorAll('input[type=file]').length,
      btn: [...m.querySelectorAll('button')].filter(vis).length,
    };
  });
  stats.total++;
  const t0 = await mainText(page);
  const body = t0; const bodyForBad = t0.split('||')[0];
  const bad = bodyForBad.match(BAD);
  if (bad) findings.push({ slug, kind: 'initial-error', detail: bodyForBad.slice(Math.max(0, bad.index - 50), bad.index + 90) });
  if (info.ta > 0) {
    const before1 = await mainText(page, true);
    await page.locator('main textarea:visible').first().fill(sampleFor(slug), { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(250);
    const t1 = await mainText(page, true);
    if (t1 === before1) {
      // Peut être un outil dont la sortie n'apparaît qu'après un clic : essayer le premier bouton d'action.
      const run = page.locator('main button:visible', { hasText: /^(Run|Generate|Convert|Format|Calculate|Check|Analy|Build|Create|Encode|Decode)/i }).first();
      if (await run.count()) { await run.click().catch(() => {}); await page.waitForTimeout(250); }
    }
    const t2 = await mainText(page, true);
    // Sortie identique à l'entrée (deux zones de texte) = transformation absente.
    const pair = await page.evaluate(() => { const a = [...document.querySelectorAll('main textarea')]; return a.length === 2 ? [a[0].value, a[1].value] : null; });
    if (pair && pair[0].trim() && pair[0] === pair[1] && !ANALYZERS.test(slug) && !NEEDS_SPECIFIC_INPUT.has(slug)) findings.push({ slug, kind: 'identity-output', detail: 'sortie == entrée' });
    if (t2 === before1 && !COVERED_BY_JOURNEYS.has(slug) && !NEEDS_SPECIFIC_INPUT.has(slug)) findings.push({ slug, kind: 'input-no-effect', detail: 'textarea modifiée sans changement de sortie' });
    else stats.textReactive++;
    const t2v = t2.split('||')[0];
    const bad2 = t2v.match(BAD_AFTER);
    if (bad2) findings.push({ slug, kind: 'error-after-input', detail: t2v.slice(Math.max(0, bad2.index - 50), bad2.index + 90) });
  } else if (info.num > 0 || info.txt > 0) {
    const inp = page.locator('main input[type=number]:visible, main input[type=text]:visible, main input:not([type]):visible').first();
    if (!(await inp.count())) { stats.selfContained++; return; }
    const before = await mainText(page);
    const isNum = (await inp.getAttribute('type', { timeout: 2000 }).catch(() => null)) === 'number';
    await inp.fill(isNum ? '7' : 'sample 42').catch(() => {});
    await page.waitForTimeout(250);
    let after = await mainText(page);
    if (after === before) {
      // Outils DoH : rien n'est envoyé pendant la saisie, il faut lancer explicitement.
      const run = page.locator('main button:visible', { hasText: /^\s*Run/i }).first();
      if (await run.count()) { await run.click().catch(() => {}); await page.waitForTimeout(400); after = await mainText(page); }
    }
    if (after === before) findings.push({ slug, kind: 'input-no-effect', detail: 'champ modifié sans changement de sortie' });
    else stats.numberReactive++;
  } else if (info.file > 0) stats.fileOnly++;
  else stats.selfContained++;
  if (errs.length) findings.push({ slug, kind: 'pageerror', detail: errs[0] });
  page.off('pageerror', onErr);
}

const N = 6;
await Promise.all(Array.from({ length: N }, async (_, i) => {
  const page = await ctx.newPage();
  for (const s of slugs.filter((_, j) => j % N === i)) {
    try { await audit(page, s); } catch (e) { findings.push({ slug: s, kind: 'audit-failure', detail: e.message.slice(0, 100) }); }
  }
  await page.close();
}));
await browser.close();
findings.sort((a, b) => a.kind.localeCompare(b.kind) || a.slug.localeCompare(b.slug));
const jsonIdx = process.argv.indexOf('--json');
if (jsonIdx > 0) writeFileSync(process.argv[jsonIdx + 1], JSON.stringify({ stats, findings }, null, 1));
console.log(stats);
for (const f of findings) console.log(`${f.kind.padEnd(16)} ${f.slug.padEnd(34)} ${f.detail.replace(/\n/g, ' ')}`);
console.log(`\n${findings.length} constat(s)`);
process.exit(findings.length ? 1 : 0);
