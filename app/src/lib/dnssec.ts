// DNSSEC conforme RFC 4034 / 5155 / 7344 / 8078.
import { base64ToBytes, bytesToHex, concatBytes, digest, dnsWireName, hexToBytes, uintBytes, type Bytes } from './bytes';

export interface Dnskey { flags: number; protocol: number; algorithm: number; key: string; rdata: Bytes }

export const DNSSEC_ALGORITHMS: Record<number, string> = {
  1: 'RSAMD5 (deprecated)', 3: 'DSA (deprecated)', 5: 'RSASHA1 (deprecated)', 7: 'RSASHA1-NSEC3 (deprecated)', 8: 'RSASHA256',
  10: 'RSASHA512', 13: 'ECDSAP256SHA256', 14: 'ECDSAP384SHA384', 15: 'ED25519', 16: 'ED448',
};

/** Accepte le RDATA seul ou l'enregistrement complet (« nom TTL IN DNSKEY 257 3 13 … »). */
export function parseDnskey(input: string): Dnskey {
  const text = input.replace(/;.*$/gm, ' ').replace(/[()]/g, ' ').replace(/^.*\bC?DNSKEY\b/is, '').trim();
  const m = text.match(/^(\d+)\s+(\d+)\s+(\d+)\s+([\s\S]+)$/);
  if (!m) throw new Error('Expected DNSKEY rdata: flags protocol algorithm key');
  const [flags, protocol, algorithm] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (flags > 65535 || protocol > 255 || algorithm > 255) throw new Error('DNSKEY field out of range');
  const key = m[4].replace(/\s/g, '');
  return { flags, protocol, algorithm, key, rdata: concatBytes(uintBytes(flags, 2), [protocol, algorithm], base64ToBytes(key)) };
}

export function keyTag(k: Dnskey): number {
  if (k.algorithm === 1) return (k.rdata[k.rdata.length - 3] << 8) | k.rdata[k.rdata.length - 2];
  let acc = 0;
  k.rdata.forEach((b, i) => { acc += i & 1 ? b : b << 8; });
  return (acc + ((acc >> 16) & 0xffff)) & 0xffff;
}

export const DS_DIGESTS = { 1: 'SHA-1', 2: 'SHA-256', 4: 'SHA-384' } as const;
export type DsDigestType = keyof typeof DS_DIGESTS;

export async function dsRdata(owner: string, k: Dnskey, type: DsDigestType): Promise<string> {
  const hash = await digest(DS_DIGESTS[type], concatBytes(dnsWireName(owner, true), k.rdata));
  return `${keyTag(k)} ${k.algorithm} ${type} ${bytesToHex(hash).toUpperCase()}`;
}

const B32HEX = '0123456789ABCDEFGHIJKLMNOPQRSTUV';
export async function nsec3Hash(name: string, salt: string, iterations: number): Promise<string> {
  if (!Number.isInteger(iterations) || iterations < 0 || iterations > 2500) throw new Error('Iterations must be 0-2500');
  const s = salt.trim() === '-' || !salt.trim() ? new Uint8Array() : hexToBytes(salt);
  let h: Bytes = dnsWireName(name, true);
  for (let i = 0; i <= iterations; i++) h = await digest('SHA-1', concatBytes(h, s));
  let bits = 0, value = 0, out = '';
  for (const b of h) {
    value = ((value << 8) | b) & 0xffff;
    bits += 8;
    while (bits >= 5) { out += B32HEX[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  return out;
}

export interface RrsigPlan { inception: Date; expiration: Date; resign: Date }
/** Fenêtres de signature successives : la suivante démarre avant l'expiration de la précédente. */
export function planRrsig(now: Date, validityDays: number, overlapHours: number, skewHours: number, windows = 3): RrsigPlan[] {
  const h = 3600_000, validity = validityDays * 24 * h;
  if (!(validityDays > 0) || overlapHours < 0 || skewHours < 0 || overlapHours * h >= validity) throw new Error('Overlap must be shorter than the validity period');
  return Array.from({ length: windows }, (_, i) => {
    const sign = now.getTime() + i * (validity - overlapHours * h);
    return { inception: new Date(sign - skewHours * h), expiration: new Date(sign + validity), resign: new Date(sign + validity - overlapHours * h) };
  });
}
/** Format de date RRSIG AAAAMMJJHHmmSS (UTC). */
export const rrsigDate = (d: Date): string => d.toISOString().replace(/[-:T]/g, '').slice(0, 14);
