// Génère TOOL_CATALOG.md et legacy-redirects.conf (nginx) depuis le catalogue et src/data/legacy-routes.json.
// Usage : npm run gen   (« --check » échoue si un fichier n'est pas à jour)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(app + p, 'utf8');
const src = read('src/data/catalog.ts');
const pick = (block, k) => block.match(new RegExp(`"${k}": "((?:[^"\\\\]|\\\\.)*)"`))?.[1];
const split = src.indexOf('export const TOOLS');
const cats = [...src.slice(0, split).matchAll(/\n {2}\{\n {4}"id": "[\s\S]*?\n {2}\}/g)].map((m) => ({ id: pick(m[0], 'id'), label: pick(m[0], 'label'), count: Number(m[0].match(/"count": (\d+)/)[1]) }));
const tools = [...src.slice(split).matchAll(/\n {2}\{\n {4}"slug": "[\s\S]*?\n {2}\}/g)].map((m) => ({ slug: pick(m[0], 'slug'), name: pick(m[0], 'name'), desc: pick(m[0], 'desc'), cat: pick(m[0], 'primaryCategory') }));

const catalog = `# TOOL_CATALOG — SentinelTools

Catalogue généré automatiquement depuis app/src/data/catalog.ts.

**${tools.length} outils dans ${cats.length} catégories.**

| Catégorie | Label | Nombre d’outils |
|---|---|---|
${cats.map((c) => `| ${c.id} | ${c.label} | ${c.count} |`).join('\n')}

## Tous les outils

${tools.map((t) => `- [${t.name}](/tools/${t.slug}/) — ${t.desc} (${t.cat})`).join('\n')}
`;

const legacy = JSON.parse(read('src/data/legacy-routes.json'));
const rows = [
  ...Object.entries(legacy.aliases).map(([from, to]) => [`/tools/${from}`, `/tools/${to}/`]),
  ...Object.entries(legacy.networkingToolbox),
];
const nginx = `# Généré par app/scripts/gen-docs.mjs — ne pas modifier à la main.
# Outils fusionnés et anciennes adresses de networking-toolbox.
map_hash_bucket_size 128;
map $uri $legacy_target {
  default "";
${rows.flatMap(([a, b]) => [`  ${a} ${b};`, `  ${a}/ ${b};`]).join('\n')}
}
`;

let stale = false;
for (const [file, text] of [['../TOOL_CATALOG.md', catalog], ['../legacy-redirects.conf', nginx]]) {
  if (process.argv.includes('--check')) {
    let cur = '';
    try { cur = read(file); } catch { /* absent */ }
    if (cur !== text) { stale = true; console.error(`${file} n'est pas à jour : npm run gen`); }
  } else writeFileSync(app + file, text);
}
if (stale) process.exit(1);
console.log(`${tools.length} outils, ${rows.length} redirections`);
