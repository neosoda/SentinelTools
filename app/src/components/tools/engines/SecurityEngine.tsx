'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Check, RefreshCw, Lock, Unlock, KeyRound, ShieldAlert } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import { secureRandomIndices } from '@/lib/secureRandom';
import { FileCryptoEngine } from './FileCryptoEngine';

const WORDS = [
  'amber', 'anchor', 'breeze', 'canyon', 'cedar', 'cobalt', 'comet', 'coral', 'crystal', 'delta',
  'ember', 'falcon', 'fjord', 'forest', 'glacier', 'harbor', 'horizon', 'ivory', 'jasper', 'lagoon',
  'lantern', 'maple', 'meadow', 'nebula', 'obsidian', 'olive', 'opal', 'orchard', 'pebble', 'prism',
  'quartz', 'raven', 'ridge', 'river', 'saffron', 'sequoia', 'silver', 'solstice', 'summit', 'timber',
  'topaz', 'tundra', 'velvet', 'voyage', 'willow', 'zephyr',
];

function randomBytes(len: number): Uint8Array {
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  return b;
}

function bytesToHex(b: Uint8Array): string {
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(b: Uint8Array): string {
  let s = '';
  b.forEach((x) => (s += String.fromCharCode(x)));
  return btoa(s);
}

function base64ToBytes(s: string): Uint8Array {
  const bin = atob(s.trim());
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveAesKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const mat = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 100000, hash: 'SHA-256' },
    mat,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

function base32ToBytes(input: string): Uint8Array {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) bits += alpha.indexOf(ch).toString(2).padStart(5, '0');
  const out = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return out;
}

async function computeTotp(secret: string): Promise<string> {
  const keyBytes = base32ToBytes(secret);
  const counter = Math.floor(Date.now() / 1000 / 30);
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setUint32(4, counter, false);
  const key = await crypto.subtle.importKey('raw', keyBytes as BufferSource, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
  const offset = sig[sig.length - 1] & 0x0f;
  const bin =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  return String(bin % 1000000).padStart(6, '0');
}

export function SecurityEngine({ tool, initialText }: ToolEngineProps) {
  const slug = tool.slug;
  const [copied, setCopied] = useState(false);
  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  // Password / Secret Generator state
  const [length, setLength] = useState(slug === 'pin-generator' ? 6 : slug === 'passphrase-generator' ? 5 : 20);
  const [useUpper, setUseUpper] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [generated, setGenerated] = useState('');

  // Redactor state
  const [redactText, setRedactText] = useState(
    initialText || 'Contact Ada Lovelace at ada@example.com or +1-555-019-2834. Card 4532-1234-5678-9012, SSN 123-45-6789, IP 192.168.1.42.'
  );

  // AES Encrypt / Decrypt state
  const [cipherInput, setCipherInput] = useState(initialText || 'Top secret note processed locally with AES-256-GCM.');
  const [passphrase, setPassphrase] = useState('');
  const [cipherOut, setCipherOut] = useState('');
  const [cipherErr, setCipherErr] = useState('');

  // TOTP state
  const [totpSecret, setTotpSecret] = useState('JBSWY3DPEHPK3PXP');
  const [totpCode, setTotpCode] = useState('------');
  const [totpRem, setTotpRem] = useState(30);

  // Key Pair state
  const [pubKey, setPubKey] = useState('');
  const [privKey, setPrivKey] = useState('');

  const regenSecret = () => {
    if (slug === 'passphrase-generator') {
      setGenerated(secureRandomIndices(length, WORDS.length).map((x) => WORDS[x]).join('-'));
      return;
    }
    if (slug === 'pin-generator') {
      setGenerated(secureRandomIndices(length, 10).join(''));
      return;
    }
    if (slug === 'random-hex' || slug === 'secret-generator') {
      setGenerated(bytesToHex(randomBytes(32)));
      return;
    }
    if (slug === 'random-base64') {
      setGenerated(bytesToBase64(randomBytes(32)));
      return;
    }
    let charset = 'abcdefghijklmnopqrstuvwxyz';
    if (useUpper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useDigits) charset += '0123456789';
    if (useSymbols) charset += '!@#$%^&*()-_=+[]{}';
    setGenerated(secureRandomIndices(length, charset.length).map((x) => charset[x]).join(''));
  };

  useEffect(() => {
    if (['password-generator', 'passphrase-generator', 'pin-generator', 'random-string', 'random-hex', 'random-base64', 'secret-generator'].includes(slug)) {
      regenSecret();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, length, useUpper, useDigits, useSymbols]);

  useEffect(() => {
    if (slug !== 'totp-generator') return;
    const tick = () => {
      setTotpRem(30 - (Math.floor(Date.now() / 1000) % 30));
      computeTotp(totpSecret).then(setTotpCode).catch(() => setTotpCode('INVALID'));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [slug, totpSecret]);

  // 1. TOTP GENERATOR
  if (slug === 'totp-generator') {
    return (
      <div className="card p-6 space-y-5 max-w-lg">
        <label className="block text-[13px] font-bold">
          Base32 Secret Key
          <input value={totpSecret} onChange={(e) => setTotpSecret(e.target.value)} className="jk-input mt-1 w-full px-3 py-2 font-mono uppercase" />
        </label>
        <div className="flex items-center justify-between rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-5">
          <div>
            <div className="text-[11.5px] font-bold text-[var(--ink-3)]">Current 6-Digit Code ({totpRem}s)</div>
            <div className="mt-1 font-mono text-[40px] font-black tracking-[0.15em]">
              {totpCode.slice(0, 3)} {totpCode.slice(3)}
            </div>
          </div>
          <button type="button" onClick={() => copy(totpCode)} className="jk-btn jk-btn-primary">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy
          </button>
        </div>
      </div>
    );
  }

  // 2. KEY PAIR / RSA / SSH GENERATOR
  if (['key-pair-generator', 'ssh-key-generator', 'rsa-key-generator'].includes(slug)) {
    const genKeys = async () => {
      const pair = await crypto.subtle.generateKey(
        { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
        true,
        ['encrypt', 'decrypt']
      );
      const spki = new Uint8Array(await crypto.subtle.exportKey('spki', pair.publicKey));
      const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
      const wrap = (b64: string, lbl: string) =>
        `-----BEGIN ${lbl}-----\n${(b64.match(/.{1,64}/g) || []).join('\n')}\n-----END ${lbl}-----`;
      setPubKey(wrap(bytesToBase64(spki), 'PUBLIC KEY'));
      setPrivKey(wrap(bytesToBase64(pkcs8), 'PRIVATE KEY'));
    };

    return (
      <div className="space-y-4">
        <div className="card p-5 flex items-center gap-3">
          <button type="button" onClick={genKeys} className="jk-btn jk-btn-primary">
            <KeyRound className="size-4" /> Generate 2048-bit RSA Key Pair (Web Crypto)
          </button>
        </div>
        {pubKey && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="card p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[12.5px] font-extrabold">Public Key (PEM)</span>
                <button type="button" onClick={() => copy(pubKey)} className="jk-btn text-[12px]">Copy</button>
              </div>
              <textarea readOnly rows={10} value={pubKey} className="jk-textarea w-full p-2.5 font-mono text-[11px]" />
            </div>
            <div className="card p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[12.5px] font-extrabold">Private Key (PKCS#8 PEM)</span>
                <button type="button" onClick={() => copy(privKey)} className="jk-btn text-[12px]">Copy</button>
              </div>
              <textarea readOnly rows={10} value={privKey} className="jk-textarea w-full p-2.5 font-mono text-[11px]" />
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. TEXT REDACTOR
  if (slug === 'text-redactor') {
    const redacted = redactText
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED EMAIL]')
      .replace(/\b(?:\d{4}[-\s]?){3}\d{4}\b/g, '[REDACTED CARD]')
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED SSN]')
      .replace(/(?:\+?\d[\d\s\-().]{7,}\d)/g, '[REDACTED PHONE]')
      .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[REDACTED IP]');
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold"><ShieldAlert className="size-4" /> Input Text</div>
          <textarea rows={10} value={redactText} onChange={(e) => setRedactText(e.target.value)} className="jk-textarea w-full p-3 text-[13.5px]" />
        </div>
        <div className="card p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[12.5px] font-extrabold">Redacted Output</span>
            <button type="button" onClick={() => copy(redacted)} className="jk-btn text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
            </button>
          </div>
          <textarea readOnly rows={10} value={redacted} className="jk-textarea w-full p-3 text-[13.5px]" />
        </div>
      </div>
    );
  }

  // 4. AES-256-GCM ENCRYPT / DECRYPT
  if (slug === 'encrypt-file' || slug === 'decrypt-file') return <FileCryptoEngine decrypt={slug === 'decrypt-file'} />;
  if (['encrypt-text', 'decrypt-text'].includes(slug)) {
    const doEncrypt = async () => {
      setCipherErr('');
      setCipherOut('');
      if (!passphrase) { setCipherErr('Enter a passphrase'); return; }
      try {
        const salt = randomBytes(16);
        const iv = randomBytes(12);
        const key = await deriveAesKey(passphrase, salt);
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, new TextEncoder().encode(cipherInput)));
        const combined = new Uint8Array(salt.length + iv.length + ct.length);
        combined.set(salt, 0);
        combined.set(iv, 16);
        combined.set(ct, 28);
        setCipherOut(bytesToBase64(combined));
      } catch (e) {
        setCipherErr(e instanceof Error ? e.message : 'Encryption failed');
      }
    };

    const doDecrypt = async () => {
      setCipherErr('');
      setCipherOut('');
      if (!passphrase) { setCipherErr('Enter a passphrase'); return; }
      try {
        const raw = base64ToBytes(cipherInput);
        if (raw.length < 44) throw new Error('Invalid ciphertext');
        const salt = raw.slice(0, 16);
        const iv = raw.slice(16, 28);
        const ct = raw.slice(28);
        const key = await deriveAesKey(passphrase, salt);
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, ct);
        setCipherOut(new TextDecoder().decode(pt));
      } catch {
        setCipherErr('Decryption failed — check password or ciphertext.');
      }
    };

    return (
      <div className="card p-5 space-y-4 max-w-2xl">
        <label className="block text-[12.5px] font-bold">
          Passphrase (PBKDF2 + AES-256-GCM)
          <input type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} className="jk-input mt-1 w-full px-3 py-2" />
        </label>
        <label className="block text-[12.5px] font-bold">
          Input
          <textarea rows={5} value={cipherInput} onChange={(e) => setCipherInput(e.target.value)} className="jk-textarea mt-1 w-full p-3 font-mono text-[12.5px]" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={doEncrypt} className="jk-btn jk-btn-primary">
            <Lock className="size-4" /> Encrypt (AES-256-GCM)
          </button>
          <button type="button" onClick={doDecrypt} className="jk-btn">
            <Unlock className="size-4" /> Decrypt
          </button>
        </div>
        {cipherErr && <p className="text-[13px] font-bold text-[var(--danger)]">{cipherErr}</p>}
        {cipherOut && (
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-[12px] font-extrabold">Output</span>
              <button type="button" onClick={() => copy(cipherOut)} className="jk-btn text-[12px]">Copy</button>
            </div>
            <textarea readOnly rows={4} value={cipherOut} className="jk-textarea w-full p-3 font-mono text-[12px]" />
          </div>
        )}
      </div>
    );
  }

  // 5. PASSWORD / PASSPHRASE / SECRET / PIN / RANDOM STRING GENERATOR
  const entropy =
    slug === 'passphrase-generator'
      ? Math.round(length * Math.log2(WORDS.length))
      : slug === 'pin-generator'
      ? Math.round(length * Math.log2(10))
      : slug === 'random-hex' || slug === 'secret-generator' || slug === 'random-base64'
      ? 256
      : Math.round(length * Math.log2(26 + (useUpper ? 26 : 0) + (useDigits ? 10 : 0) + (useSymbols ? 18 : 0)));

  return (
    <div className="card p-6 space-y-5 max-w-2xl">
      <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-4">
        <code className="min-w-0 flex-1 break-all font-mono text-[20px] font-black">{generated}</code>
        <button type="button" onClick={() => copy(generated)} className="jk-btn jk-btn-primary">
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy
        </button>
        <button type="button" onClick={regenSecret} className="jk-btn" aria-label="Regenerate" title="Regenerate">
          <RefreshCw className="size-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[12.5px] font-bold">
        <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[var(--success)]">
          Entropy: ~{entropy} bits ({entropy >= 80 ? 'Very Strong' : entropy >= 50 ? 'Strong' : 'Moderate'})
        </span>
      </div>

      {!['random-hex', 'secret-generator', 'random-base64'].includes(slug) && (
        <div className="space-y-3">
          <label className="block text-[12.5px] font-bold">
            Length: {length} {slug === 'passphrase-generator' ? 'words' : 'characters'}
            <input
              type="range"
              min={slug === 'passphrase-generator' ? 3 : 4}
              max={slug === 'passphrase-generator' ? 12 : 64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          {slug !== 'passphrase-generator' && slug !== 'pin-generator' && (
            <div className="flex flex-wrap gap-4 text-[13px] font-semibold">
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} /> Uppercase (A-Z)</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={useDigits} onChange={(e) => setUseDigits(e.target.checked)} /> Digits (0-9)</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} /> Symbols (!@#$)</label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
