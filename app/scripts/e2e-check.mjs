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

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('PAGEERROR ' + page.url() + ' :: ' + e.message.slice(0, 160)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE ' + page.url() + ' :: ' + m.text().slice(0, 160)); });

let visited = 0, httpBad = 0;
for (const p of pages) {
  try {
    const resp = await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(120);
    if (resp && resp.status() >= 400) { errors.push(`HTTP ${resp.status()} ${p}`); httpBad++; }
    visited++;
  } catch (e) {
    errors.push(`NAV FAIL ${p}: ${e.message.slice(0, 100)}`);
  }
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

await browser.close();
console.log('--- interactions ---');
for (const [label, ok] of interact) console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}`);
console.log(`--- erreurs: ${errors.length} ---`);
for (const e of errors.slice(0, 40)) console.log(e);
const failed = interact.filter(([, ok]) => !ok).length;
process.exit(errors.length || failed ? 1 : 0);
