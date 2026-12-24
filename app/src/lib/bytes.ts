// Conversions octets ↔ texte partagées par les outils DNSSEC, DHCP et certificats.
export type Bytes = Uint8Array<ArrayBuffer>;

export function hexToBytes(hex: string): Bytes {
  const h = hex.replace(/^0x/i, '').replace(/[\s:.-]/g, '');
  if (h.length % 2 || /[^0-9a-f]/i.test(h)) throw new Error('Invalid hexadecimal value');
  return Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16));
}
export const bytesToHex = (b: ArrayLike<number>, sep = ''): string =>
  Array.from(b, (x) => x.toString(16).padStart(2, '0')).join(sep);

export function base64ToBytes(s: string): Bytes {
  const clean = s.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!clean || /[^A-Za-z0-9+/=]/.test(clean)) throw new Error('Invalid Base64 value');
  let bin: string;
  try { bin = atob(clean); } catch { throw new Error('Invalid Base64 value'); }
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
export function bytesToBase64(b: Uint8Array): string {
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s);
}
export function concatBytes(...parts: ArrayLike<number>[]): Bytes {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
export const uintBytes = (n: number, size: number): number[] =>
  Array.from({ length: size }, (_, i) => Math.floor(n / 256 ** (size - 1 - i)) % 256);

export async function digest(algo: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512', data: Bytes): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.digest(algo, data));
}

/** Nom DNS au format fil (RFC 1035), sans compression. */
export function dnsWireName(name: string, lower = false): Bytes {
  const clean = (lower ? name.toLowerCase() : name).trim().replace(/\.$/, '');
  if (!clean) return new Uint8Array([0]);
  const labels = clean.split('.').map((l) => new TextEncoder().encode(l));
  if (labels.some((l) => l.length === 0 || l.length > 63)) throw new Error(`Invalid DNS name: ${name}`);
  const out = concatBytes(...labels.flatMap((l) => [[l.length], l]), [0]);
  if (out.length > 255) throw new Error(`Invalid DNS name: ${name}`);
  return out;
}
