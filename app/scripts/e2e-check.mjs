// E2E complet : visite TOUTES les pages d'outils + accueil + catégories,
// capture pageerror/console.error, puis teste des interactions réelles.
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const BASE = process.env.BASE_URL || 'http://localhost:8899';
const dirs = readdirSync(join(root, 'out/tools')).sort();
const pages = ['/', '/network/', '/pdf/', '/images/', '/developer/', '/data/', '/text/', '/security/', '/utilities/', '/business/', '/media/', '/files/', '/design/', '/career/', '/social/',
  ...dirs.map((d) => '/tools/' + d + '/')];

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] } : {});
const errors = [];
// Les écouteurs sont attachés par onglet (pg) pour rester corrects après recyclage.
const attach = (pg) => {
  pg.on('pageerror', (e) => errors.push('PAGEERROR ' + pg.url() + ' :: ' + e.message.slice(0, 160)));
  pg.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE ' + pg.url() + ' :: ' + m.text().slice(0, 160)); });
  return pg;
};
let page = attach(await browser.newPage());

let visited = 0, httpBad = 0;
for (let i = 0; i < pages.length; i++) {
  const p = pages[i];
  // Recyclage de l'onglet toutes les 100 pages : sur 700+ chargements dans un même
  // onglet, le tas JS s'accumule et sature les postes à mémoire limitée (constaté
  // sous Windows). Toutes les pages restent visitées avec les mêmes contrôles.
  if (i > 0 && i % 100 === 0) { await page.close(); page = attach(await browser.newPage()); }
  try {
    const resp = await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(120);
    if (resp && resp.status() >= 400) { errors.push(`HTTP ${resp.status()} ${p}`); httpBad++; }
    visited++;
  } catch (e) {
    errors.push(`NAV FAIL ${p}: ${e.message.slice(0, 100)}`);
  }
  if ((i + 1) % 50 === 0) console.log(`progression: ${i + 1}/${pages.length} pages visitées`);
}
console.log(`pages visitées: ${visited}/${pages.length} (HTTP>=400: ${httpBad})`);

// --- interactions ---
const interact = [];
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(400);

// 1) Ctrl+K -> modale de recherche -> taper "pdf" -> résultats (li)
await page.keyboard.press('Control+k');
await page.waitForTimeout(400);
const dlgInput = page.locator('div[role="dialog"] input').first();
const dlgVisible = await dlgInput.isVisible().catch(() => false);
if (dlgVisible) {
  await dlgInput.fill('pdf');
  await page.waitForTimeout(400);
  const items = await page.locator('div[role="dialog"] li').count();
  interact.push([`Ctrl+K + "pdf" -> ${items} résultats`, items > 0]);
} else {
  interact.push(['Ctrl+K ouvre la modale de recherche', false]);
}
await page.keyboard.press('Escape');
await page.waitForTimeout(300);

// 2) changement de langue EN -> FR (bouton visible)
const langBtn = page.locator('button[aria-label^="Language:"]:visible');
await langBtn.click();
await page.waitForTimeout(300);
const frBtn = page.locator('div[role="dialog"] button:has-text("Français"):visible').first();
const frVisible = await frBtn.isVisible().catch(() => false);
if (frVisible) {
  await frBtn.click();
  await page.waitForTimeout(500);
  const t = await page.locator('body').innerText();
  interact.push(['switch FR -> html lang=fr + Favoris', (await page.locator('html').getAttribute('lang')) === 'fr' && t.includes('Favoris')]);
} else interact.push(['menu langue -> option Français visible', false]);

// 3) outil base64 : saisir -> encodage dans la 2e textarea
await page.goto(BASE + '/tools/base64/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(400);
await page.locator('textarea').first().fill('hello sentinel');
await page.waitForTimeout(500);
const vals = await page.locator('textarea').evaluateAll((els) => els.map((e) => e.value));
interact.push(['base64 encode "hello sentinel" -> aGVsbG8gc2VudGluZWw=', vals.some((v) => v.includes('aGVsbG8gc2VudGluZWw='))]);

// 4) calculateur IPv4
await page.goto(BASE + '/tools/ipv4-subnet-calculator/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(400);
await page.locator('input').first().fill('192.168.1.0/24');
await page.waitForTimeout(500);
const t2 = await page.locator('body').innerText();
interact.push(['ipv4 192.168.1.0/24 -> 255.255.255.0', t2.includes('255.255.255.0')]);

// 5) calculatrice scientifique (sans eval ; doit fonctionner sous CSP stricte)
await page.goto(BASE + '/tools/scientific-calculator/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(500);
await page.locator('main input').first().fill('2^10 + sqrt(144)');
await page.waitForTimeout(300);
interact.push(['calculatrice 2^10 + sqrt(144) -> 1036', (await page.locator('main').innerText()).includes('1036')]);
await page.locator('main input').first().fill('constructor.constructor("alert(1)")()');
await page.waitForTimeout(300);
interact.push(['calculatrice : injection de code rejetée', /Error/.test(await page.locator('main').innerText())]);

// 6) Markdown : le HTML actif est assaini (aucun onerror/script exécuté)
await page.goto(BASE + '/tools/markdown-editor/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(500);
await page.evaluate(() => { window.__xss = 0; });
await page.locator('main textarea').first().fill('# T\n\n<img src="data:image/png;base64,AAAA" onerror="window.__xss=1">\n\n<script>window.__xss=2</script>\n\n[x](javascript:window.__xss=3)\n\n**ok**');
await page.waitForTimeout(600);
const xss = await page.evaluate(() => window.__xss);
const prevHtml = await page.locator('main .prose').first().innerHTML();
interact.push(['markdown : onerror/script/javascript: neutralisés', xss === 0 && !/onerror|<script|javascript:/i.test(prevHtml) && /<strong>ok<\/strong>/.test(prevHtml)]);

// 7) JS playground : exécution isolée dans une iframe sandbox, console relayée
await page.goto(BASE + '/tools/javascript-playground/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(500);
await page.locator('main textarea').first().fill('console.log(6*7); console.error("boom"); throw new Error("x")');
await page.getByRole('button', { name: /Run JS/ }).click();
await page.waitForTimeout(800);
const jt = await page.locator('main pre').first().innerText();
interact.push(['playground JS : console.log(6*7) -> 42 + erreurs relayées', jt.includes('42') && jt.includes('ERR: boom') && jt.includes('Error:')]);
const sandboxed = await page.locator('iframe[title="JavaScript sandbox"]').getAttribute('sandbox');
interact.push(['playground JS : iframe sandbox sans allow-same-origin', sandboxed === 'allow-scripts']);

// 8) SVG : aperçu via <img> inerte
await page.goto(BASE + '/tools/svg-tools/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(500);
await page.evaluate(() => { window.__svg = 0; });
await page.locator('main textarea').first().fill('<svg xmlns="http://www.w3.org/2000/svg" onload="window.__svg=1" width="40" height="40"><script>window.__svg=2</script><circle cx="20" cy="20" r="10"/></svg>');
await page.waitForTimeout(500);
interact.push(['svg : aperçu inerte (img data:), aucun script exécuté', (await page.evaluate(() => window.__svg)) === 0 && (await page.locator('main img[alt="SVG preview"]').count()) === 1]);

// 9) outils réseau auparavant sans moteur
await page.goto(BASE + '/tools/cidr-splitter/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(600);
interact.push(['cidr-splitter 10.0.0.0/16 x4 -> 10.0.64.0/18', (await page.locator('main').innerText()).includes('10.0.64.0/18')]);
await page.goto(BASE + '/tools/ula-generator/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(600);
interact.push(['ULA : adresse fdxx::, pas d\'erreur', /\bfd[0-9a-f]{2}:/.test(await page.locator('main').innerText())]);

// 10) thèmes, favoris, responsive 390 px
await page.goto(BASE + '/tools/base64/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(500);
const themeBtn = page.locator('button[aria-label="Toggle color theme"]:visible').first();
if (await themeBtn.count()) {
  const before = await page.locator('html').evaluate((e) => e.className + e.getAttribute('data-theme'));
  await themeBtn.click(); await page.waitForTimeout(300);
  const after = await page.locator('html').evaluate((e) => e.className + e.getAttribute('data-theme'));
  interact.push(['thème : bascule clair/sombre modifie <html>', before !== after]);
} else interact.push(['thème : bouton présent', false]);
const favBtn = page.locator('button[aria-label*="avorite" i]:visible, button[aria-label*="avori" i]:visible').first();
if (await favBtn.count()) {
  await favBtn.click(); await page.waitForTimeout(300);
  await page.goto(BASE + '/favorites/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(600);
  interact.push(['favoris : base64 apparaît dans /favorites après ajout', /base64/i.test(await page.locator('main').innerText())]);
} else interact.push(['favoris : bouton présent sur la page outil', false]);
await page.setViewportSize({ width: 390, height: 800 });
let overflow = [];
for (const u of ['/', '/tools/base64/', '/tools/ipv4-subnet-calculator/', '/tools/pdf-merge/', '/network/']) {
  await page.goto(BASE + u, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(400);
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) overflow.push(u);
}
interact.push(['responsive 390 px : aucun débordement horizontal (' + (overflow.join(', ') || 'ok') + ')', overflow.length === 0]);

await browser.close();
console.log('--- interactions ---');
for (const [label, ok] of interact) console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}`);
console.log(`--- erreurs: ${errors.length} ---`);
for (const e of errors.slice(0, 40)) console.log(e);
const failed = interact.filter(([, ok]) => !ok).length;
process.exit(errors.length || failed ? 1 : 0);
