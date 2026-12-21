import { describe, it, expect } from 'vitest';
import { encryptFileBytes, decryptFileBytes } from '../src/lib/fileCrypto';

describe('binary AES-GCM files', () => {
  it('round trips arbitrary binary and empty content and uses fresh salt/IV', async () => {
    const input = new Uint8Array([0, 255, 128, 13, 10, 0]).buffer;
    const pass = 'test-passphrase';
    const a = await encryptFileBytes(input, pass);
    const b = await encryptFileBytes(input, pass);
    expect(a.byteLength).toBe(input.byteLength + 44);
    expect(new Uint8Array(a)).not.toEqual(new Uint8Array(b));
    expect(new Uint8Array(await decryptFileBytes(a, pass))).toEqual(new Uint8Array(input));
    expect((await decryptFileBytes(await encryptFileBytes(new ArrayBuffer(0), pass), pass)).byteLength).toBe(0);
  });
  it('rejects empty password, short ciphertext, wrong password and tampering', async () => {
    const input = new Uint8Array([1, 2, 3]).buffer;
    await expect(encryptFileBytes(input, '')).rejects.toThrow('Passphrase required');
    await expect(decryptFileBytes(new ArrayBuffer(43), 'test')).rejects.toThrow('Invalid encrypted file size');
    const encrypted = await encryptFileBytes(input, 'correct');
    await expect(decryptFileBytes(encrypted, 'wrong')).rejects.toThrow();
    const altered = new Uint8Array(encrypted);
    altered[altered.length - 1] ^= 1;
    await expect(decryptFileBytes(encrypted, 'correct')).rejects.toThrow();
  });
});
