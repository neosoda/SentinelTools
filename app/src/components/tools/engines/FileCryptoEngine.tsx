'use client';
import React, { useEffect, useState } from 'react';
import { useLang } from '@/lib/LangContext';
import { encryptFileBytes, decryptFileBytes, MAX_CRYPTO_FILE_BYTES, FILE_ENVELOPE_OVERHEAD } from '@/lib/fileCrypto';

export function FileCryptoEngine({ decrypt }: { decrypt: boolean }) {
  const { lang } = useLang();
  const fr = lang === 'fr';
  const [file, setFile] = useState<File | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!result) { setUrl(''); return; }
    const objectUrl = URL.createObjectURL(result.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [result]);

  const reset = () => { setResult(null); setError(''); };
  const process = async () => {
    reset();
    if (!file || !passphrase) return;
    if (file.size > MAX_CRYPTO_FILE_BYTES + (decrypt ? FILE_ENVELOPE_OVERHEAD : 0)) {
      setError(fr ? 'Fichier trop volumineux (64 Mio maximum hors en-tête).' : 'File too large (64 MiB maximum, excluding envelope).');
      return;
    }
    setBusy(true);
    try {
      const input = await file.arrayBuffer();
      const output = decrypt ? await decryptFileBytes(input, passphrase) : await encryptFileBytes(input, passphrase);
      const name = decrypt ? (file.name.replace(/\.enc$/i, '') || 'decrypted.bin') : file.name + '.enc';
      setResult({ blob: new Blob([output], { type: 'application/octet-stream' }), name });
    } catch {
      setError(decrypt
        ? (fr ? 'Déchiffrement impossible : vérifiez la phrase secrète et le fichier.' : 'Decryption failed: check the passphrase and file.')
        : (fr ? 'Échec du chiffrement.' : 'Encryption failed.'));
    } finally { setBusy(false); }
  };

  return (
    <div className="card p-5 space-y-4 max-w-2xl">
      <p className="text-[13px]">{fr ? 'Traitement local AES-256-GCM. Taille maximale : 64 Mio.' : 'Local AES-256-GCM processing. Maximum file size: 64 MiB.'}</p>
      <label className="block text-[12.5px] font-bold">
        {fr ? 'Fichier' : 'File'}
        <input type="file" accept={decrypt ? '.enc,application/octet-stream' : undefined} disabled={busy}
          onChange={(e) => { setFile(e.target.files?.[0] ?? null); reset(); }}
          className="jk-input mt-1 w-full px-3 py-2" />
      </label>
      <label className="block text-[12.5px] font-bold">
        {fr ? 'Phrase secrète' : 'Passphrase'}
        <input type="password" autoComplete={decrypt ? 'current-password' : 'new-password'} value={passphrase}
          disabled={busy} onChange={(e) => { setPassphrase(e.target.value); reset(); }}
          className="jk-input mt-1 w-full px-3 py-2" />
      </label>
      <button type="button" disabled={busy || !file || !passphrase} onClick={process} className="jk-btn jk-btn-primary">
        {busy ? (fr ? 'Traitement…' : 'Processing…') : decrypt ? (fr ? 'Déchiffrer' : 'Decrypt') : (fr ? 'Chiffrer' : 'Encrypt')}
      </button>
      {error && <p role="alert" className="text-[13px] font-bold text-[var(--danger)]">{error}</p>}
      {result && url && (
        <a className="jk-btn" href={url} download={result.name}>{fr ? 'Télécharger' : 'Download'} {result.name}</a>
      )}
    </div>
  );
}
