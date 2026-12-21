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
  const p = parseCidr(input);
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

export function rangeToCidrs(start: number, end: number): string[] {
  const out: string[] = [];
  let s = start >>> 0, e = end >>> 0;
  if (s > e) return out;
  while (s <= e) {
    let maxSize = 1;
    while (maxSize * 2 <= e - s + 1 && (s & (maxSize * 2 - 1)) === 0 && maxSize < 2 ** 32) maxSize *= 2;
    const prefix = 32 - Math.round(Math.log2(maxSize));
    const mask = prefixToMask(prefix);
    const blockStart = (s & mask) >>> 0;
    out.push(`${intToIPv4(blockStart)}/${prefix}`);
    // Keep the 2^32 sentinel as a Number; truncating to uint32 wraps to zero.
    s = blockStart + 2 ** (32 - prefix);
  }
  return out;
}

export function normalizeRanges(ranges: Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r[0] <= last[1] + 1) {
      if (r[1] > last[1]) last[1] = r[1];
    } else out.push([r[0], r[1]]);
  }
  return out;
}

export function rangesUnion(a: Range[], b: Range[]): Range[] {
  return normalizeRanges([...a, ...b]);
}

export function rangesIntersect(a: Range[], b: Range[]): Range[] {
  const out: Range[] = [];
  for (const [s1, e1] of a) for (const [s2, e2] of b) {
    const s = Math.max(s1, s2), e = Math.min(e1, e2);
    if (s <= e) out.push([s, e]);
  }
  return normalizeRanges(out);
}

export function rangesDiff(a: Range[], b: Range[]): Range[] {
  let cur = normalizeRanges(a);
  for (const [bs, be] of normalizeRanges(b)) {
    const next: Range[] = [];
    for (const [s, e] of cur) {
      if (be < s || bs > e) { next.push([s, e]); continue; }
      if (bs > s) next.push([s, bs - 1]);
      if (be < e) next.push([be + 1, e]);
    }
    cur = next;
  }
  return cur;
}

export function rangesGaps(a: Range[]): Range[] {
  const n = normalizeRanges(a);
  const out: Range[] = [];
  for (let i = 1; i < n.length; i++) out.push([n[i - 1][1] + 1, n[i][0] - 1]);
  return out.filter(([s, e]) => s <= e);
}

export function rangeContains(outer: Range, inner: Range): boolean {
  return outer[0] <= inner[0] && inner[1] <= outer[1];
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
    return [...groups.slice(0, bestStart), '', ...groups.slice(bestStart + bestLen)].join(':').replace(/^:|:$/g, (m) => m + ':');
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
    total: hostBits >= 64 ? '2^' + hostBits + ' (≈1.8×10^19+)' : (2n ** BigInt(hostBits)).toString(),
  };
}

export function ipv6SolicitedNode(addr: string): string | null {
  const v = parseIPv6(addr);
  if (v === null) return null;
  const low = v & 0xffffffffn;
  return ipv6ToCompressed((0xff02000000000000000000000000n << 32n) | 0x1n << 32n | 0xff000000n | low).replace(/^/, 'ff02::1:ff');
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

export function ipv6ToIPv4Mapped(addr: string): string | null {
  const v = parseIPv6(addr);
  if (v === null) return null;
  if ((v >> 32n) !== 0xffffn) return null;
  return intToIPv4(Number(v & 0xffffffffn));
}

export function ipv4ToNat64(ipv4: string, prefix = '64:ff9b::'): string | null {
  const v = parseIPv4(ipv4);
  if (v === null) return null;
  const p = parseIPv6(prefix);
  if (p === null) return null;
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

export function randomIPv4(): string {
  const b = new Uint8Array(4);
  crypto.getRandomValues(b);
  return Array.from(b).join('.');
}

export function randomIPv6(): string {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  let v = 0n;
  for (const x of b) v = (v << 8n) | BigInt(x);
  return ipv6ToCompressed(v);
}

export function enumerateRange(start: string, end: string, limit = 1000): string[] | null {
  const s = parseIPv4(start), e = parseIPv4(end);
  if (s === null || e === null || s > e) return null;
  const out: string[] = [];
  for (let i = s; i <= Math.min(e, s + limit - 1); i++) out.push(intToIPv4(i >>> 0));
  return out;
}

export function nthIp(start: string, n: number): string | null {
  const s = parseIPv4(start);
  if (s === null || n < 0) return null;
  return intToIPv4((s + n) >>> 0);
}

export function ipDistance(a: string, b: string): number | null {
  const x = parseIPv4(a), y = parseIPv4(b);
  if (x === null || y === null) return null;
  return Math.abs(y - x);
}

export function isValidIPv4(s: string): boolean { return parseIPv4(s) !== null; }
export function isValidIPv6(s: string): boolean { return parseIPv6(s) !== null; }

export function ipv4Regex(): string {
  return '^(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)(\\.(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)){3}$';
}

export function ipRepresentations(ip: string): { label: string; value: string }[] | null {
  const v = parseIPv4(ip);
  if (v === null) return null;
  return [
    { label: 'Dotted decimal', value: intToIPv4(v) },
    { label: 'Integer (uint32)', value: String(v) },
    { label: 'Hexadecimal', value: '0x' + v.toString(16).padStart(8, '0') },
    { label: 'Octal', value: '0' + v.toString(8).padStart(11, '0') },
    { label: 'Binary', value: v.toString(2).padStart(32, '0').replace(/(.{8})/g, '$1 ').trim() },
    { label: 'URL integer', value: `http://${v}/` },
  ];
}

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

export function buildDnsRecord(kind: string, params: Record<string, string>): string | null {
  const name = params.name?.trim() || '@';
  const ttl = params.ttl?.trim() || '3600';
  switch (kind) {
    case 'A': {
      const ip = parseIPv4(params.value ?? '');
      return ip === null ? null : `${name} ${ttl} IN A ${intToIPv4(ip)}`;
    }
    case 'AAAA': {
      const v = parseIPv6(params.value ?? '');
      return v === null ? null : `${name} ${ttl} IN AAAA ${ipv6ToCompressed(v)}`;
    }
    case 'CNAME': return `${name} ${ttl} IN CNAME ${params.value?.trim() || ''}`;
    case 'MX': return `${name} ${ttl} IN MX ${params.priority ?? '10'} ${params.value?.trim() || ''}`;
    case 'NS': return `${name} ${ttl} IN NS ${params.value?.trim() || ''}`;
    case 'TXT': return `${name} ${ttl} IN TXT "${escTxt(params.value ?? '')}"`;
    case 'SRV': return `${params.service ? '_' + params.service : '_s'}.${params.proto ? '_' + params.proto : '_tcp'}.${name} ${ttl} IN SRV ${params.priority ?? '0'} ${params.weight ?? '5'} ${params.port || '443'} ${params.target || ''}`;
    case 'CAA': return `${name} ${ttl} IN CAA ${params.flags ?? '0'} ${params.tag || 'issue'} "${params.value || ''}"`;
    case 'PTR': return `${name} ${ttl} IN PTR ${params.value?.trim() || ''}`;
    case 'NAPTR': return `${name} ${ttl} IN NAPTR ${params.order ?? '100'} ${params.pref ?? '10'} "${params.flags || 'U'}" "${params.service || ''}" "${params.regexp || ''}" ${params.replacement || ''}`;
    case 'SPF': return `${name} ${ttl} IN TXT "v=spf1 ${params.value || 'a mx -all'}"`;
    case 'RP': return `${name} ${ttl} IN RP ${params.mailbox || ''} ${params.txt || ''}`;
    case 'SSHFP': return `${name} ${ttl} IN SSHFP ${params.alg ?? '1'} ${params.fptype ?? '1'} ${(params.fingerprint || '').replace(/:/g, '').toUpperCase()}`;
    case 'TLSA': return `${name} ${ttl} IN TLSA ${params.usage ?? '3'} ${params.selector ?? '1'} ${params.mtype ?? '1'} ${(params.cert || '').replace(/\s/g, '').toUpperCase()}`;
    case 'LOC': return `${name} ${ttl} IN LOC ${params.loc || ''}`;
    case 'SVCB': case 'HTTPS': return `${name} ${ttl} IN ${kind} ${params.priority ?? '1'} ${params.target || '.'} ${params.params || ''}`.trim();
    case 'DS': return `${name} ${ttl} IN DS ${params.keytag || ''} ${params.alg ?? '8'} ${params.digestType ?? '2'} ${(params.digest || '').toUpperCase()}`;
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

export function punycode(domain: string): string | null {
  try {
    return new URL(`http://${domain}`).hostname;
  } catch {
    return null;
  }
}

export function reverseZoneIPv4(ip: string): string | null {
  const v = parseIPv4(ip);
  if (v === null) return null;
  const o = [24, 16, 8, 0].map((sh) => (v >>> sh) & 255);
  return `${o[3]}.${o[2]}.${o[1]}.${o[0]}.in-addr.arpa`;
}

export function reverseZoneIPv6(ip: string): string | null {
  const v = parseIPv6(ip);
  if (v === null) return null;
  const hex = ipv6ToExpanded(v).replace(/:/g, '');
  return [...hex].reverse().join('.') + '.ip6.arpa';
}

export function dnskeyTag(dnskeyRdata: string): number {
  // simplified: sum bytes with rotation per RFC 4034
  const clean = dnskeyRdata.replace(/\s/g, '');
  let bytes: number[] = [];
  const parts = clean.split(' ');
  // flags(2) protocol(1) alg(1) key(base64)
  const flags = parseInt(parts[0] ?? '0', 10) & 0xffff;
  bytes = [flags >> 8, flags & 0xff, parseInt(parts[1] ?? '3', 10), parseInt(parts[2] ?? '8', 10)];
  const keyB64 = (parts[3] ?? '').replace(/-/g, '+').replace(/_/g, '/');
  try {
    const bin = atob(keyB64);
    for (let i = 0; i < bin.length; i++) bytes.push(bin.charCodeAt(i));
  } catch { /* ignore */ }
  let acc = 0;
  bytes.forEach((b, i) => { acc += i & 1 ? b : b << 8; });
  acc += (acc >> 16) & 0xffff;
  return acc & 0xffff;
}

export async function nsec3Hash(name: string, salt: string, iterations: number): Promise<string | null> {
  try {
    let data = new TextEncoder().encode(name.toLowerCase().replace(/\.$/, '') + '.');
    const saltBytes = salt && salt !== '-' ? hexToBytes(salt) : new Uint8Array(0);
    for (let i = 0; i <= iterations; i++) {
      const buf = new Uint8Array(data.length + saltBytes.length);
      buf.set(data, 0);
      buf.set(saltBytes, data.length);
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', buf));
      data = hash;
    }
    return bytesToB32(data);
  } catch { return null; }
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function bytesToB32(bytes: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0, value = 0, out = '';
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += alphabet[(value << (5 - bits)) & 31];
  return out;
}

export async function dsDigest(dnskeyRdata: string, digestType: 2 | 4): Promise<string | null> {
  try {
    const name = 'example.'; // digest input = owner name + rdata; simplified uses rdata only for demo of key tag
    const enc = new TextEncoder().encode(name + dnskeyRdata.replace(/\s/g, ''));
    const algo = digestType === 2 ? 'SHA-256' : 'SHA-384';
    const hash = new Uint8Array(await crypto.subtle.digest(algo, enc));
    return Array.from(hash).map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  } catch { return null; }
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

export function dhcpOptionHex(option: number, valueHex: string): string | null {
  const v = valueHex.replace(/[^0-9a-f]/gi, '');
  if (!v || v.length % 2) return null;
  const len = v.length / 2;
  return `${option.toString(16).padStart(2, '0')}${len.toString(16).padStart(2, '0')}${v}`.toUpperCase();
}

export function encodeIPv4List(ips: string): string | null {
  const parts = ips.split(/[,\s]+/).filter(Boolean);
  const bytes: string[] = [];
  for (const p of parts) {
    const v = parseIPv4(p);
    if (v === null) return null;
    bytes.push(...[24, 16, 8, 0].map((sh) => ((v >>> sh) & 255).toString(16).padStart(2, '0')));
  }
  return bytes.join('').toUpperCase();
}

export function dhcpLeaseInfo(leaseSeconds: number, renewalPct = 0.5, rebindingPct = 0.875): { t1: string; t2: string; lease: string } {
  return {
    t1: ttlHuman(Math.floor(leaseSeconds * renewalPct)),
    t2: ttlHuman(Math.floor(leaseSeconds * rebindingPct)),
    lease: ttlHuman(leaseSeconds),
  };
}

export function duidLLT(): string {
  const t = Math.floor(Date.now() / 1000);
  const hw = new Uint8Array(6);
  crypto.getRandomValues(hw);
  const b = [0, 1, ...[t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, t & 255], ...hw];
  return b.map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function duidLL(): string {
  const hw = new Uint8Array(6);
  crypto.getRandomValues(hw);
  const b = [0, 3, 1, ...hw];
  return b.map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function iaidFromMac(mac: string): string | null {
  const m = macFormats(mac);
  if (!m) return null;
  const bare = m.find((x) => x.label === 'Bare')!.value;
  return parseInt(bare.slice(-8), 16).toString(16).padStart(8, '0').toUpperCase();
}

export function keaSnippet(subnet: string, pool: string): string {
  return JSON.stringify({
    'Dhcp4': {
      'subnet4': [{ subnet, pools: [{ pool }] }],
    },
  }, null, 2);
}

export function iscSnippet(subnet: string, range: string): string {
  const [net, prefix] = subnet.split('/');
  const mask = prefix ? intToIPv4(prefixToMask(parseInt(prefix, 10))) : '255.255.255.0';
  return `subnet ${net} netmask ${mask} {\n  range ${range};\n}`;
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
