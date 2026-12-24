// Options DHCPv4 (RFC 2132, 3046, 3397, 3442, 4578, 5859) et DHCPv6 (RFC 8415, 3646, 4704).
import { bytesToHex, concatBytes, dnsWireName, hexToBytes, uintBytes, type Bytes } from './bytes';
import { parseIPv4, parseIPv6 } from './network';
import { formatIp, parseNet } from './ipset';
import { DHCP_OPTION_NAMES } from './dhcpFingerprints';

const utf8 = (s: string): Bytes => new TextEncoder().encode(s) as Bytes;
const lines = (s: string): string[] => s.split('\n').map((x) => x.trim()).filter(Boolean);
const list = (s: string): string[] => s.split(/[,\s]+/).filter(Boolean);

function ip4(s: string): number[] {
  const n = parseIPv4(s);
  if (n === null) throw new Error(`Invalid IPv4: ${s}`);
  return uintBytes(n, 4);
}
export function ip6(s: string): number[] {
  const n = parseIPv6(s);
  if (n === null) throw new Error(`Invalid IPv6: ${s}`);
  return Array.from(hexToBytes(n.toString(16).padStart(32, '0')));
}
export function parseMac(s: string): number[] {
  const b = Array.from(hexToBytes(s));
  if (!b.length || b.length > 20) throw new Error('Invalid MAC address');
  return b;
}
function uint(s: string, size: number): number[] {
  const n = Number(s);
  if (!s.trim() || !Number.isInteger(n) || n < 0 || n >= 256 ** size) throw new Error(`Expected an integer between 0 and ${256 ** size - 1}`);
  return uintBytes(n, size);
}
function subOption(line: string): number[] {
  const m = line.match(/^(\d{1,3})\s*[=:]\s*(.+)$/);
  if (!m || Number(m[1]) > 255) throw new Error(`Expected "code=value": ${line}`);
  const raw = m[2].trim();
  const data = /^0x/i.test(raw) ? hexToBytes(raw) : parseIPv4(raw) !== null ? ip4(raw) : utf8(raw);
  if (data.length > 255) throw new Error('Sub-option longer than 255 bytes');
  return [Number(m[1]), data.length, ...data];
}

/** Route « réseau/préfixe passerelle » → descripteur RFC 3442. */
function classlessRoute(line: string): number[] {
  const [dest, gw] = line.split(/\s*(?:->|via|,|\s)\s*/).filter(Boolean);
  const net = parseNet(dest === 'default' ? '0.0.0.0/0' : dest ?? '');
  if (!net || net.v !== 4 || !gw) throw new Error(`Expected "network/prefix gateway": ${line}`);
  return [net.prefix, ...uintBytes(Number(net.start), 4).slice(0, Math.ceil(net.prefix / 8)), ...ip4(gw)];
}

export const OPTION_KINDS = ['ip-list', 'string', 'uint8', 'uint16', 'uint32', 'hex', 'domain-search', 'classless-routes', 'sub-options', 'client-id-mac', 'client-id-text'] as const;
export type OptionKind = (typeof OPTION_KINDS)[number];

export function encodeOptionValue(kind: OptionKind, value: string): Bytes {
  switch (kind) {
    case 'ip-list': return concatBytes(...list(value).map(ip4));
    case 'string': return utf8(value);
    case 'uint8': return concatBytes(uint(value, 1));
    case 'uint16': return concatBytes(uint(value, 2));
    case 'uint32': return concatBytes(uint(value, 4));
    case 'hex': return hexToBytes(value);
    case 'domain-search': return concatBytes(...list(value).map((d) => dnsWireName(d)));
    case 'classless-routes': return concatBytes(...lines(value).map(classlessRoute));
    case 'sub-options': return concatBytes(...lines(value).map(subOption));
    case 'client-id-mac': return concatBytes([1], parseMac(value));
    case 'client-id-text': return concatBytes([0], utf8(value));
  }
}

/** TLV complet ; au-delà de 255 octets, l'option est répétée (RFC 3396). */
export function optionTlv(code: number, value: Bytes): Bytes {
  if (!Number.isInteger(code) || code < 1 || code > 254) throw new Error('Option code must be 1-254');
  if (!value.length) throw new Error('Empty value');
  const parts: number[][] = [];
  for (let i = 0; i < value.length; i += 255) { const c = value.slice(i, i + 255); parts.push([code, c.length, ...c]); }
  return concatBytes(...parts);
}

// ---- Décodage ----
const IP_LIST = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 21, 33, 41, 42, 44, 45, 48, 49, 65, 68, 69, 70, 71, 72, 73, 74, 75, 76, 150]);
const IP_ONE = new Set([1, 16, 28, 32, 50, 54]);
const TEXT = new Set([12, 14, 15, 17, 18, 40, 47, 56, 60, 62, 64, 66, 67, 86, 87, 114, 209, 210, 252]);
const SECONDS = new Set([2, 24, 35, 38, 51, 58, 59, 211]);
const U16 = new Set([13, 22, 26, 57, 93]);
const MESSAGE_TYPES = ['', 'DISCOVER', 'OFFER', 'REQUEST', 'DECLINE', 'ACK', 'NAK', 'RELEASE', 'INFORM'];
export const PXE_ARCH: Record<number, string> = { 0: 'BIOS x86', 6: 'UEFI x86', 7: 'UEFI x64', 9: 'UEFI x64 (EBC)', 10: 'UEFI ARM32', 11: 'UEFI ARM64', 15: 'UEFI x86 HTTP', 16: 'UEFI x64 HTTP', 19: 'UEFI ARM64 HTTP' };

const u32 = (b: ArrayLike<number>, o = 0): number => b[o] * 2 ** 24 + b[o + 1] * 2 ** 16 + b[o + 2] * 256 + b[o + 3];
const text = (b: Uint8Array): string => (Array.from(b).every((x) => x >= 32 && x < 127) ? new TextDecoder().decode(b) : `0x${bytesToHex(b)}`);
const ips = (b: Uint8Array): string => {
  if (!b.length || b.length % 4) throw new Error('length is not a multiple of 4');
  return Array.from({ length: b.length / 4 }, (_, i) => formatIp(4, BigInt(u32(b, i * 4)))).join(', ');
};

export function decodeDomains(b: Uint8Array): string[] {
  const read = (start: number): { name: string; next: number } => {
    const labels: string[] = [];
    let o = start, next = -1;
    for (let hops = 0; hops < 128; hops++) {
      const len = b[o];
      if (len === undefined) throw new Error('truncated domain name');
      if (len === 0) return { name: labels.join('.'), next: next < 0 ? o + 1 : next };
      if (len >= 0xc0) {
        if (b[o + 1] === undefined) throw new Error('truncated domain name');
        if (next < 0) next = o + 2;
        o = ((len & 0x3f) << 8) | b[o + 1];
        continue;
      }
      if (o + 1 + len > b.length) throw new Error('truncated domain name');
      labels.push(new TextDecoder().decode(b.slice(o + 1, o + 1 + len)));
      o += len + 1;
    }
    throw new Error('compression loop');
  };
  const out: string[] = [];
  for (let o = 0; o < b.length;) { const r = read(o); out.push(r.name); o = r.next; }
  return out;
}

function decodeRoutes(b: Uint8Array): string {
  const out: string[] = [];
  for (let o = 0; o < b.length;) {
    const prefix = b[o], n = Math.ceil(prefix / 8);
    if (prefix > 32 || o + 1 + n + 4 > b.length) throw new Error('truncated route');
    const net = [...b.slice(o + 1, o + 1 + n), 0, 0, 0, 0].slice(0, 4).join('.');
    out.push(`${net}/${prefix} via ${Array.from(b.slice(o + 1 + n, o + 5 + n)).join('.')}`);
    o += 5 + n;
  }
  return out.join('\n');
}

function decodeSubOptions(b: Uint8Array, names: Record<number, string> = {}): string {
  const out: string[] = [];
  for (let o = 0; o < b.length;) {
    const len = b[o + 1];
    if (len === undefined || o + 2 + len > b.length) return `0x${bytesToHex(b)}`;
    out.push(`${b[o]}${names[b[o]] ? ` (${names[b[o]]})` : ''} = ${text(b.slice(o + 2, o + 2 + len))}`);
    o += 2 + len;
  }
  return out.join('\n');
}

export function decodeOptionValue(code: number, b: Uint8Array): string {
  if (IP_LIST.has(code)) return ips(b);
  if (IP_ONE.has(code)) return ips(b.slice(0, 4));
  if (TEXT.has(code)) return text(b);
  if (SECONDS.has(code) && b.length === 4) { const n = u32(b); return n === 0xffffffff ? 'infinite' : `${n} s`; }
  if (U16.has(code) && b.length >= 2) { const n = b[0] * 256 + b[1]; return code === 93 ? `${n} (${PXE_ARCH[n] ?? 'unknown'})` : String(n); }
  if (code === 53) return MESSAGE_TYPES[b[0]] || String(b[0]);
  if (code === 55) return Array.from(b, (x) => `${x}${DHCP_OPTION_NAMES[x] ? ` ${DHCP_OPTION_NAMES[x]}` : ''}`).join(', ');
  if (code === 61) return b[0] === 0 ? text(b.slice(1)) : b[0] === 1 && b.length === 7 ? `MAC ${bytesToHex(b.slice(1), ':')}` : `type ${b[0]}, 0x${bytesToHex(b.slice(1))}`;
  if (code === 119) return decodeDomains(b).join(', ');
  if (code === 121 || code === 249) return decodeRoutes(b);
  if (code === 43) return decodeSubOptions(b);
  if (code === 82) return decodeSubOptions(b, { 1: 'Circuit ID', 2: 'Remote ID', 5: 'Link selection', 6: 'Subscriber ID', 9: 'Vendor' });
  if (b.length === 1) return String(b[0]);
  return text(b);
}

export interface DecodedOption { code: number; name: string; length: number; value: string }
/** Suite de TLV telle que capturée dans une trame (0 = bourrage, 255 = fin ; options longues réassemblées). */
export function decodeOptions(hex: string): DecodedOption[] {
  let b = hexToBytes(hex);
  if (b.length > 4 && u32(b) === 0x63825363) b = b.slice(4);
  const found = new Map<number, Bytes>();
  for (let o = 0; o < b.length;) {
    if (b[o] === 0) { o++; continue; }
    if (b[o] === 255) break;
    const len = b[o + 1];
    if (len === undefined || o + 2 + len > b.length) throw new Error(`Option ${b[o]} is truncated at byte ${o}`);
    found.set(b[o], concatBytes(found.get(b[o]) ?? [], b.slice(o + 2, o + 2 + len)));
    o += 2 + len;
  }
  return [...found].map(([code, data]) => {
    let value: string;
    try { value = decodeOptionValue(code, data); } catch (e) { value = `0x${bytesToHex(data)} (${(e as Error).message})`; }
    return { code, name: DHCP_OPTION_NAMES[code] ?? 'Unknown', length: data.length, value };
  });
}

// ---- Option 43 par constructeur ----
export const WLC_VENDORS = {
  'cisco-catalyst': { name: 'Cisco (CAPWAP)', cls: 'Cisco AP', encode: (a: string[]) => [241, a.length * 4, ...a.flatMap(ip4)] },
  'cisco-meraki': { name: 'Cisco Meraki', cls: '', encode: (a: string[]) => [...utf8(a.join(','))] },
  'ruckus-smartzone': { name: 'Ruckus SmartZone', cls: 'Ruckus CPE', encode: (a: string[]) => { const t = utf8(a.join(',')); return [6, t.length, ...t]; } },
  'ruckus-zonedirector': { name: 'Ruckus ZoneDirector', cls: 'Ruckus CPE', encode: (a: string[]) => { const t = utf8(a.join(',')); return [3, t.length, ...t]; } },
  aruba: { name: 'Aruba', cls: 'ArubaAP', encode: (a: string[]) => [...utf8(a[0])] },
  unifi: { name: 'Ubiquiti UniFi', cls: 'ubnt', encode: (a: string[]) => [1, 4, ...ip4(a[0])] },
  extreme: { name: 'Extreme Networks', cls: 'HiPath AP', encode: (a: string[]) => [...utf8(a[0])] },
} as const;
export type WlcVendor = keyof typeof WLC_VENDORS;

export function option43(vendor: WlcVendor, controllers: string): { value: Bytes; vendorClass: string; snippets: string } {
  const addrs = list(controllers);
  if (!addrs.length) throw new Error('Enter at least one controller address');
  addrs.forEach(ip4);
  const v = WLC_VENDORS[vendor];
  const value = concatBytes(v.encode(addrs));
  if (value.length > 255) throw new Error('Option 43 longer than 255 bytes');
  const hex = bytesToHex(value), colon = bytesToHex(value, ':');
  const isc = v.cls
    ? `class "${vendor}" {\n  match if substring(option vendor-class-identifier, 0, ${v.cls.length}) = "${v.cls}";\n  option vendor-class-identifier "${v.cls}";\n  option vendor-encapsulated-options ${colon};\n}`
    : `option vendor-encapsulated-options ${colon};`;
  const kea = JSON.stringify({ 'client-classes': [{ name: vendor, ...(v.cls ? { test: `substring(option[60].hex,0,${v.cls.length}) == '${v.cls}'` } : {}), 'option-data': [{ code: 43, 'csv-format': false, data: hex }] }] }, null, 2);
  const dnsmasq = v.cls ? `dhcp-vendorclass=set:ap,${v.cls}\ndhcp-option=tag:ap,43,${colon}` : `dhcp-option=43,${colon}`;
  return {
    value, vendorClass: v.cls,
    snippets: [
      `--- ISC dhcpd ---\n${isc}`, `--- Kea DHCPv4 ---\n${kea}`, `--- dnsmasq ---\n${dnsmasq}`,
      `--- MikroTik RouterOS ---\n/ip dhcp-server option add code=43 name=${vendor} value=0x${hex}`,
      `--- Cisco IOS ---\nip dhcp pool <POOL>\n option 43 hex ${hex}`,
      `--- Windows Server (PowerShell) ---\nSet-DhcpServerv4OptionValue -ScopeId <SCOPE> -OptionId 43 -Value ${Array.from(value, (x) => `0x${x.toString(16).padStart(2, '0')}`).join(',')}`,
    ].join('\n\n'),
  };
}

// ---- PXE ----
export interface PxeFiles { bios: string; x64: string; x86: string; arm64: string }
export function pxeProfile(server: string, files: PxeFiles): string {
  if (!/^[a-z0-9.-]+$/i.test(server)) throw new Error('Invalid TFTP server');
  const arch = ([[0, 'bios', files.bios], [7, 'uefi-x64', files.x64], [9, 'uefi-x64-ebc', files.x64], [6, 'uefi-x86', files.x86], [11, 'uefi-arm64', files.arm64]] as [number, string, string][]).filter((a) => a[2].trim());
  if (!arch.length) throw new Error('Enter at least one boot file');
  const q = (s: string) => s.trim().replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const hex4 = (n: number) => n.toString(16).padStart(4, '0');
  const isc = `option arch code 93 = unsigned integer 16;\nclass "pxeclients" {\n  match if substring(option vendor-class-identifier, 0, 9) = "PXEClient";\n  next-server ${server};\n${arch.map(([n, , f], i) => `  ${i ? 'else ' : ''}if option arch = 00:${n.toString(16).padStart(2, '0')} { filename "${q(f)}"; }`).join('\n')}\n}`;
  // « next-server » de Kea n'accepte qu'une adresse ; un nom passe par server-hostname + option 66.
  const isIp = parseIPv4(server) !== null;
  const kea = JSON.stringify({ 'client-classes': arch.map(([n, name, f]) => ({ name, test: `option[93].hex == 0x${hex4(n)}`, ...(isIp ? { 'next-server': server } : { 'server-hostname': server, 'option-data': [{ name: 'tftp-server-name', data: server }] }), 'boot-file-name': f.trim() })) }, null, 2);
  const dnsmasq = arch.map(([n, name, f]) => `dhcp-match=set:${name},option:client-arch,${n}\ndhcp-boot=tag:${name},${f.trim()},${isIp ? `,${server}` : server}`).join('\n');
  const win = arch.map(([n, name, f]) => `Add-DhcpServerv4Class -Name "PXE ${name}" -Type Vendor -Data "PXEClient:Arch:${String(n).padStart(5, '0')}"\nAdd-DhcpServerv4Policy -Name "PXE ${name}" -ScopeId <SCOPE> -Condition OR -VendorClass EQ,"PXE ${name}*"\nSet-DhcpServerv4OptionValue -ScopeId <SCOPE> -PolicyName "PXE ${name}" -OptionId 66 -Value "${server}"\nSet-DhcpServerv4OptionValue -ScopeId <SCOPE> -PolicyName "PXE ${name}" -OptionId 67 -Value "${f.trim()}"`).join('\n');
  return `--- ISC dhcpd ---\n${isc}\n\n--- Kea DHCPv4 ---\n${kea}\n\n--- dnsmasq ---\n${dnsmasq}\n\n--- Windows Server (PowerShell) ---\n${win}`;
}

// ---- Extraits serveur ----
export interface ScopeConfig { subnet: string; pool: string; router: string; dns: string; domain: string; lease: number }
export function scopeSnippets(c: ScopeConfig): string {
  const net = parseNet(c.subnet);
  if (!net || net.v !== 4) throw new Error('Invalid IPv4 subnet');
  const m = c.pool.trim().match(/^(\S+?)\s*[-\s]\s*(\S+)$/);
  const [a, b] = m ? [parseIPv4(m[1]), parseIPv4(m[2])] : [null, null];
  if (a === null || b === null || a > b) throw new Error('Pool must be "first IP - last IP"');
  if (BigInt(a) < net.start || BigInt(b) > net.end) throw new Error('Pool is outside the subnet');
  if (!(c.lease > 0)) throw new Error('Enter a positive duration');
  const [first, last] = [m![1], m![2]];
  const routers = list(c.router), dns = list(c.dns);
  [...routers, ...dns].forEach(ip4);
  const netIp = formatIp(4, net.start);
  const mask = formatIp(4, 0xffffffffn ^ (net.end - net.start));
  const cidr = `${netIp}/${net.prefix}`;
  const data = [routers.length && { name: 'routers', data: routers.join(', ') }, dns.length && { name: 'domain-name-servers', data: dns.join(', ') }, c.domain && { name: 'domain-name', data: c.domain }].filter(Boolean);
  const kea = JSON.stringify({ Dhcp4: { 'valid-lifetime': c.lease, 'renew-timer': Math.floor(c.lease / 2), 'rebind-timer': Math.floor(c.lease * 0.875), subnet4: [{ id: 1, subnet: cidr, pools: [{ pool: `${first} - ${last}` }], 'option-data': data }] } }, null, 2);
  const isc = [`subnet ${netIp} netmask ${mask} {`, `  range ${first} ${last};`, routers.length && `  option routers ${routers.join(', ')};`, dns.length && `  option domain-name-servers ${dns.join(', ')};`, c.domain && `  option domain-name "${c.domain}";`, `  default-lease-time ${c.lease};`, `  max-lease-time ${c.lease * 2};`, '}'].filter(Boolean).join('\n');
  const dnsmasq = [`dhcp-range=${first},${last},${mask},${c.lease}`, routers.length && `dhcp-option=3,${routers.join(',')}`, dns.length && `dhcp-option=6,${dns.join(',')}`, c.domain && `dhcp-option=15,${c.domain}`].filter(Boolean).join('\n');
  const ps = [`Add-DhcpServerv4Scope -Name "${cidr}" -StartRange ${first} -EndRange ${last} -SubnetMask ${mask} -LeaseDuration ([TimeSpan]::FromSeconds(${c.lease}))`,
    (routers.length || dns.length || c.domain) && `Set-DhcpServerv4OptionValue -ScopeId ${netIp}${routers.length ? ` -Router ${routers.join(',')}` : ''}${dns.length ? ` -DnsServer ${dns.join(',')}` : ''}${c.domain ? ` -DnsDomain "${c.domain}"` : ''}`].filter(Boolean).join('\n');
  return `--- Kea DHCPv4 ---\n${kea}\n\n--- ISC dhcpd ---\n${isc}\n\n--- dnsmasq ---\n${dnsmasq}\n\n--- Windows Server (PowerShell) ---\n${ps}`;
}

// ---- DHCPv6 ----
const tlv6 = (code: number, data: ArrayLike<number>): Bytes => concatBytes(uintBytes(code, 2), uintBytes(data.length, 2), data);
export const DHCP6_KINDS = ['23 dns-servers', '24 domain-search', '25 prefix-delegation', '39 client-fqdn'] as const;

export function dhcpv6Option(kind: string, value: string, o: { iaid: string; preferred: string; valid: string }): Bytes {
  switch (parseInt(kind, 10)) {
    case 23: return tlv6(23, concatBytes(...list(value).map(ip6)));
    case 24: return tlv6(24, concatBytes(...list(value).map((d) => dnsWireName(d))));
    case 25: {
      const preferred = Number(o.preferred), valid = Number(o.valid);
      if (preferred > valid) throw new Error('Preferred lifetime must not exceed valid lifetime');
      const prefixes = list(value).map((p) => {
        const n = parseNet(p);
        if (!n || n.v !== 6) throw new Error(`Invalid IPv6 prefix: ${p}`);
        return tlv6(26, [...uint(o.preferred, 4), ...uint(o.valid, 4), n.prefix, ...ip6(formatIp(6, n.start))]);
      });
      if (!prefixes.length) throw new Error('Enter at least one prefix');
      return tlv6(25, concatBytes(uint(o.iaid, 4), uintBytes(Math.floor(preferred / 2), 4), uintBytes(Math.floor(preferred * 0.8), 4), ...prefixes));
    }
    // S=1 : le serveur met à jour l'enregistrement AAAA (RFC 4704 §4.1).
    case 39: return tlv6(39, concatBytes([1], dnsWireName(value)));
    default: throw new Error('Unknown DHCPv6 option');
  }
}

export const DUID_TYPES = ['DUID-LLT', 'DUID-EN', 'DUID-LL', 'DUID-UUID'] as const;
/** DUID (RFC 8415 §11). LLT : secondes depuis le 1er janvier 2000 UTC. */
export function buildDuid(type: string, value: string, now: Date, enterprise = '0'): Bytes {
  switch (type) {
    case 'DUID-LLT': return concatBytes([0, 1, 0, 1], uintBytes(Math.floor(now.getTime() / 1000) - 946684800, 4), parseMac(value));
    case 'DUID-EN': return concatBytes([0, 2], uint(enterprise, 4), hexToBytes(value));
    case 'DUID-LL': return concatBytes([0, 3, 0, 1], parseMac(value));
    case 'DUID-UUID': { const u = hexToBytes(value); if (u.length !== 16) throw new Error('Invalid UUID'); return concatBytes([0, 4], u); }
    default: throw new Error('Unknown DUID type');
  }
}
