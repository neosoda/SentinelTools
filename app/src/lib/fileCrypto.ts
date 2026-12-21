// Binary envelope: 16-byte salt || 12-byte IV || AES-GCM ciphertext + 16-byte tag.
export const MAX_CRYPTO_FILE_BYTES = 64 * 1024 * 1024;
export const FILE_ENVELOPE_OVERHEAD = 44;

async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  if (!passphrase.length) throw new Error('Passphrase required');
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function encryptFileBytes(input: ArrayBuffer, passphrase: string): Promise<ArrayBuffer> {
  if (input.byteLength > MAX_CRYPTO_FILE_BYTES) throw new Error('File too large');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, input));
  const result = new Uint8Array(28 + ciphertext.length);
  result.set(salt);
  result.set(iv, 16);
  result.set(ciphertext, 28);
  return result.buffer;
}

export async function decryptFileBytes(input: ArrayBuffer, passphrase: string): Promise<ArrayBuffer> {
  if (input.byteLength < FILE_ENVELOPE_OVERHEAD || input.byteLength > MAX_CRYPTO_FILE_BYTES + FILE_ENVELOPE_OVERHEAD) {
    throw new Error('Invalid encrypted file size');
  }
  const salt = new Uint8Array(input.slice(0, 16));
  const iv = new Uint8Array(input.slice(16, 28));
  const key = await deriveKey(passphrase, salt);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, input.slice(28));
}
