// Ensembles d'adresses IPv4 et IPv6 : une seule implémentation (BigInt) pour les deux familles.
import { intToIPv4, ipv6ToCompressed, parseIPv4, parseIPv6 } from './network';

export type Family = 4 | 6;
export interface IpRange { v: Family; start: bigint; end: bigint }
export interface Net extends IpRange { prefix: number }

export const bitsOf = (v: Family): number => (v === 4 ? 32 : 128);

export function parseIp(s: string): { v: Family; n: bigint } | null {
  const four = parseIPv4(s);
  if (four !== null) return { v: 4, n: BigInt(four) };
  const six = parseIPv6(s);
  return six === null ? null : { v: 6, n: six };
}

export function formatIp(v: Family, n: bigint): string {
  return v === 4 ? intToIPv4(Number(n)) : ipv6ToCompressed(n);
}

/** « IP/préfixe » ou IP seule (hôte). Les bits d'hôte sont ignorés : start = adresse réseau. */
export function parseNet(s: string): (Net & { ip: bigint }) | null {
  const parts = s.trim().split('/');
  if (parts.length > 2) return null;
  const ip = parseIp(parts[0]);
  if (!ip) return null;
  const bits = bitsOf(ip.v);
  if (parts[1] !== undefined && !/^\d{1,3}$/.test(parts[1])) return null;
  const prefix = parts[1] === undefined ? bits : Number(parts[1]);
  if (prefix > bits) return null;
  return { ...netAt(ip.v, ip.n, prefix), ip: ip.n };
}

export function netAt(v: Family, n: bigint, prefix: number): Net {
  const size = 1n << BigInt(bitsOf(v) - prefix);
  const start = (n / size) * size;
  return { v, start, end: start + size - 1n, prefix };
}

export const formatNet = (n: Net): string => `${formatIp(n.v, n.start)}/${n.prefix}`;

/** IP, CIDR ou plage « début - fin ». */
export function parseRange(s: string): IpRange | null {
  const net = parseNet(s);
  if (net) return { v: net.v, start: net.start, end: net.end };
  const m = s.trim().match(/^(\S+)\s*(?:-|–|\s)\s*(\S+)$/);
  if (!m) return null;
  const a = parseIp(m[1]), b = parseIp(m[2]);
  return a && b && a.v === b.v && a.n <= b.n ? { v: a.v, start: a.n, end: b.n } : null;
}

/** Une entrée par ligne (ou séparées par des virgules). Lève une erreur sur la première entrée invalide. */
export function parseRangeList(text: string): IpRange[] {
  return text.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean).map((x) => {
    const r = parseRange(x);
    if (!r) throw new Error(`Invalid entry: ${x}`);
    return r;
  });
}

export function mergeRanges(list: IpRange[]): IpRange[] {
  const out: IpRange[] = [];
  for (const r of [...list].sort((a, b) => a.v - b.v || (a.start < b.start ? -1 : a.start > b.start ? 1 : 0))) {
    const last = out[out.length - 1];
    if (last && last.v === r.v && r.start <= last.end + 1n) {
      if (r.end > last.end) last.end = r.end;
    } else out.push({ v: r.v, start: r.start, end: r.end });
  }
  return out;
}

export function subtractRanges(from: IpRange[], minus: IpRange[]): IpRange[] {
  let cur = mergeRanges(from);
  for (const m of mergeRanges(minus)) {
    cur = cur.flatMap((r) => {
      if (r.v !== m.v || m.end < r.start || m.start > r.end) return [r];
      const out: IpRange[] = [];
      if (r.start < m.start) out.push({ v: r.v, start: r.start, end: m.start - 1n });
      if (r.end > m.end) out.push({ v: r.v, start: m.end + 1n, end: r.end });
      return out;
    });
  }
  return cur;
}

export function intersectRanges(a: IpRange[], b: IpRange[]): IpRange[] {
  const out: IpRange[] = [];
  for (const x of a) for (const y of b) {
    if (x.v !== y.v) continue;
    const start = x.start > y.start ? x.start : y.start;
    const end = x.end < y.end ? x.end : y.end;
    if (start <= end) out.push({ v: x.v, start, end });
  }
  return mergeRanges(out);
}

export function gapsBetween(list: IpRange[]): IpRange[] {
  const m = mergeRanges(list);
  const out: IpRange[] = [];
  for (let i = 1; i < m.length; i++) {
    if (m[i].v === m[i - 1].v) out.push({ v: m[i].v, start: m[i - 1].end + 1n, end: m[i].start - 1n });
  }
  return out;
}

/** Plus petite liste de CIDR couvrant exactement la plage. */
export function rangeToNets(r: IpRange): Net[] {
  const bits = bitsOf(r.v);
  const out: Net[] = [];
  let cur = r.start;
  while (cur <= r.end) {
    let host = 0;
    while (host < bits) {
      const size = 1n << BigInt(host + 1);
      if (cur % size !== 0n || cur + size - 1n > r.end) break;
      host++;
    }
    out.push({ v: r.v, start: cur, end: cur + (1n << BigInt(host)) - 1n, prefix: bits - host });
    cur += 1n << BigInt(host);
  }
  return out;
}

export const aggregate = (list: IpRange[]): Net[] => mergeRanges(list).flatMap(rangeToNets);

/** Plus petit CIDR unique contenant toutes les plages d'une même famille. */
export function smallestSupernet(list: IpRange[]): Net | null {
  if (!list.length || list.some((r) => r.v !== list[0].v)) return null;
  const v = list[0].v;
  const start = list.reduce((m, r) => (r.start < m ? r.start : m), list[0].start);
  const end = list.reduce((m, r) => (r.end > m ? r.end : m), list[0].end);
  for (let p = bitsOf(v); p > 0; p--) {
    const n = netAt(v, start, p);
    if (n.end >= end) return n;
  }
  return netAt(v, start, 0);
}

/** Découpe chaque bloc en sous-réseaux de la taille demandée (les blocs plus petits restent inchangés). */
export function deaggregate(list: IpRange[], prefix: number, limit = 4096): { nets: Net[]; total: bigint } {
  const blocks = aggregate(list);
  const nets: Net[] = [];
  let total = 0n;
  for (const b of blocks) {
    if (b.prefix >= prefix) { total++; if (nets.length < limit) nets.push(b); continue; }
    const count = 1n << BigInt(prefix - b.prefix);
    total += count;
    const size = 1n << BigInt(bitsOf(b.v) - prefix);
    for (let i = 0n; i < count && nets.length < limit; i++) {
      nets.push({ v: b.v, start: b.start + i * size, end: b.start + (i + 1n) * size - 1n, prefix });
    }
  }
  return { nets, total };
}

/** Premiers sous-réseaux libres d'un /prefix dans un pool, compte tenu des blocs déjà alloués. */
export function freeSubnets(pool: Net, used: IpRange[], prefix: number, count: number): Net[] {
  const size = 1n << BigInt(bitsOf(pool.v) - prefix);
  const out: Net[] = [];
  for (const free of subtractRanges([pool], used)) {
    let s = ((free.start + size - 1n) / size) * size;
    while (s + size - 1n <= free.end && out.length < count) {
      out.push({ v: pool.v, start: s, end: s + size - 1n, prefix });
      s += size;
    }
  }
  return out;
}

export function usableHosts(n: Net): bigint {
  const size = n.end - n.start + 1n;
  return n.v === 4 && n.prefix < 31 ? size - 2n : size;
}

/** Nom PTR complet d'une adresse. */
export function ptrName(v: Family, n: bigint): string {
  if (v === 4) return `${intToIPv4(Number(n)).split('.').reverse().join('.')}.in-addr.arpa`;
  return `${[...n.toString(16).padStart(32, '0')].reverse().join('.')}.ip6.arpa`;
}

/** Zones inverses délégables (frontières d'octet en IPv4, de quartet en IPv6) couvrant un réseau. */
export function reverseZones(net: Net, limit = 256): string[] {
  const step = net.v === 4 ? 8 : 4;
  const maxCut = net.v === 4 ? 24 : 128;
  const cut = Math.min(maxCut, Math.max(step, Math.ceil(net.prefix / step) * step));
  const drop = (bitsOf(net.v) - cut) / step;
  if (net.prefix > maxCut) return [ptrName(net.v, net.start).split('.').slice(1).join('.')];
  return deaggregate([net], cut, limit).nets.map((z) => ptrName(z.v, z.start).split('.').slice(drop).join('.'));
}

export interface ReverseZoneOptions { ns: string; contact: string; ttl: number; template: string; serial: string }

/** Fichier de zone inverse complet. Modèle : {ip} {ip-dash} {n} {last}. */
export function reverseZoneFile(net: Net, o: ReverseZoneOptions, limit = 1024): { zone: string; text: string; records: number }[] {
  const dot = (s: string) => (s.endsWith('.') ? s : `${s}.`);
  const byZone = new Map<string, string[]>();
  const zones = reverseZones(net);
  const total = net.end - net.start + 1n;
  const max = total > BigInt(limit) ? BigInt(limit) : total;
  for (let i = 0n; i < max; i++) {
    const n = net.start + i;
    if (net.v === 4 && net.prefix < 31 && (n === net.start || n === net.end)) continue;
    const ptr = ptrName(net.v, n);
    const zone = zones.find((z) => ptr.endsWith(`.${z}`));
    if (!zone) continue;
    const ip = formatIp(net.v, n);
    const host = o.template
      .replaceAll('{ip-dash}', net.v === 4 ? ip.replaceAll('.', '-') : n.toString(16).padStart(32, '0').match(/.{4}/g)!.join('-'))
      .replaceAll('{ip}', ip).replaceAll('{n}', String(i)).replaceAll('{last}', String(n & (net.v === 4 ? 0xffn : 0xffffn)));
    const list = byZone.get(zone) ?? [];
    list.push(`${ptr.slice(0, -(zone.length + 1)).padEnd(8)} IN PTR ${dot(host)}`);
    byZone.set(zone, list);
  }
  return zones.map((zone) => {
    const recs = byZone.get(zone) ?? [];
    return {
      zone, records: recs.length,
      text: [`$ORIGIN ${zone}.`, `$TTL ${o.ttl}`,
        `@ IN SOA ${dot(o.ns)} ${dot(o.contact.replace('@', '.'))} ( ${o.serial} 7200 3600 1209600 3600 )`,
        `@ IN NS ${dot(o.ns)}`, ...recs].join('\n'),
    };
  });
}
