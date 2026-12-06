// Vérifie que chaque outil du catalogue a une page SSG rendue contenant son nom.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const catalog = readFileSync(join(root, 'src/data/catalog.ts'), 'utf8');
const toolsBlock = catalog.slice(catalog.indexOf('export const TOOLS'));
const re = /"slug":\s*"([^"]+)",\s*"name":\s*"((?:[^"\\]|\\.)*)"/g;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let m, tools = [];
while ((m = re.exec(toolsBlock))) tools.push({ slug: m[1], name: JSON.parse('"' + m[2] + '"') });

const outTools = join(root, 'out/tools');
const dirs = readdirSync(outTools);
let ok = 0, missing = [], noName = [], tiny = [];
for (const t of tools) {
  const p = join(outTools, t.slug, 'index.html');
  let html = '';
  try { html = readFileSync(p, 'utf8'); } catch { missing.push(t.slug); continue; }
  if (statSync(p).size < 15000) tiny.push(t.slug);
  if (!html.includes(esc(t.name))) noName.push(t.slug);
  else ok++;
}
const extra = dirs.filter((d) => !tools.some((t) => t.slug === d));
console.log(`tools in catalog: ${tools.length}, dirs in out/tools: ${dirs.length}`);
console.log(`pages OK (name found): ${ok}`);
console.log(`missing pages: ${missing.length}${missing.length ? ' -> ' + missing.join(',') : ''}`);
console.log(`pages without EN name in HTML: ${noName.length}${noName.length ? ' -> ' + noName.slice(0, 20).join(',') : ''}`);
console.log(`suspiciously small pages (<15kB): ${tiny.length}${tiny.length ? ' -> ' + tiny.slice(0, 20).join(',') : ''}`);
console.log(`dirs without catalog entry: ${extra.length}${extra.length ? ' -> ' + extra.join(',') : ''}`);
process.exit(missing.length || noName.length || extra.length ? 1 : 0);
