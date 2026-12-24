// Specs réseau : adressage double pile, DHCP, DNSSEC, diagnostics DoH, certificats et références.
// Les calculs vivent dans src/lib ; ce fichier ne fait que relier champs et résultats.
import type { Lang } from '@/lib/locale';
import * as S from '@/lib/ipset';
import * as D from '@/lib/dhcp';
import * as K from '@/lib/dnssec';
import * as Q from '@/lib/dnsdiag';
import * as X from '@/lib/x509';
import * as H from '@/lib/httpaudit';
import * as R from '@/lib/netref';
import { analyzeOptions, parseParameterList, searchFingerprints } from '@/lib/dhcpFingerprints';
import { checkNameLengths, compareZones, generateZoneStats, parseZoneFile, type ResourceRecord } from '@/lib/zoneParser';
import { bytesToHex, digest, dnsWireName } from '@/lib/bytes';
import { bin32, buildDnsRecord, ipv4ToIPv6Mapped, macToEUI64, prefixToMask, intToIPv4, toAsciiDomain, toUnicodeDomain, ttlHuman, txtEscape, type DnsKind } from '@/lib/network';
import { randomBytes } from '@/lib/generators';
import { netLabel } from '@/lib/netLabels';

export type Val = Record<string, string>;
export type Row = [string, string];
export interface Out { rows?: Row[]; text?: string; error?: string; /** Première ligne = en-têtes. */ table?: string[][] }
export interface Field {
  id: string; label: string; def?: string; ph?: string;
  type?: 'text' | 'number' | 'textarea' | 'select';
  options?: readonly string[];
  /** Champ affiché seulement si la condition est vraie. */
  when?: (v: Val) => boolean;
}
export interface Spec {
  fields: Field[];
  run: (v: Val, lang?: Lang) => Out | Promise<Out>;
  textAreaRows?: number;
  /** Requête DoH : jamais lancée pendant la saisie, seulement sur action explicite. */
  network?: boolean;
}

const int = (s: string, min: number, max: number, what: string): number => {
  const n = Number(s);
  if (!s?.trim() || !Number.isInteger(n) || n < min || n > max) throw new Error(`${what}: ${min}-${max}`);
  return n;
};
const net = (s: string): NonNullable<ReturnType<typeof S.parseNet>> => {
  const n = S.parseNet(s);
  if (!n) throw new Error(`Invalid network: ${s}`);
  return n;
};
const ip = (s: string): NonNullable<ReturnType<typeof S.parseIp>> => {
  const n = S.parseIp(s);
  if (!n) throw new Error(`Invalid IP address: ${s}`);
  return n;
};
const range = (s: string): S.IpRange => {
  const r = S.parseRange(s);
  if (!r) throw new Error(`Invalid entry: ${s}`);
  return r;
};
const size = (r: S.IpRange): bigint => r.end - r.start + 1n;
const total = (l: S.IpRange[]): string => String(l.reduce((n, r) => n + size(r), 0n));
const nets = (l: S.Net[]): string => l.map(S.formatNet).join('\n');
const show = (r: S.IpRange): string => `${S.formatIp(r.v, r.start)} - ${S.formatIp(r.v, r.end)}`;
const sameFamily = (a: S.IpRange, b: S.IpRange): void => { if (a.v !== b.v) throw new Error('Both values must use the same IP version'); };
const yes = (b: boolean): string => (b ? 'YES' : 'NO');
const hexRows = (b: Uint8Array): Row[] => [['Length', `${b.length} bytes`], ['Hexadecimal', bytesToHex(b).toUpperCase()], ['With colons', bytesToHex(b, ':')]];
const is = (id: string, ...vals: string[]) => (v: Val): boolean => vals.includes(v[id]);
const domainOf = (s: string): string => { const d = toAsciiDomain(Q.cleanDomain(s)); if (!d || !d.includes('.')) throw new Error('Enter a domain name'); return d; };
const filterRows = (rows: string[][], q: string): string[][] => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((r) => words.every((w) => r.join(' ').toLowerCase().includes(w)));
};
const reference = (rows: string[][], head: string[], q: string, lang: Lang): Out => {
  const f = filterRows(rows, q);
  return f.length ? { table: [head, ...f], rows: [['Entries', `${f.length} / ${rows.length}`]] } : { error: 'No matching entry' };
};
const PEM_SAMPLE = `-----BEGIN CERTIFICATE-----
MIIBtjCCAVugAwIBAgITBmyf1XSXNmY/Owua2eiedgPySjAKBggqhkjOPQQDAjA5
MQswCQYDVQQGEwJVUzEPMA0GA1UEChMGQW1hem9uMRkwFwYDVQQDExBBbWF6b24g
Um9vdCBDQSAzMB4XDTE1MDUyNjAwMDAwMFoXDTQwMDUyNjAwMDAwMFowOTELMAkG
A1UEBhMCVVMxDzANBgNVBAoTBkFtYXpvbjEZMBcGA1UEAxMQQW1hem9uIFJvb3Qg
Q0EgMzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABCmXp8ZBf8ANm+gBG1bG8lKl
ui2yEujSLtf6ycXYqm0fc4E7O5hrOXwzpcVOho6AF2hiRVd9RFgdszflZwjrZt6j
QjBAMA8GA1UdEwEB/wQFMAMBAf8wDgYDVR0PAQH/BAQDAgGGMB0GA1UdDgQWBBSr
ttvXBp43rDCGB5Fwx5zEGbF4wDAKBggqhkjOPQQDAgNJADBGAiEA4IWSoxe3jfkr
BqWTrBqYaGFy+uGh0PsceGCmQ5nFuMQCIQCcAu/xlJyzlvnrxir4tiz+OpAUFteM
YyRIHN8wfdVoOw==
-----END CERTIFICATE-----`;
const DNSKEY_SAMPLE = '257 3 13 mdsswUyr3DPW132mOi8V9xESWE8jTo0dxCjjnopKl+GqJxpVXckHAeF+KkxLbxILfDLUT0rAK9iUzy1L53eKGQ==';
const ZONE_SAMPLE = `$ORIGIN example.com.
$TTL 3600
@ IN SOA ns1.example.com. admin.example.com. 2026010101 7200 3600 1209600 3600
@ IN NS ns1.example.com.
@ IN MX 10 mail.example.com.
ns1 IN A 203.0.113.5
www IN A 203.0.113.10
mail IN A 203.0.113.20`;
const rr = (r: ResourceRecord): string => `${r.owner} ${r.ttl ?? '-'} ${r.class} ${r.type} ${r.rdata}`;

export const NETWORK_SPECS_EXTRA: Record<string, Spec> = {
  // ---- Adressage IPv4 / IPv6 ----
  'supernet-calculator': {
    fields: [{ id: 'list', label: 'Networks (one per line, IPv4 or IPv6)', type: 'textarea', def: '192.168.0.0/24\n192.168.1.0/24\n192.168.2.0/24\n192.168.5.0/24' }],
    run: (v) => {
      const list = S.parseRangeList(v.list);
      const sup = S.smallestSupernet(list);
      if (!sup) return { error: 'Enter networks of a single IP version' };
      const agg = S.aggregate(list), extra = S.subtractRanges([sup], list);
      return {
        rows: [['Covering supernet', S.formatNet(sup)], ...(sup.v === 4 ? [['Subnet mask', intToIPv4(prefixToMask(sup.prefix))] as Row] : []),
          ['Range', show(sup)], ['Total addresses', String(size(sup))], ['Exact aggregation', agg.map(S.formatNet).join(', ')],
          ['Addresses added by the supernet', total(extra)]],
        text: extra.length ? extra.flatMap(S.rangeToNets).map((n) => `+ ${S.formatNet(n)}`).join('\n') : undefined,
      };
    },
  },
  'cidr-summarize': {
    fields: [{ id: 'list', label: 'Addresses, CIDR or ranges (one per line, IPv4 and IPv6)', type: 'textarea', def: '192.168.0.0/25\n192.168.0.128/25\n10.0.0.0 - 10.0.0.255\n2001:db8::/33\n2001:db8:8000::/33' }],
    run: (v) => {
      const list = S.parseRangeList(v.list);
      if (!list.length) return { error: 'Enter at least one network' };
      const out = S.aggregate(list);
      return { text: nets(out), rows: [['Entries', String(list.length)], ['CIDR blocks', String(out.length)], ['Total addresses', total(S.mergeRanges(list))]] };
    },
  },
  'cidr-deaggregate': {
    fields: [{ id: 'list', label: 'Networks (one per line, IPv4 or IPv6)', type: 'textarea', def: '10.0.0.0/22' }, { id: 'prefix', label: 'Target prefix length', type: 'number', def: '24' }],
    run: (v) => {
      const list = S.parseRangeList(v.list);
      if (!list.length) return { error: 'Enter at least one network' };
      const p = int(v.prefix, 0, Math.min(...list.map((r) => S.bitsOf(r.v))), 'Prefix length');
      const r = S.deaggregate(list, p);
      return { text: nets(r.nets), rows: [['Subnets', String(r.total)], ['Listed', String(r.nets.length)]] };
    },
  },
  'cidr-alignment': {
    fields: [{ id: 'list', label: 'Addresses or networks (one per line)', type: 'textarea', def: '192.168.1.0/24\n192.168.1.100/26\n10.0.3.0/22' }, { id: 'prefix', label: 'Check against prefix (optional)', type: 'number', def: '' }],
    run: (v) => {
      const lines = v.list.split('\n').map((x) => x.trim()).filter(Boolean);
      if (!lines.length) return { error: 'Enter at least one network' };
      let ok = 0;
      const text = lines.map((l) => {
        const n = net(l);
        const p = v.prefix?.trim() ? int(v.prefix, 0, S.bitsOf(n.v), 'Prefix length') : n.prefix;
        const at = S.netAt(n.v, n.ip, p);
        if (at.start === n.ip) { ok++; return `OK   ${l}  /${p}`; }
        const next = at.end + 1n < 1n << BigInt(S.bitsOf(n.v)) ? S.formatNet(S.netAt(n.v, at.end + 1n, p)) : '-';
        let fit = p;
        while (S.netAt(n.v, n.ip, fit).start !== n.ip) fit++;
        return `KO   ${l}  /${p}  < ${S.formatNet(at)}  > ${next}  = ${S.formatIp(n.v, n.ip)}/${fit}`;
      }).join('\n');
      return { text, rows: [['Aligned', `${ok} / ${lines.length}`], ['Legend', '< previous boundary, > next boundary, = largest aligned block']] };
    },
  },
  'cidr-compare': {
    fields: [{ id: 'a', label: 'CIDR A', def: '10.0.0.0/8' }, { id: 'b', label: 'CIDR B', def: '10.1.0.0/16' }],
    run: (v) => {
      const a = range(v.a), b = range(v.b);
      sameFamily(a, b);
      const inter = S.intersectRanges([a], [b]);
      const rel = !inter.length ? 'disjoint' : a.start === b.start && a.end === b.end ? 'identical' : a.start <= b.start && a.end >= b.end ? 'A contains B' : b.start <= a.start && b.end >= a.end ? 'B contains A' : 'partially overlapping';
      return { rows: [['Relationship', rel], ['Range A', show(a)], ['Range B', show(b)], ['A size', String(size(a))], ['B size', String(size(b))], ['Shared addresses', total(inter)]] };
    },
  },
  'cidr-contains': {
    fields: [{ id: 'a', label: 'Container networks (one per line)', type: 'textarea', def: '192.168.0.0/16\n2001:db8::/32' }, { id: 'b', label: 'Addresses or networks to test (one per line)', type: 'textarea', def: '192.168.5.10\n10.0.0.1\n2001:db8:1::/48' }],
    run: (v) => {
      const a = S.parseRangeList(v.a), b = S.parseRangeList(v.b);
      if (!a.length || !b.length) return { error: 'Enter at least one network' };
      let inside = 0;
      const text = b.map((x) => {
        const left = total(S.subtractRanges([x], a));
        const state = left === '0' ? 'YES' : left === String(size(x)) ? 'NO' : 'PARTIAL';
        if (state === 'YES') inside++;
        return `${state.padEnd(8)}${S.rangeToNets(x).length === 1 ? S.formatNet(S.rangeToNets(x)[0]) : show(x)}`;
      }).join('\n');
      return { text, rows: [['Contained', `${inside} / ${b.length}`]] };
    },
  },
  'cidr-overlap': {
    fields: [{ id: 'a', label: 'Networks A (one per line)', type: 'textarea', def: '10.0.0.0/24' }, { id: 'b', label: 'Networks B (one per line)', type: 'textarea', def: '10.0.0.128/25\n10.0.1.0/24' }],
    run: (v) => {
      const inter = S.intersectRanges(S.parseRangeList(v.a), S.parseRangeList(v.b));
      return { rows: [['Overlap', yes(inter.length > 0)], ['Shared addresses', total(inter)]], text: nets(inter.flatMap(S.rangeToNets)) || undefined };
    },
  },
  'cidr-diff': {
    fields: [{ id: 'a', label: 'From (one per line)', type: 'textarea', def: '10.0.0.0/24' }, { id: 'b', label: 'Subtract (one per line)', type: 'textarea', def: '10.0.0.128/25' }],
    run: (v) => {
      const d = S.subtractRanges(S.parseRangeList(v.a), S.parseRangeList(v.b));
      return { text: nets(d.flatMap(S.rangeToNets)) || '(empty)', rows: [['Total addresses', total(d)]] };
    },
  },
  'cidr-gaps': {
    fields: [{ id: 'list', label: 'Allocated networks (one per line)', type: 'textarea', def: '10.0.0.0/24\n10.0.2.0/24\n10.0.4.0/24' }, { id: 'pool', label: 'Search inside this pool (optional)', def: '' }],
    run: (v) => {
      const used = S.parseRangeList(v.list);
      const g = v.pool?.trim() ? S.subtractRanges([range(v.pool)], used) : S.gapsBetween(used);
      return { text: g.map((r) => `${show(r)}  (${S.rangeToNets(r).map(S.formatNet).join(', ')})`).join('\n') || '(no gaps)', rows: [['Gaps found', String(g.length)], ['Total addresses', total(g)]] };
    },
  },
  'cidr-allocator': {
    fields: [
      { id: 'pool', label: 'Pool CIDR', def: '10.10.0.0/22' },
      { id: 'used', label: 'Already allocated (optional, one per line)', type: 'textarea', def: '10.10.0.0/26' },
      { id: 'prefix', label: 'Subnet prefix to allocate', type: 'number', def: '26' },
      { id: 'count', label: 'How many', type: 'number', def: '4' },
    ],
    run: (v) => {
      const pool = net(v.pool), count = int(v.count, 1, 1024, 'How many');
      const res = S.freeSubnets(pool, S.parseRangeList(v.used), int(v.prefix, pool.prefix, S.bitsOf(pool.v), 'Prefix length'), count);
      if (!res.length) return { error: 'No free block of this size in the pool' };
      return { text: res.map((n, i) => `#${i + 1}  ${S.formatNet(n)}  (${S.usableHosts(n)} usable)`).join('\n'), rows: [['Allocated', `${res.length} / ${count}`]] };
    },
  },
  'cidr-next-available': {
    fields: [
      { id: 'cidr', label: 'CIDR', def: '192.168.1.0/24' },
      { id: 'used', label: 'Used addresses, networks or ranges (one per line)', type: 'textarea', def: '192.168.1.1\n192.168.1.2\n192.168.1.10 - 192.168.1.50' },
      { id: 'count', label: 'How many', type: 'number', def: '5' },
    ],
    run: (v) => {
      const n = net(v.cidr), used = S.parseRangeList(v.used.replace(/([^-\s])[ \t]+(?=[^-\s])/g, '$1\n'));
      if (n.v === 4 && n.prefix < 31) used.push({ v: 4, start: n.start, end: n.start }, { v: 4, start: n.end, end: n.end });
      const count = int(v.count, 1, 1000, 'How many'), out: string[] = [];
      const free = S.subtractRanges([n], used);
      for (const r of free) for (let i = r.start; i <= r.end && out.length < count; i++) out.push(S.formatIp(r.v, i));
      if (!out.length) return { error: 'No free address in range' };
      return { rows: [['Next available', out[0]], ['Free addresses', total(free)]], text: out.join('\n') };
    },
  },
  'ip-range-to-cidrs': {
    fields: [{ id: 'start', label: 'Start IP', def: '192.168.0.0' }, { id: 'end', label: 'End IP', def: '192.168.3.255' }],
    run: (v) => {
      const a = ip(v.start), b = ip(v.end);
      if (a.v !== b.v || a.n > b.n) return { error: 'Invalid range' };
      const r = { v: a.v, start: a.n, end: b.n }, out = S.rangeToNets(r);
      return { text: nets(out), rows: [['CIDR blocks', String(out.length)], ['Total addresses', String(size(r))]] };
    },
  },
  'ip-enumerate': {
    fields: [{ id: 'range', label: 'CIDR or range', def: '192.168.1.0/28' }, { id: 'limit', label: 'Max (cap)', type: 'number', def: '256' }],
    run: (v) => {
      const r = range(v.range), max = int(v.limit, 1, 10000, 'Max (cap)'), out: string[] = [];
      for (let i = r.start; i <= r.end && out.length < max; i++) out.push(S.formatIp(r.v, i));
      return { text: out.join('\n'), rows: [['Listed', `${out.length} / ${size(r)}`]] };
    },
  },
  'nth-ip': {
    fields: [{ id: 'start', label: 'Network or IP address', def: '10.0.0.0/24' }, { id: 'n', label: 'Position (0 = first, -1 = last)', type: 'number', def: '100' }],
    run: (v) => {
      const n = net(v.start), single = !v.start.includes('/');
      if (!/^-?\d+$/.test(v.n?.trim() ?? '')) return { error: 'Enter an integer' };
      const k = BigInt(v.n.trim());
      const at = single || k >= 0n ? n.ip * (single ? 1n : 0n) + (single ? 0n : n.start) + k : n.end + 1n + k;
      const inside = single ? at >= 0n && at < 1n << BigInt(S.bitsOf(n.v)) : at >= n.start && at <= n.end;
      return inside ? { rows: [['Result', S.formatIp(n.v, at)]] } : { error: 'Outside the address range' };
    },
  },
  'ip-distance': {
    fields: [{ id: 'a', label: 'IP A', def: '10.0.0.1' }, { id: 'b', label: 'IP B', def: '10.0.3.1' }],
    run: (v) => {
      const a = ip(v.a), b = ip(v.b);
      if (a.v !== b.v) return { error: 'Both values must use the same IP version' };
      const [lo, hi] = a.n <= b.n ? [a.n, b.n] : [b.n, a.n];
      return { rows: [['Distance', String(hi - lo)], ['Addresses, both included', String(hi - lo + 1n)], ['Direction', a.n <= b.n ? 'A ≤ B' : 'A > B'], ['Smallest common network', S.formatNet(S.smallestSupernet([{ v: a.v, start: lo, end: hi }])!)]] };
    },
  },
  'random-ip': {
    fields: [{ id: 'cidr', label: 'Inside this network', def: '192.168.0.0/16', ph: '0.0.0.0/0, 2001:db8::/32' }, { id: 'count', label: 'How many', type: 'number', def: '5' }],
    run: (v) => {
      const n = net(v.cidr), span = size(n);
      const out = Array.from({ length: int(v.count, 1, 1000, 'How many') }, () => S.formatIp(n.v, n.start + (BigInt(`0x${bytesToHex(randomBytes(16))}`) & (span - 1n))));
      return { text: out.join('\n'), rows: [['Network', S.formatNet(n)]] };
    },
  },
  'solicited-node': {
    fields: [{ id: 'ip', label: 'IPv6 address', def: '2001:db8::1234:5678' }],
    run: (v) => {
      const a = ip(v.ip);
      if (a.v !== 6) return { error: 'Invalid IPv6 address' };
      const low = a.n & 0xffffffn;
      return { rows: [['Solicited-node multicast', S.formatIp(6, (0xff02n << 112n) | 0x1ff000000n | low)], ['Ethernet multicast MAC', `33:33:ff:${low.toString(16).padStart(6, '0').match(/../g)!.join(':')}`]] };
    },
  },
  'teredo-info': {
    fields: [{ id: 'ip', label: 'Teredo IPv6 address', def: '2001:0000:4136:e378:8000:63bf:3fff:fdd2' }],
    run: (v) => {
      const a = ip(v.ip);
      if (a.v !== 6 || a.n >> 96n !== 0x20010000n) return { error: 'Not a Teredo address (2001::/32)' };
      const flags = Number((a.n >> 48n) & 0xffffn);
      return { rows: [['Teredo server', S.formatIp(4, (a.n >> 64n) & 0xffffffffn)], ['Client public address', S.formatIp(4, (a.n & 0xffffffffn) ^ 0xffffffffn)],
        ['Client port', String(Number((a.n >> 32n) & 0xffffn) ^ 0xffff)], ['Flags', `0x${flags.toString(16).padStart(4, '0')}${flags & 0x8000 ? ' (cone NAT)' : ''}`]] };
    },
  },
  'eui64-from-mac': {
    fields: [{ id: 'mac', label: 'MAC address', def: '00:1A:2B:3C:4D:5E' }, { id: 'prefix', label: 'IPv6 /64 prefix (optional)', def: '2001:db8:1:2::/64' }],
    run: (v) => {
      const e = macToEUI64(v.mac.replace(/^([0-9a-f]{4})\.([0-9a-f]{4})\.([0-9a-f]{4})$/i, '$1$2$3'));
      if (!e) return { error: 'Invalid MAC address' };
      const iid = BigInt(`0x${e.replaceAll(':', '')}`);
      const rows: Row[] = [['Interface identifier', e], ['Link-local IPv6', S.formatIp(6, (0xfe80n << 112n) | iid)]];
      if (v.prefix?.trim()) {
        const n = net(v.prefix);
        if (n.v !== 6 || n.prefix > 64) return { error: 'The prefix must be /64 or shorter' };
        rows.push(['SLAAC address', S.formatIp(6, n.start | iid)]);
      }
      return { rows };
    },
  },
  'ip-representations': {
    fields: [{ id: 'ip', label: 'IPv4, IPv6 or integer', def: '192.168.1.1', ph: '192.168.1.1, 3232235777, 0xC0A80101, 2001:db8::1' }],
    run: (v) => {
      const s = v.ip.trim();
      const num = /^(\d+|0x[0-9a-f]+)$/i.test(s) ? BigInt(s) : null;
      if (num !== null && num >= 1n << 128n) return { error: 'Invalid IP address' };
      const a = num !== null ? { v: (num < 1n << 32n ? 4 : 6) as S.Family, n: num } : ip(s);
      const rows: Row[] = [['Address', S.formatIp(a.v, a.n)], ['Integer', String(a.n)], ['Hexadecimal', `0x${a.n.toString(16).padStart(S.bitsOf(a.v) / 4, '0')}`]];
      if (a.v === 4) rows.push(['Octal', S.formatIp(4, a.n).split('.').map((o) => `0${Number(o).toString(8)}`).join('.')], ['Binary', bin32(Number(a.n))], ['IPv4-mapped IPv6', ipv4ToIPv6Mapped(S.formatIp(4, a.n))!]);
      else rows.push(['Expanded', a.n.toString(16).padStart(32, '0').match(/.{4}/g)!.join(':')], ['Binary', a.n.toString(2).padStart(128, '0').match(/.{16}/g)!.join(' ')]);
      return { rows: [...rows, ['PTR name', `${S.ptrName(a.v, a.n)}.`]] };
    },
  },
  'ip-regex': {
    fields: [{ id: 'kind', label: 'What to match', type: 'select', options: ['ipv4', 'ipv4-cidr', 'ipv6', 'ipv6-cidr', 'ipv4-or-ipv6'], def: 'ipv4' }, { id: 'mode', label: 'Position', type: 'select', options: ['whole string', 'inside text'], def: 'whole string' }, { id: 'test', label: 'Text to test', type: 'textarea', def: '192.168.1.1\n999.1.1.1\n10.0.0.0/8\n2001:db8::1' }],
    run: (v) => {
      const o = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)', v4 = `(?:${o}\\.){3}${o}`, h = '[0-9a-fA-F]{1,4}';
      const v6 = `(?:(?:${h}:){7}${h}|(?:${h}:){1,7}:|${[1, 2, 3, 4, 5, 6].map((n) => `(?:${h}:){1,${7 - n}}(?::${h}){1,${n}}`).join('|')}|:(?::${h}){1,7}|::)`;
      const body = { ipv4: v4, 'ipv4-cidr': `${v4}\\/(?:3[0-2]|[12]?\\d)`, ipv6: v6, 'ipv6-cidr': `${v6}\\/(?:12[0-8]|1[01]\\d|[1-9]?\\d)`, 'ipv4-or-ipv6': `(?:${v4}|${v6})` }[v.kind] ?? v4;
      const re = v.mode === 'inside text' ? `(?<![\\w.:])${body}(?![\\w:]|\\.\\d)` : `^${body}$`;
      const hits = v.mode === 'inside text' ? [...v.test.matchAll(new RegExp(re, 'g'))].map((m) => m[0]) : v.test.split('\n').map((x) => x.trim()).filter((x) => new RegExp(re).test(x));
      return { text: re, rows: [['Matches', hits.join(', ') || '(none)']] };
    },
  },
  'cidr-cheatsheet': {
    fields: [{ id: 'v', label: 'Version', type: 'select', options: ['IPv4', 'IPv6'], def: 'IPv4' }],
    run: (v, lang = 'en') => {
      if (v.v === 'IPv6') return { table: [['Prefix', 'Use'], ...R.IPV6_PREFIXES.map(([p, u]) => [p, R.L(u, lang)])] };
      return { table: [['CIDR', 'Mask', 'Wildcard', 'Usable'], ...Array.from({ length: 33 }, (_, i) => {
        const n = S.netAt(4, 0n, 32 - i), m = prefixToMask(32 - i);
        return [`/${32 - i}`, intToIPv4(m), intToIPv4(~m >>> 0), String(S.usableHosts(n))];
      })] };
    },
  },

  // ---- Enregistrements et zones DNS ----
  'dns-record-generator': {
    fields: [
      { id: 'kind', label: 'Record type', type: 'select', options: ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SRV', 'CAA', 'PTR', 'NAPTR', 'RP', 'SSHFP', 'TLSA', 'LOC', 'SVCB', 'HTTPS', 'DS'], def: 'A' },
      { id: 'name', label: 'Owner name', def: 'www.example.com' },
      { id: 'ttl', label: 'TTL', type: 'number', def: '3600' },
      { id: 'value', label: 'Address, target or text', def: '203.0.113.10', when: is('kind', 'A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'PTR', 'SRV', 'CAA', 'SVCB', 'HTTPS') },
      { id: 'priority', label: 'Priority', type: 'number', def: '10', when: is('kind', 'MX', 'SRV', 'SVCB', 'HTTPS') },
      { id: 'weight', label: 'Weight', type: 'number', def: '5', when: is('kind', 'SRV') },
      { id: 'port', label: 'Port', type: 'number', def: '443', when: is('kind', 'SRV') },
      { id: 'service', label: 'Service', def: 'sip', when: is('kind', 'SRV', 'NAPTR') },
      { id: 'proto', label: 'Protocol', type: 'select', options: ['tcp', 'udp', 'tls'], def: 'tcp', when: is('kind', 'SRV') },
      { id: 'flags', label: 'Critical flag', type: 'select', options: ['0', '128'], def: '0', when: is('kind', 'CAA') },
      { id: 'tag', label: 'Tag', type: 'select', options: ['issue', 'issuewild', 'iodef', 'issuemail'], def: 'issue', when: is('kind', 'CAA') },
      { id: 'params', label: 'Service parameters', def: 'alpn="h3,h2"', when: is('kind', 'SVCB', 'HTTPS') },
      { id: 'order', label: 'Order', type: 'number', def: '100', when: is('kind', 'NAPTR') },
      { id: 'pref', label: 'Preference', type: 'number', def: '10', when: is('kind', 'NAPTR') },
      { id: 'nflags', label: 'Flags', def: 'U', when: is('kind', 'NAPTR') },
      { id: 'regexp', label: 'Regular expression', def: '!^.*$!sip:info@example.com!', when: is('kind', 'NAPTR') },
      { id: 'replacement', label: 'Replacement', def: '.', when: is('kind', 'NAPTR') },
      { id: 'mailbox', label: 'Contact e-mail', def: 'admin@example.com', when: is('kind', 'RP') },
      { id: 'txt', label: 'Name of the TXT record', def: '.', when: is('kind', 'RP') },
      { id: 'lat', label: 'Latitude (decimal)', def: '48.5734', when: is('kind', 'LOC') },
      { id: 'lon', label: 'Longitude (decimal)', def: '7.7521', when: is('kind', 'LOC') },
      { id: 'alt', label: 'Altitude (m)', type: 'number', def: '142', when: is('kind', 'LOC') },
      { id: 'rdata', label: 'Record data (numbers then hexadecimal)', type: 'textarea', def: '', ph: '3 1 1 A1B2…', when: is('kind', 'SSHFP', 'TLSA', 'DS') },
    ],
    run: (v) => {
      const r = buildDnsRecord(v.kind as DnsKind, v);
      return r ? { text: r } : { error: `Check the fields for ${v.kind}` };
    },
  },
  'sshfp-generator': {
    fields: [{ id: 'host', label: 'Host name', def: 'server.example.com' }, { id: 'keys', label: 'SSH public keys or ssh-keyscan output', type: 'textarea', def: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl github.com' }],
    run: async (v) => { const r = await X.sshfpRdata(v.keys); return { text: r.map((x) => `${v.host.trim().replace(/\.$/, '')}. 3600 IN SSHFP ${x.rdata}`).join('\n'), rows: [['Keys', String(r.length / 2)]] }; },
  },
  'tlsa-generator': {
    fields: [
      { id: 'host', label: 'Host name', def: 'mail.example.com' }, { id: 'port', label: 'Port', type: 'number', def: '25' },
      { id: 'usage', label: 'Usage', type: 'select', options: ['3 DANE-EE', '2 DANE-TA', '1 PKIX-EE', '0 PKIX-TA'], def: '3 DANE-EE' },
      { id: 'selector', label: 'Selector', type: 'select', options: ['1 public key', '0 full certificate'], def: '1 public key' },
      { id: 'matching', label: 'Matching type', type: 'select', options: ['1 SHA-256', '2 SHA-512', '0 exact'], def: '1 SHA-256' },
      { id: 'pem', label: 'PEM certificate or public key', type: 'textarea', def: PEM_SAMPLE },
    ],
    run: async (v) => ({ text: `_${int(v.port, 1, 65535, 'Port')}._tcp.${v.host.trim().replace(/\.$/, '')}. 3600 IN TLSA ${await X.tlsaRdata(v.pem, parseInt(v.usage, 10), parseInt(v.selector, 10), parseInt(v.matching, 10))}` }),
  },
  'dkim-keygen': {
    fields: [{ id: 'selector', label: 'Selector', def: 's1' }, { id: 'domain', label: 'Domain', def: 'example.com' }, { id: 'bits', label: 'Key size', type: 'select', options: ['2048', '4096', '1024'], def: '2048' }],
    run: async (v) => {
      const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: parseInt(v.bits, 10), publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
      const b64 = async (f: 'spki' | 'pkcs8', k: CryptoKey) => btoa(Array.from(new Uint8Array(await crypto.subtle.exportKey(f, k)), (x) => String.fromCharCode(x)).join(''));
      const pub = await b64('spki', kp.publicKey), prv = await b64('pkcs8', kp.privateKey);
      return {
        rows: [['Record name', `${v.selector}._domainkey.${v.domain}`], ['Private key', 'Copy it now: it is not stored anywhere']],
        text: `${v.selector}._domainkey.${v.domain}. 3600 IN TXT ( ${txtEscape(`v=DKIM1; k=rsa; p=${pub}`).join(' ')} )\n\n-----BEGIN PRIVATE KEY-----\n${prv.match(/.{1,64}/g)!.join('\n')}\n-----END PRIVATE KEY-----`,
      };
    },
  },
  'dnssec-ds': {
    fields: [{ id: 'name', label: 'Owner name', def: 'example.com' }, { id: 'dnskey', label: 'DNSKEY record or rdata', type: 'textarea', def: DNSKEY_SAMPLE }],
    run: async (v) => {
      const k = K.parseDnskey(v.dnskey), owner = v.name.trim().replace(/\.$/, '');
      const ds = await Promise.all(([2, 4, 1] as const).map((t) => K.dsRdata(owner, k, t)));
      return { text: ds.map((d) => `${owner}. 3600 IN DS ${d}`).join('\n'), rows: [['Key tag', String(K.keyTag(k))], ['Algorithm', `${k.algorithm} ${K.DNSSEC_ALGORITHMS[k.algorithm] ?? ''}`], ['Role', k.flags & 1 ? 'KSK' : 'ZSK'], ...(k.flags & 1 ? [] : [['Warning', 'A DS record normally points to a KSK (flags 257)'] as Row])] };
    },
  },
  'dnssec-cds-cdnskey': {
    fields: [{ id: 'name', label: 'Owner name', def: 'example.com' }, { id: 'action', label: 'Action', type: 'select', options: ['publish', 'delete'], def: 'publish' }, { id: 'dnskey', label: 'DNSKEY record or rdata', type: 'textarea', def: DNSKEY_SAMPLE, when: is('action', 'publish') }],
    run: async (v) => {
      const o = v.name.trim().replace(/\.$/, '');
      if (v.action === 'delete') return { text: `${o}. 3600 IN CDS 0 0 0 00\n${o}. 3600 IN CDNSKEY 0 3 0 AA==`, rows: [['Effect', 'Asks the parent to remove DNSSEC (RFC 8078)']] };
      const k = K.parseDnskey(v.dnskey);
      if (!(k.flags & 1)) return { error: 'CDS and CDNSKEY must be derived from a KSK (flags 257)' };
      return { text: `${o}. 3600 IN CDS ${await K.dsRdata(o, k, 2)}\n${o}. 3600 IN CDNSKEY ${k.flags} ${k.protocol} ${k.algorithm} ${k.key}`, rows: [['Key tag', String(K.keyTag(k))]] };
    },
  },
  'dnssec-nsec3': {
    fields: [{ id: 'name', label: 'Name to hash', def: 'a.example' }, { id: 'salt', label: 'Salt (hex, or -)', def: 'aabbccdd' }, { id: 'iters', label: 'Iterations', type: 'number', def: '12' }],
    run: async (v) => ({ rows: [['NSEC3 hash (base32hex)', await K.nsec3Hash(v.name, v.salt, Number(v.iters))], ['Algorithm', '1 (SHA-1)'], ...(v.salt.trim() !== '-' || Number(v.iters) > 0 ? [['Recommendation', 'RFC 9276: 0 iterations, no salt'] as Row] : [])] }),
  },
  'dnssec-dnskey-tag': {
    fields: [{ id: 'dnskey', label: 'DNSKEY record or rdata', type: 'textarea', def: DNSKEY_SAMPLE }],
    run: (v) => { const k = K.parseDnskey(v.dnskey); return { rows: [['Key tag', String(K.keyTag(k))], ['Algorithm', `${k.algorithm} ${K.DNSSEC_ALGORITHMS[k.algorithm] ?? ''}`], ['Role', k.flags & 1 ? 'KSK' : 'ZSK']] }; },
  },
  'dnssec-rrsig-planner': {
    fields: [{ id: 'days', label: 'Signature validity (days)', type: 'number', def: '30' }, { id: 'overlap', label: 'Overlap between signatures (hours)', type: 'number', def: '168' }, { id: 'skew', label: 'Clock tolerance (hours)', type: 'number', def: '1' }, { id: 'ttl', label: 'Highest TTL in the zone (seconds)', type: 'number', def: '86400' }],
    run: (v) => {
      const plan = K.planRrsig(new Date(), Number(v.days), Number(v.overlap), Number(v.skew));
      const safe = Number(v.overlap) * 3600 > Number(v.ttl);
      return { table: [['#', 'Inception', 'Expiration', 'Sign again'], ...plan.map((p, i) => [String(i + 1), K.rrsigDate(p.inception), K.rrsigDate(p.expiration), K.rrsigDate(p.resign)])], rows: [['Overlap longer than TTL', safe ? 'YES' : 'NO: caches may keep expired signatures']] };
    },
  },
  'idn-punycode': {
    fields: [{ id: 'd', label: 'Domain (Unicode or xn--)', def: 'münchen.de' }],
    run: (v) => { const a = toAsciiDomain(v.d.trim()); return a ? { rows: [['ACE form', a], ['Unicode form', toUnicodeDomain(a)]] } : { error: 'Invalid domain' }; },
  },
  'reverse-zone': {
    fields: [
      { id: 'ip', label: 'IP address or network', def: '203.0.113.0/28' }, { id: 'template', label: 'Host name template', def: 'host-{ip-dash}.example.com', ph: '{ip-dash} {last} {n}' },
      { id: 'ns', label: 'Primary name server', def: 'ns1.example.com' }, { id: 'contact', label: 'Contact e-mail', def: 'hostmaster@example.com' }, { id: 'ttl', label: 'TTL', type: 'number', def: '3600' },
    ],
    run: (v) => {
      const n = net(v.ip);
      const serial = `${new Date().toISOString().slice(0, 10).replaceAll('-', '')}01`;
      const z = S.reverseZoneFile(n, { ns: v.ns, contact: v.contact, ttl: int(v.ttl, 0, 2147483647, 'TTL'), template: v.template, serial });
      return { rows: [['Reverse zones', z.map((x) => x.zone).slice(0, 16).join(', ')], ['PTR records', String(z.reduce((a, x) => a + x.records, 0))], ...(!v.ip.includes('/') ? [['PTR name', `${S.ptrName(n.v, n.ip)}.`] as Row] : [])], text: z.filter((x) => x.records).map((x) => x.text).join('\n\n') || undefined };
    },
  },
  'ptr-coverage-planner': {
    fields: [{ id: 'cidr', label: 'Network', def: '192.168.1.0/28' }, { id: 'ptr', label: 'Existing PTR records (one per line)', type: 'textarea', def: '1.1.168.192.in-addr.arpa. IN PTR gw.example.com.\n2.1.168.192.in-addr.arpa. IN PTR srv1.example.com.' }, { id: 'pattern', label: 'Expected name pattern (regular expression)', def: '\\.example\\.com\\.?$' }],
    run: (v) => {
      const n = net(v.cidr);
      if (size(n) > 4096n) return { error: 'Network limited to 4096 addresses' };
      const re = new RegExp(v.pattern || '.', 'i');
      const found = new Map(v.ptr.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const p = l.split(/\s+/); return [p[0].toLowerCase().replace(/\.$/, ''), p.length > 1 ? p[p.length - 1] : ''] as const; }));
      const missing: string[] = [], bad: string[] = [];
      let expected = 0;
      for (let i = n.start; i <= n.end; i++) {
        if (n.v === 4 && n.prefix < 31 && (i === n.start || i === n.end)) continue;
        expected++;
        const name = S.ptrName(n.v, i), host = found.get(name);
        found.delete(name);
        if (host === undefined) missing.push(`${S.formatIp(n.v, i)}  ${name}.`);
        else if (host && !re.test(host)) bad.push(`${S.formatIp(n.v, i)}  ${host}`);
      }
      const part = (t: string, l: string[]) => (l.length ? `${t}\n${l.join('\n')}` : '');
      return { rows: [['Coverage', `${expected - missing.length} / ${expected} (${Math.round(((expected - missing.length) / expected) * 100)}%)`], ['Missing', String(missing.length)], ['Unexpected names', String(bad.length)], ['Outside the network', String(found.size)]], text: [part('# missing', missing), part('# unexpected names', bad), part('# outside the network', [...found.keys()])].filter(Boolean).join('\n\n') || undefined };
    },
  },
  'dns-edns-size': {
    fields: [{ id: 'name', label: 'Queried name', def: 'example.com' }, { id: 'zone', label: 'Records in the answer (one per line)', type: 'textarea', def: 'example.com. 3600 IN MX 10 mail1.example.com.\nexample.com. 3600 IN MX 20 mail2.example.com.\nexample.com. 3600 IN TXT "v=spf1 include:_spf.example.net ~all"' }, { id: 'sec', label: 'DNSSEC signatures', type: 'select', options: ['none', 'ECDSA P-256', 'RSA 2048'], def: 'none' }],
    run: (v) => {
      const recs = parseZoneFile(v.zone).records, nameLen = (s: string) => dnsWireName(s).length;
      const len = (r: ResourceRecord): number => {
        const p = r.rdata.trim().split(/\s+/);
        switch (r.type) {
          case 'A': return 4; case 'AAAA': return 16;
          case 'NS': case 'CNAME': case 'PTR': return nameLen(p[0]);
          case 'MX': return 2 + nameLen(p[1] ?? ''); case 'SRV': return 6 + nameLen(p[3] ?? '');
          case 'SOA': return nameLen(p[0]) + nameLen(p[1] ?? '') + 20;
          case 'TXT': { const n = new TextEncoder().encode(Q.joinTxt(r.rdata)).length; return n + Math.max(1, Math.ceil(n / 255)); }
          case 'CAA': return 2 + (p[1]?.length ?? 0) + p.slice(2).join(' ').replace(/"/g, '').length;
          case 'DNSKEY': return 4 + Math.floor((p.slice(3).join('').replace(/=+$/, '').length * 3) / 4);
          default: return new TextEncoder().encode(r.rdata).length;
        }
      };
      const sets = new Set(recs.map((r) => `${r.owner} ${r.type}`)).size;
      const sig = v.sec === 'none' ? 0 : sets * (12 + 18 + nameLen(v.name) + (v.sec === 'RSA 2048' ? 256 : 64));
      const bytes = 12 + nameLen(v.name) + 4 + recs.reduce((n, r) => n + 12 + len(r), 0) + sig + 11;
      return { rows: [['Estimated size', `${bytes} bytes`], ['Records', String(recs.length)], ['Classic UDP (512)', bytes <= 512 ? 'fits' : 'EDNS0 or TCP needed'], ['Recommended EDNS0 limit (1232)', bytes <= 1232 ? 'fits' : 'truncated, retried over TCP'], ['IPv6 without fragmentation (1452)', bytes <= 1452 ? 'fits' : 'fragmentation risk']] };
    },
  },
  'dns-zone-stats': {
    textAreaRows: 10, fields: [{ id: 'zone', label: 'Zone file content', type: 'textarea', def: ZONE_SAMPLE }],
    run: (v) => {
      const z = parseZoneFile(v.zone);
      if (!z.records.length) return { error: 'No record found' };
      const s = generateZoneStats(z);
      return { rows: [['Records', String(s.totalRecords)], ...Object.entries(s.recordsByType).map(([k, n]): Row => [k, String(n)]), ['TTL', Object.entries(s.ttlDistribution).map(([k, n]) => `${k} s × ${n}`).join(', ') || '-'], ['Longest name', `${s.longestName.name} (${s.longestName.length})`], ['SOA record', yes(s.sanityChecks.hasSoa)], ['NS record', yes(s.sanityChecks.hasNs)], ['Duplicates', String(s.sanityChecks.duplicates.length)]] };
    },
  },
  'dns-zone-diff': {
    textAreaRows: 8, fields: [{ id: 'a', label: 'Zone A', type: 'textarea', def: ZONE_SAMPLE }, { id: 'b', label: 'Zone B', type: 'textarea', def: ZONE_SAMPLE.replace('203.0.113.10', '203.0.113.11').replace('2026010101', '2026010102') }],
    run: (v) => {
      const d = compareZones(parseZoneFile(v.a), parseZoneFile(v.b));
      return { rows: [['Added', String(d.added.length)], ['Removed', String(d.removed.length)], ['Changed', String(d.changed.length)], ['Unchanged', String(d.unchanged.length)]], text: [...d.removed.map((r) => `- ${rr(r)}`), ...d.changed.flatMap((c) => [`- ${rr(c.before)}`, `+ ${rr(c.after)}`]), ...d.added.map((r) => `+ ${rr(r)}`)].join('\n') || '(identical)' };
    },
  },
  'dns-zone-linter': {
    textAreaRows: 10, fields: [{ id: 'zone', label: 'Zone file content', type: 'textarea', def: ZONE_SAMPLE.replace('203.0.113.10', '999.1.1.1') }],
    run: (v) => {
      const z = parseZoneFile(v.zone), problems = [...z.errors, ...z.warnings].map((e) => `${e.severity} line ${e.line}: ${e.message}`);
      const abs = (o: string) => o.toLowerCase().replace(/\.$/, '');
      for (const r of z.records) {
        const first = r.rdata.trim().split(/\s+/)[0];
        if (r.type === 'A' && S.parseIp(first)?.v !== 4) problems.push(`error line ${r.line}: invalid A address ${first}`);
        if (r.type === 'AAAA' && S.parseIp(first)?.v !== 6) problems.push(`error line ${r.line}: invalid AAAA address ${first}`);
        if (r.type === 'MX' && !/^\d+\s+\S+/.test(r.rdata.trim())) problems.push(`error line ${r.line}: MX needs a priority and a target`);
        if (r.type === 'CNAME' && z.records.some((o) => o !== r && abs(o.owner) === abs(r.owner) && !['RRSIG', 'NSEC'].includes(o.type))) problems.push(`error line ${r.line}: CNAME ${r.owner} coexists with other records`);
      }
      const cnames = new Set(z.records.filter((r) => r.type === 'CNAME').map((r) => abs(r.owner)));
      for (const r of z.records) if ((r.type === 'MX' || r.type === 'NS') && cnames.has(abs(r.rdata.trim().split(/\s+/).pop()!))) problems.push(`error line ${r.line}: ${r.type} points to a CNAME`);
      if (z.records.length && !z.soa) problems.push('error: no SOA record');
      if (z.records.length && !z.records.some((r) => r.type === 'NS')) problems.push('error: no NS record');
      problems.push(...checkNameLengths(z).map((n) => `error: ${n.type} ${n.name} is ${n.length} long (limit ${n.limit})`));
      return { rows: [['Records', String(z.records.length)], ['Problems', String(new Set(problems).size)]], text: [...new Set(problems)].join('\n') || '(no problem found)' };
    },
  },

  // ---- DHCP ----
  'dhcp-option-encoder': {
    fields: [
      { id: 'kind', label: 'Value type', type: 'select', options: D.OPTION_KINDS, def: 'ip-list' },
      { id: 'opt', label: 'Option number', type: 'number', def: '6' },
      { id: 'value', label: 'Value (one item per line)', type: 'textarea', def: '192.168.1.1\n192.168.1.2', ph: '10.0.0.0/8 192.168.1.1   |   1=eth0/1   |   example.com' },
    ],
    run: (v) => { const val = D.encodeOptionValue(v.kind as D.OptionKind, v.value.trim()), code = int(v.opt, 1, 254, 'Option number'); const t = D.optionTlv(code, val); return { rows: [...hexRows(val), ['Full option (TLV)', bytesToHex(t).toUpperCase()], ['Decoded', D.decodeOptionValue(code, val)]] }; },
  },
  'dhcp-option-decoder': {
    fields: [{ id: 'hex', label: 'DHCP options in hexadecimal (from Wireshark or tcpdump)', type: 'textarea', def: '350105 3304 00015180 0104ffffff00 0304c0a80101 0608c0a80101c0a80102 7908 18c0a80a c0a801fe ff' }, { id: 'opt', label: 'Option number, if the value has no header', type: 'number', def: '' }],
    run: (v) => {
      if (v.opt?.trim()) { const b = D.encodeOptionValue('hex', v.hex); return { rows: [['Length', `${b.length} bytes`]], text: D.decodeOptionValue(int(v.opt, 1, 254, 'Option number'), b) }; }
      const o = D.decodeOptions(v.hex);
      return o.length ? { rows: o.map((x): Row => [`${x.code} ${x.name}`, x.value]) } : { error: 'No option found' };
    },
  },
  'dhcp-option-43': {
    fields: [{ id: 'vendor', label: 'Wi-Fi controller', type: 'select', options: Object.keys(D.WLC_VENDORS), def: 'cisco-catalyst' }, { id: 'ips', label: 'Controller addresses', def: '192.168.10.5, 192.168.10.6' }],
    run: (v) => { const r = D.option43(v.vendor as D.WlcVendor, v.ips); return { rows: [...hexRows(r.value), ['Vendor class (option 60)', r.vendorClass || '-']], text: r.snippets }; },
  },
  'dhcp-pxe-profile': {
    fields: [{ id: 'server', label: 'TFTP or PXE server', def: '192.168.1.10' }, { id: 'x64', label: 'UEFI x64 boot file', def: 'ipxe.efi' }, { id: 'bios', label: 'BIOS boot file', def: 'undionly.kpxe' }, { id: 'x86', label: 'UEFI x86 boot file', def: '' }, { id: 'arm64', label: 'UEFI ARM64 boot file', def: '' }],
    run: (v) => ({ text: D.pxeProfile(v.server.trim(), { x64: v.x64, bios: v.bios, x86: v.x86, arm64: v.arm64 }) }),
  },
  'dhcp-fingerprint': {
    fields: [{ id: 'list', label: 'Option 55, parameter request list', def: '1,3,6,15,31,33,43,44,46,47,119,121,249,252' }, { id: 'vendor', label: 'Option 60, vendor class (optional)', def: 'MSFT 5.0' }],
    run: (v) => {
      const p = parseParameterList(v.list.trim());
      if (!p.length || p.some((x) => !(x >= 0 && x <= 255))) return { error: 'Expected option numbers: 1,3,6,15 or hexadecimal' };
      const m = searchFingerprints(p, v.vendor?.trim() || undefined).slice(0, 8), a = analyzeOptions(p, m);
      return { rows: [['Best match', m[0] ? `${m[0].fingerprint.device} (${Math.round(m[0].matchScore)}%)` : '(none)'], ['Notable options', [...new Set([...a.security, ...a.unusual])].join(', ') || '-'], ['Note', 'Indicative: devices can imitate any fingerprint']], text: m.map((x) => `${String(Math.round(x.matchScore)).padStart(3)}%  ${x.fingerprint.device}  [${x.fingerprint.category}]`).join('\n') || undefined };
    },
  },
  'dhcp-snippets': {
    fields: [{ id: 'subnet', label: 'Subnet', def: '192.168.10.0/24' }, { id: 'pool', label: 'Pool range', def: '192.168.10.100 - 192.168.10.200' }, { id: 'router', label: 'Gateway', def: '192.168.10.1' }, { id: 'dns', label: 'DNS servers', def: '192.168.10.1, 9.9.9.9' }, { id: 'domain', label: 'Domain', def: 'example.lan' }, { id: 'lease', label: 'Lease duration (seconds)', type: 'number', def: '86400' }],
    run: (v) => ({ text: D.scopeSnippets({ subnet: v.subnet, pool: v.pool, router: v.router, dns: v.dns, domain: v.domain.trim(), lease: Number(v.lease) }) }),
  },
  'dhcpv6-duid': {
    fields: [{ id: 'type', label: 'DUID type', type: 'select', options: D.DUID_TYPES, def: 'DUID-LLT' }, { id: 'value', label: 'MAC address, UUID or identifier (hex)', def: '00:1A:2B:3C:4D:5E' }, { id: 'pen', label: 'Enterprise number (IANA)', type: 'number', def: '9', when: is('type', 'DUID-EN') }],
    run: (v) => ({ rows: hexRows(D.buildDuid(v.type, v.value, new Date(), v.pen)) }),
  },
  'dhcpv6-options': {
    fields: [
      { id: 'kind', label: 'Option', type: 'select', options: D.DHCP6_KINDS, def: D.DHCP6_KINDS[0] },
      { id: 'value', label: 'Addresses, domains or prefixes (one per line)', type: 'textarea', def: '2001:db8::53\n2001:db8::54' },
      { id: 'iaid', label: 'IAID', type: 'number', def: '1', when: is('kind', D.DHCP6_KINDS[2]) },
      { id: 'preferred', label: 'Preferred lifetime (seconds)', type: 'number', def: '604800', when: is('kind', D.DHCP6_KINDS[2]) },
      { id: 'valid', label: 'Valid lifetime (seconds)', type: 'number', def: '2592000', when: is('kind', D.DHCP6_KINDS[2]) },
    ],
    run: (v) => ({ rows: hexRows(D.dhcpv6Option(v.kind, v.value.trim(), { iaid: v.iaid, preferred: v.preferred, valid: v.valid })) }),
  },

  // ---- Diagnostics DoH ----
  'dns-dmarc-check': {
    network: true, fields: [{ id: 'domain', label: 'Domain', def: 'google.com' }],
    run: async (v) => {
      const d = await Q.findDmarc(domainOf(v.domain));
      if (!d) return { rows: [['DMARC record', '(none found)']] };
      return { rows: [['Published on', `_dmarc.${d.at}`], ...Object.entries(Q.parseTags(d.record)).map(([k, x]): Row => [k, x]), ['Problems', Q.auditDmarc(d.record).join('\n') || 'none']], text: d.record };
    },
  },
  'dns-spf-check': {
    network: true, fields: [{ id: 'domain', label: 'Domain', def: 'google.com' }],
    run: async (v) => {
      const r = await Q.evaluateSpf(domainOf(v.domain));
      return { rows: [['SPF record', r.record || '(none found)'], ['DNS lookups', `${r.lookups} / 10`], ['Void lookups', `${r.voids} / 2`], ['Default result', r.all || '-'], ['Authorised networks', String(r.ips.length)], ['Problems', r.warnings.join('\n') || 'none']], text: r.trace.join('\n') || undefined };
    },
  },
  'spf-flatten': {
    network: true, fields: [{ id: 'domain', label: 'Domain', def: 'github.com' }],
    run: async (v) => {
      const d = domainOf(v.domain), r = await Q.evaluateSpf(d);
      if (!r.record) return { error: 'No SPF record found' };
      const flat = Q.flattenSpf(r), chunks = txtEscape(flat);
      return { rows: [['DNS lookups before', String(r.lookups)], ['DNS lookups after', '0'], ['Length', `${flat.length} characters, ${chunks.length} string(s)`], ['Warning', 'Provider addresses change: regenerate regularly'], ['Problems', r.warnings.join('\n') || 'none']], text: `${d}. 3600 IN TXT ${chunks.join(' ')}` };
    },
  },
  'dns-caa-check': {
    network: true, fields: [{ id: 'domain', label: 'Domain', def: 'google.com' }],
    run: async (v) => { const c = await Q.effectiveCaa(domainOf(v.domain)); return c ? { rows: [['Effective policy from', c.at], ['CAA records', String(c.records.length)]], text: c.records.join('\n') } : { rows: [['CAA records', '0'], ['Effect', 'Any certificate authority may issue']] }; },
  },
  'dns-dnssec-check': {
    network: true, fields: [{ id: 'domain', label: 'Domain', def: 'cloudflare.com' }],
    run: async (v) => {
      const d = domainOf(v.domain);
      const [a, ds, key] = await Promise.all([Q.doh(d, 'SOA'), Q.doh(d, 'DS'), Q.doh(d, 'DNSKEY')]);
      const keys = key.answers.filter((x) => x.type === 48).flatMap((x) => { try { return [K.parseDnskey(x.data)]; } catch { return []; } });
      const dsList = ds.answers.filter((x) => x.type === 43).map((x) => x.data);
      const links = await Promise.all(dsList.map(async (x) => {
        const [tag, , type] = x.split(/\s+/).map(Number);
        const k = keys.find((y) => K.keyTag(y) === tag);
        if (!k || !(type in K.DS_DIGESTS)) return `DS ${tag}: no matching key`;
        return `DS ${tag}: ${(await K.dsRdata(d, k, type as K.DsDigestType)).replace(/\s/g, '').toUpperCase() === x.replace(/\s/g, '').toUpperCase() ? 'matches' : 'does not match'} DNSKEY (${K.DNSSEC_ALGORITHMS[k.algorithm] ?? k.algorithm})`;
      }));
      return { rows: [['Validated by the resolver (AD)', yes(a.ad)], ['DS at the parent', String(dsList.length)], ['DNSKEY records', String(keys.length)]], text: [...links, ...keys.map((k) => `DNSKEY ${K.keyTag(k)} ${k.flags & 1 ? 'KSK' : 'ZSK'} ${K.DNSSEC_ALGORITHMS[k.algorithm] ?? k.algorithm}`)].join('\n') || undefined };
    },
  },
  'dns-delegation-check': {
    network: true, fields: [{ id: 'domain', label: 'Domain', def: 'example.com' }],
    run: async (v) => {
      const r = await Q.inspectDelegation(domainOf(v.domain));
      const soa: Row[] = r.soa.length >= 7 ? [['Primary name server', r.soa[0]], ['Contact', r.soa[1].replace(/\.$/, '').replace('.', '@')], ['Serial', `${r.soa[2]} (${Q.soaSerialInfo(r.soa[2])})`], ['Refresh / retry / expire', r.soa.slice(3, 6).map((x) => ttlHuman(Number(x))).join(' / ')], ['Negative TTL', ttlHuman(Number(r.soa[6]))]] : [];
      return { rows: [...soa, ['Problems', r.warnings.join('\n') || 'none']], text: `${r.chain.map((c, i) => `${'  '.repeat(i)}${c.zone}  ${c.ds ? '[DS]' : '[-]'}  ${c.ns.slice(0, 4).join(', ')}${c.ns.length > 4 ? ` +${c.ns.length - 4}` : ''}`).join('\n')}\n\n${r.ns.map((n) => `${n.host}${n.inZone ? ' (in zone)' : ''} → ${n.ips.join(', ') || '-'}`).join('\n')}` };
    },
  },
  'asn-lookup': {
    network: true, fields: [{ id: 'q', label: 'IP address or AS number', def: '9.9.9.9', ph: '2620:fe::fe, AS3215' }],
    run: async (v) => {
      const r = await Q.lookupAsn(v.q);
      return { rows: r.origins.flatMap((o): Row[] => [['AS number', `AS${o.asn}`], ['Name', o.name || '-'], ...(o.prefix ? [['Announced prefix', o.prefix] as Row] : []), ['Registry', `${o.registry} (${o.country})`], ['Allocated on', o.date || '-']]) };
    },
  },

  // ---- Analyses locales de sondes externes ----
  'http-headers-analyzer': {
    textAreaRows: 12, fields: [{ id: 'raw', label: 'Response headers (curl -sSIL https://…)', type: 'textarea', def: 'HTTP/2 200\ncontent-type: text/html; charset=utf-8\nstrict-transport-security: max-age=31536000; includeSubDomains\nx-content-type-options: nosniff\nserver: nginx/1.18.0\nset-cookie: session=abc; Path=/; HttpOnly\naccess-control-allow-origin: *' }],
    run: (v) => {
      const hops = H.parseHeaders(v.raw);
      if (!hops.length) return { error: 'No HTTP header found' };
      const last = hops[hops.length - 1], f = H.auditHeaders(last);
      return { rows: [['Final response', last.status || '-'], ['Redirects', String(hops.length - 1)], ['Score', `${H.scoreHeaders(f)} / 100`]], table: [['Level', 'Topic', 'Detail'], ...f.map((x) => [x.level, x.topic, x.detail])], text: hops.length > 1 ? hops.map((h) => `${h.status}  ${h.headers.find(([k]) => k === 'location')?.[1] ?? ''}`).join('\n') : undefined };
    },
  },
  'certificate-decoder': {
    textAreaRows: 12, fields: [{ id: 'pem', label: 'PEM certificates (openssl s_client -showcerts)', type: 'textarea', def: PEM_SAMPLE }],
    run: async (v) => {
      const certs = X.pemBlocks(v.pem, 'CERTIFICATE').map(X.parseCertificate);
      if (!certs.length) return { error: 'Paste a PEM certificate or public key' };
      const c = certs[0], days = Math.floor((c.notAfter.getTime() - Date.now()) / 86400_000), day = (d: Date) => d.toISOString().slice(0, 10);
      return {
        rows: [['Subject', c.subject || '-'], ['Issuer', c.issuer], ['Alternative names', c.san.join(', ') || '-'], ['Valid from', day(c.notBefore)], ['Valid until', `${day(c.notAfter)} (${days < 0 ? 'expired' : `${days} d`})`], ['Key', c.key], ['Signature', c.signature], ['Certificate authority', yes(c.isCa)], ['Self-issued', yes(c.subject === c.issuer)], ['Serial number', c.serial], ['SHA-256 fingerprint', bytesToHex(await digest('SHA-256', c.der), ':').toUpperCase()]],
        text: certs.length > 1 ? certs.map((x, i) => `${i}  ${x.subject}\n   ${i + 1 < certs.length ? (x.issuer === certs[i + 1].subject ? '→ next' : '✗ next certificate is not the issuer') : `issuer: ${x.issuer}`}`).join('\n') : undefined,
      };
    },
  },
  'network-command-builder': {
    fields: [{ id: 'kind', label: 'Diagnostic', type: 'select', options: H.PROBES, def: 'tls' }, { id: 'host', label: 'Host, IP address or domain', def: 'example.com' }, { id: 'port', label: 'Port', type: 'number', def: '443', when: is('kind', 'http', 'tls', 'tcp-port', 'ipv6') }],
    run: (v) => ({ text: H.probeCommands(v.kind, v.host, v.port) }),
  },
  'mtu-mss-calculator': {
    fields: [{ id: 'mtu', label: 'Link MTU', type: 'number', def: '1500', ph: '1500, 9000' }, { id: 'enc', label: 'Encapsulation', type: 'select', options: Object.keys(R.ENCAPSULATIONS), def: 'PPPoE (8)' }, { id: 'enc2', label: 'Second encapsulation', type: 'select', options: Object.keys(R.ENCAPSULATIONS), def: 'none' }],
    run: (v) => {
      const mtu = int(v.mtu, 576, 65535, 'Link MTU') - R.ENCAPSULATIONS[v.enc] - R.ENCAPSULATIONS[v.enc2];
      return { rows: [['Usable MTU', String(mtu)], ['TCP MSS over IPv4', String(mtu - 40)], ['TCP MSS over IPv6', String(mtu - 60)], ['IPv6 minimum (1280)', mtu >= 1280 ? 'fits' : 'too small for IPv6'], ['Test on Windows', `ping -f -l ${mtu - 28} <host>`], ['Test on Linux', `ping -M do -s ${mtu - 28} <host>`]] };
    },
  },

  // ---- Références ----
  'port-reference': { fields: [{ id: 'q', label: 'Filter', def: '', ph: '443, dns, udp…' }], run: (v, lang = 'en') => {
    const n = /^\d+$/.test(v.q.trim()) ? Number(v.q) : null;
    const hit = R.PORTS.filter(([p]) => { if (n === null) return true; const [a, b] = p.split('-').map(Number); return n >= a && n <= (b ?? a); });
    return reference((hit.length ? hit : R.PORTS).map(([p, pr, s, sec, note]) => [p, pr, s, netLabel(sec, lang), R.L(note, lang)]), ['Port', 'Proto', 'Service', 'TLS', 'Note'], hit.length && n !== null ? '' : v.q, lang);
  } },
  'ip-ranges-reference': { fields: [{ id: 'q', label: 'IP address or filter', def: '', ph: '172.20.1.5, private…' }], run: (v, lang = 'en') => {
    const a = S.parseIp(v.q);
    const rows = R.RANGES.filter(([n]) => { if (!a) return true; const r = net(n); return r.v === a.v && a.n >= r.start && a.n <= r.end; }).map(([n, rfc, use]) => [n, rfc, R.L(use, lang)]);
    if (a && !rows.length) return { rows: [['Address', S.formatIp(a.v, a.n)], ['Type', 'Public, no special use']] };
    return reference(rows, ['Range', 'RFC', 'Use'], a ? '' : v.q, lang);
  } },
  'icmp-reference': { fields: [{ id: 'q', label: 'Filter', def: '', ph: 'ICMPv6, ping, MTU…' }], run: (v, lang = 'en') => reference(R.ICMP.map(([f, t, n, u]) => [f, t, n, R.L(u, lang)]), ['Family', 'Type', 'Name', 'Use'], v.q, lang) },
  'multicast-reference': { fields: [{ id: 'q', label: 'Filter', def: '', ph: 'mDNS, ff02, OSPF…' }], run: (v, lang = 'en') => reference(R.MULTICAST.map(([a, p, s]) => [a, p, R.L(s, lang)]), ['Address', 'Protocol', 'Scope'], v.q, lang) },
  'network-concepts': {
    fields: [{ id: 'topic', label: 'Topic', type: 'select', options: Object.keys(R.CONCEPTS), def: 'cidr' }],
    run: (v, lang = 'en') => { const c = R.CONCEPTS[v.topic]; return { rows: [['Topic', R.L(c.title, lang)]], text: R.L(c.body, lang) }; },
  },
};
