import { describe, it, expect, vi, beforeAll } from 'vitest';
import { TOOL_BY_SLUG } from '../src/data/catalog';

// Exécute réellement chaque spec déclarative (réseau / simple) avec ses valeurs par défaut.
// Garantit qu'aucun outil n'affiche une erreur interne (BigInt, undefined…) dès son état initial.
const BAD = /Cannot |undefined|NaN|BigInt|\[object|is not a function|is not defined/i;

beforeAll(() => {
  // DoH factice : empêche tout trafic réel et vérifie seulement que le code gère une réponse vide.
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ Status: 0, Answer: [] }), { headers: { 'content-type': 'application/dns-json' } }));
});

function defaults(fields: { id: string; def?: string; type?: string; options?: string[] }[] = []) {
  const v: Record<string, string> = {};
  for (const f of fields) v[f.id] = f.def ?? (f.type === 'select' ? f.options?.[0] ?? '' : '');
  return v;
}

describe('network specs run with defaults', async () => {
  const { SPECS } = await import('../src/components/tools/engines/NetworkEngine');
  for (const [slug, spec] of Object.entries(SPECS)) {
    it(slug, async () => {
      expect(TOOL_BY_SLUG[slug]).toBeTruthy();
      const out = await spec.run(defaults(spec.fields));
      const txt = JSON.stringify(out);
      expect(txt).not.toMatch(BAD);
      expect(out.rows?.length || out.text || out.error).toBeTruthy();
    });
  }
});

describe('outils réseau précédemment sans moteur réel', async () => {
  const { SPECS } = await import('../src/components/tools/engines/NetworkEngine');
  const rows = async (slug: string, v: Record<string, string>) => Object.fromEntries(((await SPECS[slug].run(v)).rows ?? []));
  it('subnet-calculator accepte « IP masque »', async () => {
    const r = await rows('subnet-calculator', { cidr: '10.1.2.3 255.255.0.0' });
    expect(r['Network address']).toBe('10.1.0.0');
    expect(r['Broadcast address']).toBe('10.1.255.255');
  });
  it('cidr-splitter découpe en N sous-réseaux', async () => {
    const o = await SPECS['cidr-splitter'].run({ cidr: '10.0.0.0/16', count: '4' });
    expect(o.text).toBe('10.0.0.0/18\n10.0.64.0/18\n10.0.128.0/18\n10.0.192.0/18');
    expect((await SPECS['cidr-splitter'].run({ cidr: '10.0.0.0/31', count: '8' })).error).toBeTruthy();
  });
  it('ip-range-to-cidr couvre la plage au plus juste', async () => {
    expect((await SPECS['ip-range-to-cidr'].run({ start: '10.0.0.0', end: '10.0.0.255' })).text).toBe('10.0.0.0/24');
  });
  it('ip-converter donne entier, hex et IPv6 mappée', async () => {
    const r = await rows('ip-converter', { ip: '192.168.1.10' });
    expect(r['Integer (uint32)']).toBe('3232235786');
    expect(r['Hexadecimal']).toBe('0xc0a8010a');
    expect(r['IPv4-mapped IPv6']).toBeTruthy();
  });
  it('ipv6-calculator compresse, étend et calcule le préfixe', async () => {
    const r = await rows('ipv6-calculator', { ip: '2001:db8:0:0:0:0:0:1/64' });
    expect(r['Compressed']).toBe('2001:db8::1');
    expect(r['Prefix length']).toBe('/64');
    expect((await SPECS['ipv6-calculator'].run({ ip: 'zzz' })).error).toBeTruthy();
  });
});

describe('simple specs run with defaults', async () => {
  const { SIMPLE_SPECS } = await import('../src/components/tools/engines/SimpleEngine');
  for (const [slug, spec] of Object.entries(SIMPLE_SPECS)) {
    if (spec.fileInput) continue; // entrée fichier : couvert par E2E navigateur
    it(slug, async () => {
      expect(TOOL_BY_SLUG[slug]).toBeTruthy();
      const out = await spec.run(defaults(spec.fields), spec.textInput?.def ?? '', []);
      expect(JSON.stringify(out)).not.toMatch(BAD);
      expect(out.rows?.length || out.text || out.blob || out.error).toBeTruthy();
    });
  }
});
