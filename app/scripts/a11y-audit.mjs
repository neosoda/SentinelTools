// Audit d'accessibilité automatisé (axe-core, WCAG 2.x A/AA) sur un échantillon représentatif, thèmes clair et sombre.
// Usage : serveur sur BASE_URL ; node scripts/a11y-audit.mjs [--shots dir]
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const axeSrc = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.env.BASE_URL || 'http://localhost:8899';
const shotsIdx = process.argv.indexOf('--shots'); const shots = shotsIdx > 0 ? process.argv[shotsIdx + 1] : null;
if (shots) mkdirSync(shots, { recursive: true });
const pages = ['/', '/network/', '/pdf/', '/tools/base64/', '/tools/ipv4-subnet-calculator/', '/tools/pdf-merge/', '/tools/docx-to-pdf/', '/tools/json-formatter/', '/tools/password-generator/', '/tools/dns-record-generator/', '/tools/http-headers-analyzer/', '/tools/port-reference/', '/tools/image-compress/', '/favorites/', '/recent/', '/settings/', '/privacy/', '/contact/'];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox'] } : {});
const agg = new Map();
for (const dark of [false, true]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((d) => { try { const k = 'sentinelstudio_settings_v1'; const cur = JSON.parse(localStorage.getItem(k) || '{}'); localStorage.setItem(k, JSON.stringify({ ...cur, theme: d ? 'dark' : 'light', dark: d })); } catch {} }, dark);
  const page = await ctx.newPage();
  for (const u of pages) {
    await page.goto(BASE + u, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(700);
    await page.evaluate(axeSrc);
    const res = await page.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
    for (const v of res.violations) {
      const key = `${v.id} [${v.impact}]`;
      const e = agg.get(key) || { help: v.help, pages: new Set(), nodes: 0, sample: '' };
      e.pages.add(`${u}${dark ? ' (dark)' : ''}`); e.nodes += v.nodes.length; e.sample ||= v.nodes[0].target.join(' ') + ' :: ' + (v.nodes[0].failureSummary || '').split('\n')[1];
      agg.set(key, e);
    }
    if (shots) for (const w of [390, 768, 1440]) { await page.setViewportSize({ width: w, height: 900 }); await page.waitForTimeout(200); await page.screenshot({ path: `${shots}/${u.replace(/\W+/g, '_')}_${w}_${dark ? 'dark' : 'light'}.png` }); }
    await page.setViewportSize({ width: 1280, height: 900 });
  }
  await ctx.close();
}
await browser.close();
const rows = [...agg.entries()].sort((a, b) => (a[0].includes('critical') ? -1 : 0) - (b[0].includes('critical') ? -1 : 0));
for (const [k, v] of rows) console.log(`${k}  ×${v.nodes} sur ${v.pages.size} page(s) — ${v.help}\n    ex: ${v.sample}\n    pages: ${[...v.pages].slice(0, 4).join(', ')}`);
const serious = rows.filter(([k]) => /\[(critical|serious)\]/.test(k));
console.log(`\n${rows.length} règle(s) en violation, dont ${serious.length} critique/sérieuse`);
process.exit(serious.length ? 1 : 0);
