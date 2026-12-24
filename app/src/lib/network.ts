// SentinelTools — network logic library (pure, offline-first, unit-testable)
// All heavy lifting for the "network" category. No network calls except DoH helpers at the bottom.

// ---------- IPv4 ----------

export function parseIPv4(s: string): number | null {
  const m = s.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = [ +m[1], +m[2], +m[3], +m[4] ];
  if (parts.some((p) => p > 255)) return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

export function intToIPv4(n: number): string {
  return [24, 16, 8, 0].map((sh) => (n >>> sh) & 255).join('.');
}

export function prefixToMask(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function maskToPrefix(mask: number): number {
  let m = mask >>> 0;
  if (m === 0) return 0;
  let zeros = 0;
  while (m !== 0 && (m & 1) === 0) { zeros++; m >>>= 1; }
  // remaining bits must all be 1 for a contiguous mask
  return m === (2 ** (32 - zeros) - 1) >>> 0 || (m === 0xffffffff >>> 0 && zeros === 0) ? 32 - zeros : -1;
}

export interface CidrInfo {
  input: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  netmask: string;
  wildcard: string;
  prefix: number;
  totalAddresses: number;
  usableHosts: number;
  cidrNotation: string;
  ipClass: string;
  ipType: string;
  binaryNetmask: string;
}

export function parseCidr(s: string): { ip: number; prefix: number } | null {
  const parts = s.trim().split('/');
  if (parts.length > 2) return null;
  const [ipPart, prefixPart] = parts;
  if (prefixPart !== undefined && !/^\d{1,2}$/.test(prefixPart)) return null;
  const ip = parseIPv4(ipPart ?? '');
  if (ip === null) return null;
  const prefix = prefixPart === undefined ? 32 : parseInt(prefixPart, 10);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  return { ip, prefix };
}

export function cidrInfo(input: string): CidrInfo | null {
  const m = input.trim().match(/^(\S+)[\s/]+(\d+\.\d+\.\d+\.\d+)$/);
  const mask4 = m ? parseIPv4(m[2]) : null;
  if (m && (mask4 === null || maskToPrefix(mask4) < 0)) return null;
  const p = parseCidr(m ? `${m[1]}/${maskToPrefix(mask4!)}` : input);
  if (!p) return null;
  const mask = prefixToMask(p.prefix);
  const network = (p.ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - p.prefix);
  const usable = p.prefix >= 31 ? total : Math.max(0, total - 2);
  const firstHost = p.prefix >= 31 ? network : (network + 1) >>> 0;
  const lastHost = p.prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
  let ipClass = 'Unknown';
  const first = network >>> 24;
  if (first >= 1 && first <= 126) ipClass = 'A';
  else if (first === 127) ipClass = 'A (loopback)';
  else if (first >= 128 && first <= 191) ipClass = 'B';
  else if (first >= 192 && first <= 223) ipClass = 'C';
  else if (first >= 224 && first <= 239) ipClass = 'D (multicast)';
  else if (first >= 240 && first <= 255) ipClass = 'E (reserved)';
  let ipType = 'Public';
  if (
    (network >>> 24) === 10 ||
    ((network >>> 16) === 0xac10) ||
    ((network >>> 16) === 0xc0a8) ||
    ((network >>> 24) === 127) ||
    ((network >>> 24) === 169 && (network >>> 16) === 0xa9fe) ||
    ((network >>> 16) === 0xa9fe) ||
    (network >>> 24) >= 224
  ) ipType = 'Private / special';
  return {
    input: input.trim(),
    network: intToIPv4(network),
    broadcast: intToIPv4(broadcast),
    firstHost: intToIPv4(firstHost),
    lastHost: intToIPv4(lastHost),
    netmask: intToIPv4(mask),
    wildcard: intToIPv4((~mask) >>> 0),
    prefix: p.prefix,
    totalAddresses: total,
    usableHosts: usable,
    cidrNotation: `${intToIPv4(network)}/${p.prefix}`,
    ipClass,
    ipType,
    binaryNetmask: (mask >>> 0).toString(2).padStart(32, '0').replace(/(.{8})/g, '$1 ').trim(),
  };
}

// ---------- CIDR set operations (arrays of [start, end] as numbers) ----------

type Range = [number, number];

export function cidrToRange(ip: number, prefix: number): Range {
  const mask = prefixToMask(prefix);
  const start = (ip & mask) >>> 0;
  return [start, (start | (~mask >>> 0)) >>> 0];
}

// Split a CIDR into N equal subnets (prefix increases by log2(n), n must be power of 2)
export function splitCidr(input: string, count: number): string[] | null {
  const p = parseCidr(input);
  if (!p || count < 1) return null;
  const bits = Math.ceil(Math.log2(count));
  const newPrefix = p.prefix + bits;
  if (newPrefix > 32) return null;
  const mask = prefixToMask(p.prefix);
  const base = (p.ip & mask) >>> 0;
  const step = 2 ** (32 - newPrefix);
  const out: string[] = [];
  for (let i = 0; i < 2 ** bits; i++) out.push(`${intToIPv4((base + i * step) >>> 0)}/${newPrefix}`);
  return out.slice(0, count);
}

// VLSM: given base CIDR and host counts, allocate subnets largest-first
export function vlsmAllocate(baseInput: string, hostCounts: number[]): { hosts: number; cidr: string; network: string; broadcast: string }[] | null {
  const p = parseCidr(baseInput);
  if (!p) return null;
  const [baseStart, baseEnd] = cidrToRange(p.ip, p.prefix);
  let cursor = baseStart;
  const out = [...hostCounts].sort((a, b) => b - a).map((hosts) => {
    const needed = Math.max(1, hosts) + 2;
    let prefix = 32;
    while (2 ** (32 - prefix) < needed) prefix--;
    if (prefix < 0) return null;
    const step = 2 ** (32 - prefix);
    const aligned = Math.ceil(cursor / step) * step;
    if (aligned + step - 1 > baseEnd) return null;
    cursor = aligned + step;
    const r = cidrToRange(aligned, prefix);
    return { hosts, cidr: `${intToIPv4(aligned)}/${prefix}`, network: intToIPv4(r[0]), broadcast: intToIPv4(r[1]) };
  });
  if (out.some((x) => x === null)) return null;
  return out as { hosts: number; cidr: string; network: string; broadcast: string }[];
}

// ---------- IPv6 ----------

export function parseIPv6(s: string): bigint | null {
  let str = s.trim().toLowerCase();
  const zoneIdx = str.indexOf('%');
  if (zoneIdx >= 0) str = str.slice(0, zoneIdx);
  if (!/^[0-9a-f:.]+$/.test(str)) return null;
  if ((str.match(/::/g) || []).length > 1) return null;
  let head = str, tail = '';
  if (str.includes('::')) {
    const idx = str.indexOf('::');
    head = str.slice(0, idx);
    tail = str.slice(idx + 2);
  }
  const headGroups = head ? head.split(':') : [];
  const tailGroups = tail ? tail.split(':') : [];
  // embedded IPv4
  const last = (tailGroups[tailGroups.length - 1] ?? headGroups[headGroups.length - 1] ?? '');
  let v4Tail: number[] = [];
  if (last.includes('.')) {
    if (!str.endsWith(last)) return null;
    const ip = parseIPv4(last);
    if (ip === null) return null;
    v4Tail = [(ip >>> 16) & 0xffff, ip & 0xffff];
    if (tail) tailGroups.pop(); else headGroups.pop();
  }
  const allTail = [...tailGroups, ...v4Tail.map((x) => x.toString(16))];
  const allHead = [...headGroups, ...(str.includes('::') ? [] : v4Tail.map((x) => x.toString(16)))];
  if (!str.includes('::') && allHead.length + (str.includes('::') ? 0 : 0) !== 8 && allHead.length + allTail.length !== 8) return null;
  const missing = 8 - allHead.length - allTail.length;
  if (str.includes('::') && missing < 1) return null;
  const groups = str.includes('::') ? [...allHead, ...Array(missing).fill('0'), ...allTail] : [...allHead];
  if (groups.length !== 8) return null;
  let val = 0n;
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
    val = (val << 16n) | BigInt(parseInt(g, 16));
  }
  return val;
}

export function ipv6ToCompressed(v: bigint): string {
  const groups: string[] = [];
  for (let i = 0; i < 8; i++) groups.push(((v >> BigInt((7 - i) * 16)) & 0xffffn).toString(16));
  // find longest zero run
  let bestStart = -1, bestLen = 0, curStart = -1, curLen = 0;
  groups.forEach((g, i) => {
    if (g === '0') {
      if (curStart < 0) { curStart = i; curLen = 1; } else curLen++;
      if (curLen > bestLen) { bestLen = curLen; bestStart = curStart; }
    } else { curStart = -1; curLen = 0; }
  });
  if (bestLen >= 2) {
    return groups.slice(0, bestStart).join(':') + '::' + groups.slice(bestStart + bestLen).join(':');
  }
  return groups.join(':');
}

export function ipv6ToExpanded(v: bigint): string {
  const groups: string[] = [];
  for (let i = 0; i < 8; i++) groups.push(((v >> BigInt((7 - i) * 16)) & 0xffffn).toString(16).padStart(4, '0'));
  return groups.join(':');
}

export function ipv6PrefixInfo(input: string): { network: string; prefix: number; rangeStart: string; rangeEnd: string; total: string } | null {
  const parts = input.trim().split('/');
  if (parts.length > 2) return null;
  const [addrPart, prefixPart] = parts;
  if (prefixPart !== undefined && !/^\d{1,3}$/.test(prefixPart)) return null;
  const v = parseIPv6(addrPart ?? '');
  if (v === null) return null;
  const prefix = prefixPart === undefined ? 128 : parseInt(prefixPart, 10);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 128) return null;
  const hostBits = 128 - prefix;
  const mask = hostBits >= 128 ? 0n : ((1n << 128n) - 1n) ^ ((1n << BigInt(hostBits)) - 1n);
  const network = v & mask;
  return {
    network: ipv6ToCompressed(network),
    prefix,
    rangeStart: ipv6ToCompressed(network),
    rangeEnd: ipv6ToCompressed(network | ((1n << BigInt(hostBits)) - 1n)),
    total: (2n ** BigInt(hostBits)).toString(),
  };
}

export function macToEUI64(mac: string): string | null {
  const m = mac.trim().toLowerCase().match(/^([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})$/);
  if (!m) return null;
  const b = [1, 2, 3, 4, 5, 6].map((i) => parseInt(m[i], 16));
  b[0] ^= 0x02;
  const groups = [b[0], b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]];
  return groups.map((g) => g.toString(16).padStart(2, '0')).join(':');
}

export function eui64ToLinkLocal(eui64: string): string | null {
  const e = macToEUI64(eui64) ?? (parseIPv6(eui64) !== null ? eui64 : null);
  if (!e) return null;
  const hex = e.replace(/:/g, '');
  const hextets = [hex.slice(0, 4), hex.slice(4, 8), hex.slice(8, 12), hex.slice(12, 16)].join(':');
  const v = parseIPv6(`fe80::${hextets}`);
  if (v === null) return null;
  return ipv6ToCompressed(v);
}

export function ipv4ToIPv6Mapped(ipv4: string): string | null {
  const v = parseIPv4(ipv4);
  if (v === null) return null;
  return ipv6ToCompressed(0xffff00000000n + BigInt(v));
}

export function ipv4ToNat64(ipv4: string, prefix = '64:ff9b::'): string | null {
  const v = parseIPv4(ipv4);
  if (v === null) return null;
  const p = parseIPv6(prefix.replace(/\/96$/, ''));
  if (p === null || (p & 0xffffffffn) !== 0n) return null;
  return ipv6ToCompressed(p | BigInt(v));
}

export function generateULA(): string {
  const rand = new Uint8Array(5);
  crypto.getRandomValues(rand);
  const fd = 'fd';
  const globalId = Array.from(rand).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 10);
  const subnet = '0000';
  const iidBytes = new Uint8Array(8);
  crypto.getRandomValues(iidBytes);
  iidBytes[0] |= 0x02;
  const iid = Array.from(iidBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const hex = `${fd}${globalId.slice(0, 2)}:${globalId.slice(2, 6)}:${globalId.slice(6, 10)}:${subnet}:${iid.slice(0, 4)}:${iid.slice(4, 8)}:${iid.slice(8, 12)}:${iid.slice(12, 16)}`;
  return ipv6ToCompressed(parseIPv6(hex)!);
}

export function isValidIPv4(s: string): boolean { return parseIPv4(s) !== null; }
export function isValidIPv6(s: string): boolean { return parseIPv6(s) !== null; }

export function macFormats(mac: string): { label: string; value: string }[] | null {
  const m = mac.trim().toLowerCase().match(/^([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})[:-]?([0-9a-f]{2})$/);
  if (!m) return null;
  const b = [1, 2, 3, 4, 5, 6].map((i) => m[i]);
  return [
    { label: 'Colon', value: b.join(':') },
    { label: 'Hyphen', value: b.join('-') },
    { label: 'Dot (Cisco)', value: `${b[0]}${b[1]}.${b[2]}${b[3]}.${b[4]}${b[5]}` },
    { label: 'Bare', value: b.join('') },
    { label: 'EUI-64', value: macToEUI64(mac) ?? '-' },
    { label: 'Link-local IPv6', value: eui64ToLinkLocal(mac) ?? '-' },
  ];
}

// ---------- DNS record builders ----------

function escTxt(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export type DnsKind = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'NS' | 'TXT' | 'SRV' | 'CAA' | 'PTR' | 'NAPTR' | 'RP' | 'SSHFP' | 'TLSA' | 'LOC' | 'SVCB' | 'HTTPS' | 'DS';

/** Coordonnée décimale → « d m s.sss H » (RFC 1876). */
function locAngle(value: string | undefined, max: number, pos: string, neg: string): string | null {
  const n = Number(value);
  if (!value?.trim() || !Number.isFinite(n) || Math.abs(n) > max) return null;
  const ms = Math.round(Math.abs(n) * 3600_000);
  return `${Math.floor(ms / 3600_000)} ${Math.floor(ms / 60_000) % 60} ${((ms % 60_000) / 1000).toFixed(3)} ${n < 0 ? neg : pos}`;
}

export function buildDnsRecord(kind: DnsKind, p: Record<string, string>): string | null {
  const head = `${p.name?.trim() || '@'} ${p.ttl?.trim() || '3600'} IN ${kind}`;
  const num = (s: string | undefined, def: number, max = 65535): number | null => {
    const n = s === undefined || s.trim() === '' ? def : Number(s);
    return Number.isInteger(n) && n >= 0 && n <= max ? n : null;
  };
  const target = p.value?.trim() ?? '';
  const isHost = /^(\.|@|[a-z0-9_*]([a-z0-9_.*-]*[a-z0-9])?\.?)$/i.test(target);
  const prio = num(p.priority, 10);
  switch (kind) {
    case 'A': { const ip = parseIPv4(target); return ip === null ? null : `${head} ${intToIPv4(ip)}`; }
    case 'AAAA': { const v = parseIPv6(target); return v === null ? null : `${head} ${ipv6ToCompressed(v)}`; }
    case 'CNAME': case 'NS': case 'PTR': return isHost ? `${head} ${target}` : null;
    case 'MX': return isHost && prio !== null ? `${head} ${prio} ${target}` : null;
    case 'TXT': return `${head} ${txtEscape(p.value ?? '').join(' ')}`;
    case 'SRV': {
      const weight = num(p.weight, 5), port = num(p.port, 443);
      if (!isHost || prio === null || weight === null || port === null || !p.service?.trim()) return null;
      return `_${p.service.trim().replace(/^_/, '')}._${p.proto || 'tcp'}.${head} ${prio} ${weight} ${port} ${target}`;
    }
    case 'CAA': return target ? `${head} ${p.flags || '0'} ${p.tag || 'issue'} "${escTxt(target)}"` : null;
    case 'NAPTR': {
      const order = num(p.order, 100), pref = num(p.pref, 10);
      return order === null || pref === null ? null : `${head} ${order} ${pref} "${escTxt(p.nflags ?? '')}" "${escTxt(p.service ?? '')}" "${escTxt(p.regexp ?? '')}" ${p.replacement?.trim() || '.'}`;
    }
    case 'RP': {
      const m = (p.mailbox ?? '').trim().match(/^([^@\s]+)@([^@\s]+)$/);
      return m ? `${head} ${m[1].replace(/\./g, '\\.')}.${m[2].replace(/\.?$/, '.')} ${p.txt?.trim() || '.'}` : null;
    }
    case 'LOC': {
      const lat = locAngle(p.lat, 90, 'N', 'S'), lon = locAngle(p.lon, 180, 'E', 'W'), alt = Number(p.alt || 0);
      return lat && lon && Number.isFinite(alt) ? `${head} ${lat} ${lon} ${alt.toFixed(2)}m 1m 10000m 10m` : null;
    }
    case 'SVCB': case 'HTTPS': return isHost && prio !== null ? `${head} ${prio} ${target}${prio && p.params?.trim() ? ` ${p.params.trim()}` : ''}` : null;
    case 'SSHFP': { const m = (p.rdata ?? '').trim().match(/^([1-46])\s+([12])\s+([0-9a-f\s:]+)$/i); const h = m?.[3].replace(/[\s:]/g, '') ?? ''; return m && h.length === (m[2] === '1' ? 40 : 64) ? `${head} ${m[1]} ${m[2]} ${h.toUpperCase()}` : null; }
    case 'TLSA': { const m = (p.rdata ?? '').trim().match(/^([0-3])\s+([01])\s+([0-2])\s+([0-9a-f\s:]+)$/i); const h = m?.[4].replace(/[\s:]/g, '') ?? ''; return m && (m[3] === '0' ? h.length % 2 === 0 : h.length === (m[3] === '1' ? 64 : 128)) ? `${head} ${m[1]} ${m[2]} ${m[3]} ${h.toUpperCase()}` : null; }
    case 'DS': { const m = (p.rdata ?? '').trim().match(/^(\d{1,5})\s+(\d{1,3})\s+([124])\s+([0-9a-f\s]+)$/i); const h = m?.[4].replace(/\s/g, '') ?? ''; return m && Number(m[1]) <= 65535 && h.length === { 1: 40, 2: 64, 4: 96 }[Number(m[3]) as 1 | 2 | 4] ? `${head} ${m[1]} ${m[2]} ${m[3]} ${h.toUpperCase()}` : null; }
    default: return null;
  }
}

export function buildSpf(mechanisms: string[]): string {
  return `v=spf1 ${mechanisms.join(' ')}`;
}

export function buildDmarc(policy: string, pct = 100, rua?: string, ruf?: string, sub?: string): string {
  let r = `v=DMARC1; p=${policy}; pct=${pct}`;
  if (rua) r += `; rua=mailto:${rua}`;
  if (ruf) r += `; ruf=mailto:${ruf}`;
  if (sub) r += `; sp=${sub}`;
  return r + ';';
}

export function txtEscape(s: string, maxLen = 255): string[] {
  // split into <=255 char quoted chunks
  const out: string[] = [];
  for (let i = 0; i < s.length; i += maxLen) out.push(`"${escTxt(s.slice(i, i + maxLen))}"`);
  return out.length ? out : ['""'];
}

export function toAsciiDomain(domain: string): string | null {
  // Les « _ » (_dmarc, _sip) sont valides en DNS ; l'analyse d'URL n'effectue que la conversion IDNA.
  if (!domain || /[\s/:?#@\\]/.test(domain)) return null;
  try { return new URL(`http://${domain}`).hostname || null; } catch { return null; }
}

/** Décodage Punycode (RFC 3492) d'un nom « xn-- ». */
export function toUnicodeDomain(ascii: string): string {
  return ascii.split('.').map((label) => {
    if (!/^xn--/i.test(label)) return label;
    const src = label.slice(4).toLowerCase(), cut = src.lastIndexOf('-');
    const out = cut > 0 ? Array.from(src.slice(0, cut), (c) => c.codePointAt(0)!) : [];
    let n = 128, i = 0, bias = 72;
    for (let pos = cut > 0 ? cut + 1 : 0; pos < src.length;) {
      const old = i;
      for (let w = 1, k = 36; ; k += 36) {
        const c = src.charCodeAt(pos++);
        const digit = c >= 97 && c <= 122 ? c - 97 : c >= 48 && c <= 57 ? c - 22 : 99;
        if (digit > 35) return label;
        i += digit * w;
        const t = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
        if (digit < t) break;
        w *= 36 - t;
      }
      let delta = old === 0 ? Math.floor((i - old) / 700) : (i - old) >> 1;
      const len = out.length + 1;
      delta += Math.floor(delta / len);
      let k = 0;
      while (delta > 455) { delta = Math.floor(delta / 35); k += 36; }
      bias = k + Math.floor((36 * delta) / (delta + 38));
      n += Math.floor(i / len);
      i %= len;
      if (n > 0x10ffff) return label;
      out.splice(i++, 0, n);
    }
    return String.fromCodePoint(...out);
  }).join('.');
}

export function ttlHuman(seconds: number): string {
  const units: [number, string][] = [[31536000, 'y'], [2592000, 'mo'], [604800, 'w'], [86400, 'd'], [3600, 'h'], [60, 'm'], [1, 's']];
  if (seconds <= 0) return '0s';
  const parts: string[] = [];
  let rem = seconds;
  for (const [secs, label] of units) {
    if (rem >= secs) {
      const n = Math.floor(rem / secs);
      parts.push(`${n}${label}`);
      rem -= n * secs;
    }
  }
  return parts.join(' ');
}

// ---------- DHCP ----------

export function dhcpLeaseInfo(leaseSeconds: number, renewalPct = 0.5, rebindingPct = 0.875): { t1: string; t2: string; lease: string } {
  return {
    t1: ttlHuman(Math.floor(leaseSeconds * renewalPct)),
    t2: ttlHuman(Math.floor(leaseSeconds * rebindingPct)),
    lease: ttlHuman(leaseSeconds),
  };
}

export function iaidFromMac(mac: string): string | null {
  const m = macFormats(mac);
  if (!m) return null;
  const bare = m.find((x) => x.label === 'Bare')!.value;
  return parseInt(bare.slice(-8), 16).toString(16).padStart(8, '0').toUpperCase();
}

// ---------- DoH diagnostics (only network calls in the app; allowlisted resolvers) ----------

export const DOH_RESOLVERS = [
  { name: 'Google', url: 'https://dns.google/resolve' },
  { name: 'Cloudflare', url: 'https://cloudflare-dns.com/dns-query' },
  { name: 'Quad9', url: 'https://dns.quad9.net:5053/dns-query' },
] as const;

const DOH_ALLOWLIST = new Set<string>(DOH_RESOLVERS.map((r) => r.url));

export async function dohQuery(name: string, type: string, resolverUrl?: string): Promise<{ resolver: string; ms: number; data: Record<string, unknown> | null; error?: string }> {
  const url = resolverUrl ?? DOH_RESOLVERS[0].url;
  if (!DOH_ALLOWLIST.has(url)) throw new Error('Resolver not in allowlist');
  const nameClean = name.trim().replace(/\.$/, '');
  if (!/^[a-z0-9_.-]+$/i.test(nameClean) || nameClean.length > 253) throw new Error('Invalid domain name');
  const full = `${url}?name=${encodeURIComponent(nameClean)}&type=${encodeURIComponent(type)}`;
  const t0 = performance.now();
  const res = await fetch(full, {
    headers: { accept: 'application/dns-json' },
    credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(10000),
  });
  const ms = Math.round(performance.now() - t0);
  if (!res.ok) throw new Error(`DNS resolver HTTP ${res.status}`);
  const data = await res.json() as Record<string, unknown> | null;
  if (!data || typeof data.Status !== 'number' || (data.Answer !== undefined && !Array.isArray(data.Answer))) {
    throw new Error('Invalid DNS resolver response');
  }
  // NXDOMAIN (3) is a valid negative result; SERVFAIL, REFUSED, etc. are not.
  if (data.Status !== 0 && data.Status !== 3) throw new Error(`DNS resolver error (RCODE ${data.Status})`);
  return { resolver: url, ms, data };
}

export async function dohMulti(name: string, type: string): Promise<{ resolver: string; answers: string[]; ms: number; error?: string }[]> {
  const results = await Promise.all(DOH_RESOLVERS.map(async (r) => {
    try {
      const q = await dohQuery(name, type, r.url);
      const answers = ((q.data?.Answer as { data?: string }[] | undefined) ?? []).map((a) => a.data ?? '');
      return { resolver: r.name, answers, ms: q.ms, error: q.error };
    } catch (e) {
      return { resolver: r.name, answers: [], ms: 0, error: (e as Error).message };
    }
  }));
  return results;
}

export async function dnsblCheck(ip: string, zone = 'zen.spamhaus.org'): Promise<{ listed: boolean; resolver: string; answers: string[] }> {
  const v = parseIPv4(ip);
  if (v === null) throw new Error('Invalid IPv4');
  const o = [24, 16, 8, 0].map((sh) => (v >>> sh) & 255);
  const q = await dohQuery(`${o[3]}.${o[2]}.${o[1]}.${o[0]}.${zone}`, 'A');
  const records = (q.data?.Answer as { type?: number; data?: string }[] | undefined) ?? [];
  const answers = records.filter((a) => a.type === 1).map((a) => a.data ?? '');
  // Public resolvers can return DNSBL policy/error codes instead of listing evidence.
  if (answers.some((a) => parseIPv4(a) === null || !a.startsWith('127.') || a.startsWith('127.255.255.'))) {
    throw new Error('DNSBL returned a policy/error or unexpected address; listing status unknown');
  }
  return { listed: answers.length > 0, resolver: 'dns.google', answers };
}

export function u32(n: number): number {
  return n >>> 0;
}

export function bin32(n: number): string {
  return u32(n).toString(2).padStart(32, '0').match(/.{1,8}/g)?.join(' ') ?? '';
}
