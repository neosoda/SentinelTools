// Générateurs de secrets — fusion de GenSentinel (MIT, (c) 2026 GenSentinel) et des moteurs SentinelTools.
// Aléa Web Crypto sans biais de modulo ; aucune valeur n'est stockée ni transmise.
import { secureRandomIndices } from './secureRandom';
import { WORDLIST } from './wordlist';
import { bytesToBase64, bytesToHex } from './bytes';

export const LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const UPPER = LOWER.toUpperCase();
export const DIGITS = '0123456789';
export const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
export const ALNUM = LOWER + UPPER + DIGITS;
export const DJANGO = `${ALNUM}!@#$%^&*(-_=+)`;
export const WIFI_SYMBOLS = '_-.*!@#$%^&+=';
export const WIFI_READABLE = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

export const clampInt = (s: string | number, min: number, max: number, def: number): number => {
  const n = Math.trunc(Number(s));
  return s === '' || !Number.isFinite(n) ? def : Math.min(max, Math.max(min, n));
};
export const randomInt = (max: number): number => secureRandomIndices(1, max)[0];
const pick = (set: string): string => set[randomInt(set.length)];

export function randomString(length: number, set: string): string {
  return secureRandomIndices(length, set.length).map((i) => set[i]).join('');
}
export function randomBytes(n: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(n));
}
export const randomHex = (n: number): string => bytesToHex(randomBytes(n));
export const randomBase64 = (n: number): string => bytesToBase64(randomBytes(n));

/** Mot de passe contenant au moins un caractère de chaque classe choisie. */
export function password(length: number, pools: string[]): string {
  const sets = pools.filter(Boolean);
  if (!sets.length) sets.push(LOWER);
  const chars = [...sets.slice(0, length).map(pick), ...randomString(Math.max(0, length - sets.length), sets.join(''))];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
export const passphrase = (words: number, sep: string): string =>
  secureRandomIndices(words, WORDLIST.length).map((i) => WORDLIST[i]).join(sep);
export const PASSPHRASE_BITS = Math.log2(WORDLIST.length);

export function mongoObjectId(now = Date.now()): string {
  return Math.floor(now / 1000).toString(16).padStart(8, '0') + randomHex(8);
}
export const many = (count: number, make: () => string): string => Array.from({ length: count }, make).join('\n');
