import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { TOOLS, TOOL_BY_SLUG, CATEGORIES, searchTools } from '../src/data/catalog';
import { FR_TOOLS } from '../src/lib/i18n.fr';
import { UI } from '../src/lib/i18n';
import legacy from '../src/data/legacy-routes.json';

const engDir = path.resolve(__dirname, '../src/components/tools/engines');
const read = (f: string) => fs.readFileSync(path.join(engDir, f), 'utf8');

describe('catalog integrity', () => {
  it('les compteurs affichés correspondent au catalogue', () => {
    for (const c of CATEGORIES.filter((x) => !x.isCareer)) expect(c.count, c.id).toBe(c.toolSlugs.length);
    for (const l of ['en', 'fr'] as const) for (const k of ['searchPlaceholder', 'heroSub', 'notFoundBody']) expect(UI[l][k]).toContain(String(TOOLS.length));
  });
  it('toute ancienne adresse mène à un outil ou une page existante', () => {
    const pages = ['/', '/contact/', '/privacy/', '/favorites/', ...CATEGORIES.map((c) => `/${c.id}/`)];
    for (const [from, to] of Object.entries(legacy.networkingToolbox)) {
      const slug = to.match(/^\/tools\/(.+)\/$/)?.[1];
      expect(slug ? !!TOOL_BY_SLUG[slug] : pages.includes(to), `${from} -> ${to}`).toBe(true);
    }
    for (const [from, to] of Object.entries(legacy.aliases)) { expect(TOOL_BY_SLUG[from], from).toBeUndefined(); expect(TOOL_BY_SLUG[to], to).toBeTruthy(); }
  });
  it('slugs are unique', () => {
    const slugs = TOOLS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
  it('every category toolSlug resolves to a tool', () => {
    for (const c of CATEGORIES) {
      for (const s of c.toolSlugs) expect(TOOL_BY_SLUG[s], `cat ${c.id} -> ${s}`).toBeTruthy();
      expect(c.count).toBeGreaterThan(0);
    }
    for (const t of TOOLS) expect(t.categories.length).toBeGreaterThan(0);
  });
  it('every tool has a FR translation', () => {
    const missing = TOOLS.filter((t) => !FR_TOOLS[t.slug]);
    expect(missing.map((t) => t.slug)).toEqual([]);
  });
  it('every tool has a non-empty name/desc', () => {
    for (const t of TOOLS) {
      expect(t.name.trim().length).toBeGreaterThan(2);
      expect(t.desc.trim().length).toBeGreaterThan(10);
    }
  });
  it('search finds tools in EN and FR', () => {
    expect(searchTools('subnet').length).toBeGreaterThan(0);
    expect(searchTools('sous-réseau').length).toBeGreaterThan(0);
    expect(searchTools('json').length).toBeGreaterThan(0);
  });
  it('every network-category tool has a spec in NetworkEngine (no placeholders)', () => {
    const src = read('NetworkEngine.tsx') + read('networkSpecsExtra.ts');
    const missing = TOOLS.filter((t) => t.primaryCategory === 'network' && !src.includes(`'${t.slug}':`) && !src.includes(`SPECS['${t.slug}']`));
    expect(missing.map((t) => t.slug)).toEqual([]);
  });
  it('every simple/pdf spec slug exists in the catalog', () => {
    for (const f of ['SimpleEngine.tsx', 'simpleSpecsExtra.ts', 'PdfSimpleEngine.tsx']) {
      const src = read(f);
      const keys = [...src.matchAll(/^\s{2}'([a-z0-9-]+)': \{/gm)].map((m) => m[1]);
      const unknown = keys.filter((k) => !TOOL_BY_SLUG[k]);
      expect(unknown, f).toEqual([]);
    }
  });
  it('ToolWorkspace routes network + spec engines', () => {
    const ws = fs.readFileSync(path.resolve(__dirname, '../src/components/tools/ToolWorkspace.tsx'), 'utf8');
    expect(ws).toContain('NetworkEngine');
    expect(ws).toContain('SimpleEngine');
    expect(ws).toContain('PdfSimpleEngine');
  });
  it('UI dictionary has 100% EN/FR key parity', () => {
    const enKeys = Object.keys(UI.en).sort();
    const frKeys = Object.keys(UI.fr).sort();
    expect(frKeys).toEqual(enKeys);
    for (const k of enKeys) {
      expect(UI.en[k].trim().length, `UI.en.${k}`).toBeGreaterThan(0);
      expect(UI.fr[k].trim().length, `UI.fr.${k}`).toBeGreaterThan(0);
    }
  });
});
