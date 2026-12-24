import { describe, it, expect } from 'vitest';
import { parseNet, formatNet, smallestSupernet, deaggregate, freeSubnets, reverseZones, reverseZoneFile, rangeToNets, parseRangeList, aggregate, subtractRanges } from '../src/lib/ipset';
import * as K from '../src/lib/dnssec';
import * as D from '../src/lib/dhcp';
import * as X from '../src/lib/x509';
import * as Q from '../src/lib/dnsdiag';
import * as H from '../src/lib/httpaudit';
import * as G from '../src/lib/generators';
import { WORDLIST } from '../src/lib/wordlist';
import { bytesToHex, hexToBytes } from '../src/lib/bytes';
import { buildDnsRecord, toAsciiDomain, toUnicodeDomain } from '../src/lib/network';
import { netLabel } from '../src/lib/netLabels';
import { searchFingerprints } from '../src/lib/dhcpFingerprints';
import { SPECS } from '../src/components/tools/engines/NetworkEngine';
import { SIMPLE_SPECS } from '../src/components/tools/engines/SimpleEngine';

const hex = (b: Uint8Array) => bytesToHex(b);
const rows = async (slug: string, v: Record<string, string>) => Object.fromEntries((await SPECS[slug].run(v)).rows ?? []);

describe('ensembles IPv4 / IPv6', () => {
  it('sur-réseau, désagrégation et blocs libres', () => {
    expect(formatNet(smallestSupernet(parseRangeList('192.168.1.0/24\n192.168.2.0/24'))!)).toBe('192.168.0.0/22');
    expect(smallestSupernet(parseRangeList('10.0.0.0/8\n2001:db8::/32'))).toBeNull();
    expect(formatNet(smallestSupernet(parseRangeList('0.0.0.0/8\n255.0.0.0/8'))!)).toBe('0.0.0.0/0');
    expect(deaggregate(parseRangeList('10.0.0.0/22'), 24).nets.map(formatNet)).toEqual(['10.0.0.0/24', '10.0.1.0/24', '10.0.2.0/24', '10.0.3.0/24']);
    expect(deaggregate(parseRangeList('2001:db8::/32'), 64, 2).total).toBe(4294967296n);
    expect(freeSubnets(parseNet('10.0.0.0/24')!, parseRangeList('10.0.0.0/27'), 26, 9).map(formatNet)).toEqual(['10.0.0.64/26', '10.0.0.128/26', '10.0.0.192/26']);
  });
  it('soustraire puis agréger conserve exactement les adresses', () => {
    const a = parseRangeList('10.0.0.0/16'), b = parseRangeList('10.0.3.7 - 10.0.9.200\n10.0.128.0/20');
    const rest = subtractRanges(a, b);
    expect(aggregate([...rest, ...b]).map(formatNet)).toEqual(['10.0.0.0/16']);
    expect(rest.flatMap(rangeToNets).reduce((n, r) => n + r.end - r.start + 1n, 0n)).toBe(65536n - (6n * 256n + 194n) - 4096n);
  });
  it('zones inverses', () => {
    expect(reverseZones(parseNet('192.168.0.0/22')!)).toEqual(['0.168.192.in-addr.arpa', '1.168.192.in-addr.arpa', '2.168.192.in-addr.arpa', '3.168.192.in-addr.arpa']);
    expect(reverseZones(parseNet('10.0.0.0/8')!)).toEqual(['10.in-addr.arpa']);
    expect(reverseZones(parseNet('203.0.113.64/26')!)).toEqual(['113.0.203.in-addr.arpa']);
    expect(reverseZones(parseNet('2001:db8::/32')!)).toEqual(['8.b.d.0.1.0.0.2.ip6.arpa']);
    const [z] = reverseZoneFile(parseNet('203.0.113.8/30')!, { ns: 'ns1.example.com', contact: 'a@example.com', ttl: 60, template: 'h{last}.example.com', serial: '1' });
    expect(z.records).toBe(2);
    expect(z.text).toMatch(/^9 +IN PTR h9\.example\.com\.$/m);
  });
});

describe('DNSSEC, vecteurs publiés', () => {
  const key = '257 3 13 mdsswUyr3DPW132mOi8V9xESWE8jTo0dxCjjnopKl+GqJxpVXckHAeF+KkxLbxILfDLUT0rAK9iUzy1L53eKGQ==';
  it('DS et key tag de cloudflare.com', async () => {
    const k = K.parseDnskey(`cloudflare.com. 3600 IN DNSKEY ${key}`);
    expect(K.keyTag(k)).toBe(2371);
    expect(await K.dsRdata('cloudflare.com', k, 2)).toBe('2371 13 2 32996839A6D808AFE3EB4A795A0E6A7A39A76FC52FF228B22B76F6D63826F2B9');
  });
  it('NSEC3, RFC 5155 annexe A', async () => {
    expect(await K.nsec3Hash('a.example', 'aabbccdd', 12)).toBe('35MTHGPGCU1QG68FAB165KLNSNK3DPVL');
    expect(await K.nsec3Hash('example.', 'aabbccdd', 12)).toBe('0P9MHAVEQVM6T7VBL5LOP2U3T2RP3TOM');
  });
  it('fenêtres RRSIG chevauchantes', () => {
    const [a, b] = K.planRrsig(new Date('2026-01-01T00:00:00Z'), 30, 168, 1);
    expect(K.rrsigDate(a.inception)).toBe('20251231230000');
    expect(b.inception < a.expiration).toBe(true);
    expect(() => K.planRrsig(new Date(), 5, 200, 0)).toThrow();
  });
});

describe('DHCP', () => {
  const enc = (k: D.OptionKind, v: string) => hex(D.encodeOptionValue(k, v));
  it('encode selon les RFC 3442, 3397, 3046, 2132', () => {
    expect(enc('classless-routes', '10.0.0.0/8 192.168.1.1\n0.0.0.0/0 192.168.1.254\n10.17.0.0/16 via 10.0.0.1')).toBe('080ac0a8010100c0a801fe100a110a000001');
    expect(enc('domain-search', 'eng.apple.com')).toBe('03656e67056170706c6503636f6d00');
    expect(enc('sub-options', '1=eth0\n2=0x001a2b')).toBe('0104657468300203001a2b');
    expect(enc('client-id-mac', '00:1A:2B:3C:4D:5E')).toBe('01001a2b3c4d5e');
    expect(() => enc('uint8', '256')).toThrow();
    expect(() => enc('ip-list', '10.0.0.300')).toThrow('Invalid IPv4');
  });
  it('décode ce qu’il encode, noms compressés et options longues comprises', () => {
    for (const [code, kind, v, out] of [[121, 'classless-routes', '10.17.0.0/16 10.0.0.1', '10.17.0.0/16 via 10.0.0.1'], [119, 'domain-search', 'a.example.com b.example.com', 'a.example.com, b.example.com'], [82, 'sub-options', '1=eth0', '1 (Circuit ID) = eth0'], [61, 'client-id-mac', '00:1a:2b:3c:4d:5e', 'MAC 00:1a:2b:3c:4d:5e']] as const) {
      expect(D.decodeOptionValue(code, D.encodeOptionValue(kind, v))).toBe(out);
    }
    expect(D.decodeDomains(hexToBytes('03656e67056170706c6503636f6d00096d61726b6574696e67c004'))).toEqual(['eng.apple.com', 'marketing.apple.com']);
    expect(() => D.decodeDomains(hexToBytes('c000'))).toThrow('loop');
    const long = D.optionTlv(67, D.encodeOptionValue('string', 'x'.repeat(300)));
    expect(D.decodeOptions(hex(long))[0].value).toBe('x'.repeat(300));
    expect(() => D.decodeOptions('0608c0a8')).toThrow('truncated');
  });
  it('option 43 : formats constructeurs', () => {
    expect(hex(D.option43('cisco-catalyst', '192.168.10.5 192.168.10.20').value)).toBe('f108c0a80a05c0a80a14');
    expect(hex(D.option43('unifi', '192.168.1.10').value)).toBe('0104c0a8010a');
    expect(hex(D.option43('ruckus-smartzone', '10.0.0.1').value)).toBe('060831302e302e302e31');
  });
  it('DHCPv6 : DNS, délégation, FQDN et DUID', () => {
    const o = { iaid: '1', preferred: '3600', valid: '7200' };
    expect(hex(D.dhcpv6Option('23', '2001:db8::1', o))).toBe('0017001020010db8000000000000000000000001');
    expect(hex(D.dhcpv6Option('25', '2001:db8::/48', o))).toBe('00190029000000010000070800000b40001a001900000e1000001c203020010db8000000000000000000000000');
    expect(hex(D.dhcpv6Option('39', 'pc.example', o))).toBe('0027000d010270630765' + '78616d706c6500');
    expect(hex(D.buildDuid('DUID-LLT', '00:1a:2b:3c:4d:5e', new Date('2000-01-01T00:00:01Z')))).toBe('0001000100000001001a2b3c4d5e');
  });
  it('refuse une étendue incohérente', () => {
    const base = { subnet: '192.168.1.0/24', router: '192.168.1.1', dns: '9.9.9.9', domain: '', lease: 3600 };
    expect(D.scopeSnippets({ ...base, pool: '192.168.1.10 - 192.168.1.20' })).toContain('range 192.168.1.10 192.168.1.20;');
    expect(() => D.scopeSnippets({ ...base, pool: '192.168.2.10 - 192.168.2.20' })).toThrow('outside');
  });
  it('empreintes : la meilleure correspondance n’est pas noyée', () => {
    const m = searchFingerprints([1, 3, 6, 15, 31, 33, 43, 44, 46, 47, 119, 121, 249, 252], 'MSFT 5.0');
    expect(m[0].fingerprint.os).toBe('Windows');
    expect(m.filter((x) => x.matchScore === 100).every((x) => x.fingerprint.os.startsWith('Windows'))).toBe(true);
  });
});

describe('certificats et clés', () => {
  const pem = SPECS['certificate-decoder'].fields[0].def!;
  it('lit un certificat racine public', async () => {
    const r = await rows('certificate-decoder', { pem });
    expect(r.Subject).toBe('C=US, O=Amazon, CN=Amazon Root CA 3');
    expect(r['SHA-256 fingerprint']).toBe('18:CE:6C:FE:7B:F1:4E:60:B2:E3:47:B8:DF:E8:68:CB:31:D0:2E:BB:3A:DA:27:15:69:F5:03:43:B4:6D:B3:A4');
    expect(r['Certificate authority']).toBe('YES');
  });
  it('TLSA et SSHFP', async () => {
    expect(await X.tlsaRdata(pem, 3, 0, 1)).toBe('3 0 1 18CE6CFE7BF14E60B2E347B8DFE868CB31D02EBB3ADA271569F50343B46DB3A4');
    await expect(X.tlsaRdata('x', 3, 1, 1)).rejects.toThrow();
    // Empreinte publiée par GitHub : SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU
    const r = await X.sshfpRdata('github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl');
    expect(r[1].rdata).toBe('4 2 F83898DF0BEF57A4EE24985BA598AC17FCCB0C0D333CC4AF1DD92BE14BC23AA5');
  });
});

describe('diagnostics DNS (résolveur factice)', () => {
  const T: Record<string, number> = { A: 1, NS: 2, SOA: 6, MX: 15, TXT: 16, AAAA: 28, DS: 43, CAA: 257 };
  const zone: Record<string, string[]> = {
    'ex.com TXT': ['"v=spf1 include:a.net mx ip4:192.0.2.0/24 " "-all"'], 'a.net TXT': ['v=spf1 ip6:2001:db8::/32 a:h.a.net ~all'], 'h.a.net A': ['198.51.100.7'],
    'ex.com MX': ['10 mx.ex.com.'], 'mx.ex.com A': ['203.0.113.9'], 'loop.com TXT': ['v=spf1 include:loop.com -all'], 'r.com TXT': ['v=spf1 redirect=ex.com'],
    '_dmarc.ex.com TXT': ['v=DMARC1; p=none'], 'ex.com CAA': ['\\# 19 00 05 69 73 73 75 65 70 6b 69 2e 67 6f 6f 67 2e 63 6f 6d'],
    'com NS': ['a.gtld.net.'], 'ex.com NS': ['ns1.ex.com.'], 'ns1.ex.com A': ['203.0.113.5'], 'ex.com DS': ['1 13 2 AA'], 'ex.com SOA': ['ns1.ex.com. admin.ex.com. 2026010203 7200 3600 1209600 300'],
    '9.9.9.9.origin.asn.cymru.com TXT': ['"19281 | 9.9.9.0/24 | US | arin | 2017-09-13"'], 'AS19281.asn.cymru.com TXT': ['"19281 | US | arin | 2002-03-12 | QUAD9-AS-1 - Quad9, CH"'],
  };
  const fake: Q.Resolve = async (n, t) => ({ status: 0, ad: false, authority: [], answers: (zone[`${n} ${t}`] ?? []).map((data) => ({ name: n, type: T[t], data, ttl: 60 })) });
  it('SPF : chaînes jointes, include, mx, a, redirect et boucles', async () => {
    const r = await Q.evaluateSpf('ex.com', fake);
    expect(r.lookups).toBe(3);
    expect(r.all).toBe('-all');
    expect(r.ips.sort()).toEqual(['192.0.2.0/24', '198.51.100.7/32', '2001:db8::/32', '203.0.113.9/32']);
    expect(Q.flattenSpf(r)).toMatch(/^v=spf1 .*ip4:203\.0\.113\.9.* -all$/);
    expect((await Q.evaluateSpf('r.com', fake)).all).toBe('-all');
    expect((await Q.evaluateSpf('loop.com', fake)).warnings.join()).toContain('Loop');
  });
  it('DMARC et CAA hérités du parent', async () => {
    expect((await Q.findDmarc('mail.ex.com', fake))?.at).toBe('ex.com');
    expect(Q.auditDmarc('v=DMARC1; p=none')).toContain('No aggregate reports (rua=)');
    expect(await Q.effectiveCaa('www.ex.com', fake)).toEqual({ at: 'ex.com', records: ['0 issue "pki.goog.com"'] });
  });
  it('délégation et ASN', async () => {
    const d = await Q.inspectDelegation('ex.com', fake);
    expect(d.chain.map((c) => [c.zone, c.ds])).toEqual([['com', false], ['ex.com', true]]);
    expect(d.warnings.join()).toContain('Only one name server');
    expect(Q.soaSerialInfo('2026010203')).toBe('2026-01-02 #3');
    expect((await Q.lookupAsn('9.9.9.9', fake)).origins[0]).toMatchObject({ asn: '19281', prefix: '9.9.9.0/24', name: 'QUAD9-AS-1 - Quad9, CH' });
    await expect(Q.lookupAsn('10.0.0.1', fake)).rejects.toThrow('not announced');
  });
});

describe('en-têtes HTTP et commandes', () => {
  it('suit les redirections et juge la réponse finale', () => {
    const hops = H.parseHeaders('HTTP/1.1 301 Moved\r\nLocation: https://x/\r\n\r\nHTTP/2 200\nset-cookie: a=1; SameSite=None\nset-cookie: __Host-b=1; Secure; Path=/; HttpOnly; SameSite=Lax\naccess-control-allow-origin: *\naccess-control-allow-credentials: true\nstrict-transport-security: max-age=31536000');
    expect(hops.length).toBe(2);
    const f = H.auditHeaders(hops[1]), at = (t: string) => f.find((x) => x.topic === t)?.level;
    expect([at('Cookie a'), at('Cookie __Host-b'), at('CORS'), at('Strict-Transport-Security'), at('Content-Security-Policy')]).toEqual(['FAIL', 'OK', 'FAIL', 'OK', 'FAIL']);
  });
  it('refuse toute injection dans les commandes', () => {
    for (const bad of ['a;rm -rf /', '$(id)', '-oProxyCommand=x', 'a b', '']) expect(() => H.probeCommands('tls', bad, '443')).toThrow();
    for (const k of H.PROBES) expect(H.probeCommands(k, 'example.com', '443')).toContain('example.com');
    expect(H.probeCommands('http', '2001:db8::1', '8443')).toContain('https://[2001:db8::1]:8443/');
  });
});

describe('enregistrements DNS', () => {
  it('SRV, CAA, LOC, RP, SVCB et rejets', () => {
    const b = { name: 'example.com', ttl: '300' };
    expect(buildDnsRecord('SRV', { ...b, value: 'sip.example.com', priority: '1', weight: '2', port: '5060', service: 'sip', proto: 'udp' })).toBe('_sip._udp.example.com 300 IN SRV 1 2 5060 sip.example.com');
    expect(buildDnsRecord('CAA', { ...b, value: 'letsencrypt.org', flags: '128', tag: 'issuewild' })).toBe('example.com 300 IN CAA 128 issuewild "letsencrypt.org"');
    expect(buildDnsRecord('LOC', { ...b, lat: '48.5', lon: '-7.75', alt: '142' })).toBe('example.com 300 IN LOC 48 30 0.000 N 7 45 0.000 W 142.00m 1m 10000m 10m');
    expect(buildDnsRecord('RP', { ...b, mailbox: 'jean.d@example.com', txt: '.' })).toBe('example.com 300 IN RP jean\\.d.example.com. .');
    expect(buildDnsRecord('HTTPS', { ...b, value: '.', priority: '1', params: 'alpn="h3"' })).toBe('example.com 300 IN HTTPS 1 . alpn="h3"');
    expect(buildDnsRecord('MX', { ...b, value: 'bad host', priority: '10' })).toBeNull();
    expect(buildDnsRecord('TLSA', { ...b, rdata: '3 1 1 ABCD' })).toBeNull();
  });
  it('Punycode dans les deux sens', () => {
    for (const d of ['münchen.de', '例え.jp', 'пример.рф', 'faß.example', 'café-crème.fr']) expect(toUnicodeDomain(toAsciiDomain(d)!)).toBe(d);
  });
});

describe('expressions régulières IP', () => {
  it('IPv6 : formes valides et invalides', async () => {
    const test = ['2001:db8::1', '::', '::1', 'fe80::', '1:2:3:4:5:6:7:8', '1::8', '1:2:3:4:5:6:7::', '1::2::3', '1:2:3', '12345::', '1:2:3:4:5:6:7:8:9'].join('\n');
    expect((await rows('ip-regex', { kind: 'ipv6', mode: 'whole string', test })).Matches).toBe('2001:db8::1, ::, ::1, fe80::, 1:2:3:4:5:6:7:8, 1::8, 1:2:3:4:5:6:7::');
  });
});

describe('générateurs (GenSentinel)', () => {
  it('chaque classe choisie est présente, même au plus court', () => {
    for (let i = 0; i < 300; i++) {
      const p = G.password(4, [G.LOWER, G.UPPER, G.DIGITS, G.SYMBOLS]);
      expect(p).toHaveLength(4);
      for (const set of [G.LOWER, G.UPPER, G.DIGITS, G.SYMBOLS]) expect([...p].some((c) => set.includes(c))).toBe(true);
    }
    expect(G.password(128, [])).toMatch(/^[a-z]{128}$/);
  });
  it('formats et bornes', async () => {
    expect(G.passphrase(6, '.').split('.').every((w) => WORDLIST.includes(w))).toBe(true);
    expect(G.mongoObjectId(1_700_000_000_000)).toMatch(/^6553f100[0-9a-f]{16}$/);
    const gen = async (slug: string, v: Record<string, string>) => (await SIMPLE_SPECS[slug].run(v, '', [])).text!;
    expect(await gen('hex-key-generator', { bytes: '128', format: 'hex', count: '1' })).toMatch(/^[0-9a-f]{256}$/);
    expect(await gen('hex-key-generator', { bytes: '32', format: 'base64url', count: '1' })).toMatch(/^[\w-]{43}$/);
    expect(await gen('api-key-generator', { prefix: 'sk_live_', len: '32', charset: 'alphanumeric', count: '1' })).toMatch(/^sk_live_[A-Za-z0-9]{32}$/);
    expect(new Set((await gen('wifi-password-generator', { len: '63', charset: 'easy to read', count: '5' })).split('\n')).size).toBe(5);
  });
});

describe('traduction des moteurs réseau', () => {
  const same = new Set(['Type', 'IPv4', 'CIDR A', 'CIDR B', 'CIDR', 'IP A', 'IP B', 'Position', 'Version', 'TTL', 'Port', 'Service', 'Altitude (m)', 'Usage', 'Action', 'Zone A', 'Zone B', 'Option', 'IAID', 'Diagnostic', 'Encapsulation', 'Format']);
  it('chaque champ a un libellé français', () => {
    const generators = ['api-key-generator', 'hex-key-generator', 'django-secret-key', 'wifi-password-generator', 'jwt-secret-generator'];
    const labels = new Set([...Object.values(SPECS).flatMap((s) => s.fields), ...generators.flatMap((g) => SIMPLE_SPECS[g].fields ?? [])].map((f) => f.label));
    expect([...labels].filter((l) => netLabel(l, 'fr') === l && !same.has(l))).toEqual([]);
  });
  it('ne modifie jamais les données', () => {
    for (const d of ['192.0.2.1', 'v=spf1 -all', 'https://example.com/: x']) expect(netLabel(d, 'fr')).toBe(d);
    expect(netLabel('Invalid entry: abc', 'fr')).toBe('Entrée invalide : abc');
  });
});
