'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Dices, Upload, Download } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import * as S from '@/lib/simple';
import { WORDLIST } from '@/lib/wordlist';
import { SIMPLE_SPECS_EXTRA } from './simpleSpecsExtra';
import { useLang } from '@/lib/LangContext';

function randHex(bytes: number): string {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('');
}

function randB64(bytes: number): string {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b));
}

function randChars(charset: string, length: number): string {
  const b = new Uint32Array(length);
  crypto.getRandomValues(b);
  return Array.from(b).map((n) => charset[n % charset.length]).join('');
}

function pickWords(count: number): string[] {
  const out: string[] = [];
  const b = new Uint32Array(count);
  crypto.getRandomValues(b);
  for (let i = 0; i < count; i++) out.push(WORDLIST[b[i] % WORDLIST.length]);
  return out;
}

type Val = Record<string, string>;
type Row = [string, string];
interface Out { rows?: Row[]; text?: string; error?: string; blob?: { blob: Blob; name: string } }
interface Field { id: string; label: string; def?: string; ph?: string; type?: 'text' | 'number' | 'textarea' | 'select'; options?: string[] }
interface Spec {
  fields?: Field[];
  textInput?: { label?: string; def?: string; rows?: number };
  fileInput?: { label?: string; accept?: string; multiple?: boolean };
  run: (v: Val, text: string, files: File[]) => Out | Promise<Out>;
}

const err = (m: string): Out => ({ error: m });

export const SIMPLE_SPECS: Record<string, Spec> = {
  // ---- CSV ----
  'csv-transpose': { textInput: { def: 'a,b,c\n1,2,3\n4,5,6' }, run: (v, t) => ({ text: S.csvTranspose(t, v.delim || undefined) }), fields: [{ id: 'delim', label: 'Delimiter (empty = auto)', def: '' }] },
  'csv-to-xml': { textInput: { def: 'name,age\nAlice,30\nBob,25' }, run: (v, t) => ({ text: S.csvToXml(t, v.root || 'root', v.row || 'row') }), fields: [{ id: 'root', label: 'Root element', def: 'root' }, { id: 'row', label: 'Row element', def: 'row' }] },
  'csv-to-yaml': { textInput: { def: 'name,age\nAlice,30\nBob,25' }, run: (v, t) => ({ text: S.csvToYaml(t) }) },
  'csv-insert-column': { textInput: { def: 'a,b\n1,2\n3,4' }, fields: [{ id: 'pos', label: 'Position (0-based)', type: 'number', def: '1' }, { id: 'name', label: 'Column name', def: 'newcol' }, { id: 'value', label: 'Default value', def: 'x' }], run: (v, t) => ({ text: S.csvInsertColumn(t, parseInt(v.pos, 10) || 0, v.name, v.value) }) },
  'csv-swap-columns': { textInput: { def: 'a,b,c\n1,2,3' }, fields: [{ id: 'a', label: 'Column A index', type: 'number', def: '0' }, { id: 'b', label: 'Column B index', type: 'number', def: '2' }], run: (v, t) => ({ text: S.csvSwapColumns(t, parseInt(v.a, 10) || 0, parseInt(v.b, 10) || 0) }) },
  'csv-incomplete': { textInput: { def: 'a,b,c\n1,2,3\n4,5\n6,7,8' }, run: (v, t) => { const r = S.csvIncomplete(t); return { text: r.text, rows: [['Incomplete lines', String(r.rows.length)]] }; } },

  // ---- Text ----
  'extract-substring': { textInput: { def: 'Hello beautiful world' }, fields: [{ id: 'start', label: 'Start index (negative = from end)', type: 'number', def: '6' }, { id: 'end', label: 'End index', type: 'number', def: '15' }], run: (v, t) => ({ text: S.extractSubstring(t, parseInt(v.start, 10) || 0, parseInt(v.end, 10) || 0) }) },
  'hidden-chars': {
    textInput: { def: 'Hello world​ with invisible chars' },
    run: (v, t) => {
      const found = t.match(/[\u200B\u200C\u200D\uFEFF\u00A0\u2060\u180E\u2028\u2029\u00AD\u3000]/g);
      const count = found ? found.length : 0;
      return { text: S.hiddenChars(t), rows: [['Invisible chars', String(count)]] };
    },
  },
  'palindrome-checker': { textInput: { def: 'A man, a plan, a canal: Panama' }, run: (v, t) => ({ rows: [['Palindrome', S.isPalindrome(t) ? 'YES' : 'NO']] }) },
  'create-palindrome': { textInput: { def: 'hello' }, run: (v, t) => ({ text: S.makePalindrome(t) }) },
  'randomize-case': { textInput: { def: 'Hello World' }, run: (v, t) => ({ text: S.randomizeCase(t) }) },
  'censor-text': { textInput: { def: 'My password is hunter2 and my email is bob@x.com' }, fields: [{ id: 'words', label: 'Words to censor (comma separated)', def: 'hunter2, bob@x.com' }], run: (v, t) => ({ text: S.censorWords(t, v.words) }) },
  'text-unwrap': { textInput: { def: 'line one\nline two\nline three' }, run: (v, t) => ({ text: t.split('\n').map((l) => l.trim()).filter(Boolean).join(' ') }) },
  'wrap-text': { textInput: { def: 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.' }, fields: [{ id: 'width', label: 'Line width', type: 'number', def: '40' }], run: (v, t) => ({ text: S.wrapText(t, parseInt(v.width, 10) || 40) }) },
  'truncate-text': { textInput: { def: 'A very long sentence that should be shortened.' }, fields: [{ id: 'max', label: 'Max length', type: 'number', def: '20' }], run: (v, t) => ({ text: S.truncateText(t, parseInt(v.max, 10) || 20) }) },
  'text-sum': { textInput: { def: 'I have 3 apples, 4.5 oranges and 10 bananas' }, run: (v, t) => { const r = S.sumNumbers(t); return { rows: [['Sum', String(r.sum)], ['Numbers found', String(r.count)], ['Values', r.values.join(', ')]] }; } },

  // ---- Numbers ----
  'arithmetic-sequence': { fields: [{ id: 'a1', label: 'First term a₁', type: 'number', def: '2' }, { id: 'd', label: 'Common difference d', type: 'number', def: '3' }, { id: 'n', label: 'Number of terms n', type: 'number', def: '10' }], run: (v) => { const r = S.arithmeticSequence(parseFloat(v.a1) || 0, parseFloat(v.d) || 0, Math.min(1000, parseInt(v.n, 10) || 1)); return { text: r.terms.join(', '), rows: [['Sum Sₙ', String(r.sum)]] }; } },
  'random-port': { fields: [{ id: 'min', label: 'Min port', type: 'number', def: '1024' }, { id: 'max', label: 'Max port', type: 'number', def: '65535' }], run: (v) => ({ rows: [['Random port', String(S.randomPort(parseInt(v.min, 10) || 1024, parseInt(v.max, 10) || 65535))] , ['Range', `${v.min}–${v.max}`]] }) },

  // ---- Time ----
  'leap-year': { fields: [{ id: 'year', label: 'Year', type: 'number', def: String(new Date().getFullYear()) }], run: (v) => { const y = parseInt(v.year, 10); return Number.isFinite(y) ? { rows: [[String(y), S.isLeapYear(y) ? 'leap year' : 'common year']] } : err('Invalid year'); } },
  'seconds-to-hms': { fields: [{ id: 's', label: 'Seconds', type: 'number', def: '3661' }], run: (v) => { const s = parseFloat(v.s); return Number.isFinite(s) ? { rows: [['HH:MM:SS', S.secondsToHms(s)]] } : err('Invalid'); } },
  'hms-to-seconds': { textInput: { def: '01:30:45' }, run: (v, t) => { const s = S.hmsToSeconds(t); return s === null ? err('Use HH:MM:SS') : { rows: [['Seconds', String(s)]] }; } },
  'time-to-decimal': { textInput: { def: '02:30:00' }, run: (v, t) => { const d = S.timeToDecimal(t); return d === null ? err('Use HH:MM:SS') : { rows: [['Decimal hours', String(d)]] }; } },
  'decimal-to-time': { fields: [{ id: 'h', label: 'Decimal hours', def: '2.5' }], run: (v) => { const h = parseFloat(v.h); return Number.isFinite(h) ? { rows: [['HH:MM:SS', S.decimalToTime(h)]] } : err('Invalid'); } },
  'truncate-time': { textInput: { def: '14:37:52' }, fields: [{ id: 'unit', label: 'Truncate to', type: 'select', options: ['hour', 'minute'], def: 'minute' }], run: (v, t) => { const r = S.truncateTime(t, v.unit as 'hour' | 'minute'); return r ? { rows: [['Truncated', r]] } : err('Use HH:MM:SS'); } },
  'days-between': { fields: [{ id: 'a', label: 'Date A', def: '2026-01-01' }, { id: 'b', label: 'Date B', def: '2026-12-31' }], run: (v) => { const d = S.daysBetween(v.a, v.b); return d === null ? err('Use YYYY-MM-DD') : { rows: [['Days between', String(d)]] }; } },
  'crontab-guru': { fields: [{ id: 'expr', label: 'Cron expression (5 fields)', def: '*/15 9-17 * * 1-5' }, { id: 'n', label: 'Next runs', type: 'number', def: '5' }], run: (v) => { const r = S.cronNextRuns(v.expr, Math.min(20, parseInt(v.n, 10) || 5)); return r ? { text: r.join('\n') } : err('Invalid cron expression (need 5 fields)'); } },

  // ---- Media ----
  'merge-audio': {
    fileInput: { label: 'Audio files (they concatenate in order)', accept: 'audio/*', multiple: true },
    run: async (v, t, files) => {
      if (!files.length) return err('Add at least one audio file');
      try {
        const blob = await S.mergeAudioFiles(files);
        return { blob: { blob, name: 'merged.wav' }, rows: [['Files merged', String(files.length)], ['Output', 'WAV 44.1kHz']] };
      } catch (e) { return err('Decode failed: ' + (e as Error).message); }
    },
  },

  // ---- Images ----
  'image-opacity': {
    fileInput: { label: 'Image', accept: 'image/*' },
    fields: [{ id: 'op', label: 'Opacity 0–1', def: '0.5' }],
    run: async (v, t, files) => {
      if (!files[0]) return err('Add an image');
      const blob = await S.setImageOpacity(files[0], parseFloat(v.op) || 0.5);
      return { blob: { blob, name: files[0].name.replace(/\.[^.]+$/, '') + '-opacity.png' } };
    },
  },
  'image-recolor': {
    fileInput: { label: 'Image', accept: 'image/*' },
    fields: [{ id: 'from', label: 'From color', def: '#ffffff' }, { id: 'to', label: 'To color', def: '#000000' }, { id: 'tol', label: 'Tolerance', type: 'number', def: '30' }],
    run: async (v, t, files) => {
      if (!files[0]) return err('Add an image');
      const blob = await S.recolorImage(files[0], v.from, v.to, parseInt(v.tol, 10) || 30);
      return { blob: { blob, name: files[0].name.replace(/\.[^.]+$/, '') + '-recolored.png' } };
    },
  },
  'transparent-bg': {
    fileInput: { label: 'Image', accept: 'image/*' },
    fields: [{ id: 'tol', label: 'Tolerance', type: 'number', def: '24' }],
    run: async (v, t, files) => {
      if (!files[0]) return err('Add an image');
      const blob = await S.transparentBackground(files[0], parseInt(v.tol, 10) || 24);
      return { blob: { blob, name: files[0].name.replace(/\.[^.]+$/, '') + '-transparent.png' } };
    },
  },

  // ---- Generators (GenSentinel) ----
  // ---- Generators (GenSentinel) ----
  'passphrase-generator': {
    fields: [
      { id: 'count', label: 'Word count', type: 'number', def: '5' },
      { id: 'sep', label: 'Separator', def: '-' },
      { id: 'nums', label: 'Append a number 0-99', type: 'select', options: ['no', 'yes'], def: 'yes' },
    ],
    run: (v) => {
      const n = Math.max(2, Math.min(10, parseInt(v.count, 10) || 4));
      const words = pickWords(n);
      let out = words.join(v.sep || '-');
      if (v.nums === 'yes') {
        const b = new Uint8Array(1);
        crypto.getRandomValues(b);
        out = out + (v.sep || '-') + String(b[0] % 100);
      }
      return { text: out };
    },
  },
  'api-key-generator': {
    fields: [
      { id: 'prefix', label: 'Prefix', def: 'sk' },
      { id: 'len', label: 'Random chars', type: 'number', def: '32' },
      { id: 'charset', label: 'Charset', type: 'select', options: ['alphanumeric', 'hex', 'base64url'], def: 'alphanumeric' },
    ],
    run: (v) => {
      const len = Math.max(8, Math.min(128, parseInt(v.len, 10) || 32));
      let cs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      if (v.charset === 'hex') cs = '0123456789abcdef';
      if (v.charset === 'base64url') cs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
      const p = (v.prefix || '').replace(/[^a-zA-Z0-9_-]/g, '');
      return { text: (p ? p + '_' : '') + randChars(cs, len) };
    },
  },
  'hex-key-generator': {
    fields: [{ id: 'bytes', label: 'Bytes', type: 'number', def: '32' }],
    run: (v) => {
      const n = Math.max(4, Math.min(64, parseInt(v.bytes, 10) || 32));
      return { text: randHex(n) };
    },
  },
  'django-secret-key': {
    fields: [{ id: 'len', label: 'Length', type: 'number', def: '50' }],
    run: (v) => {
      const n = Math.max(32, Math.min(100, parseInt(v.len, 10) || 50));
      return { text: randChars('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*(-_=+)', n) };
    },
  },
  'mongodb-objectid': {
    fields: [],
    run: () => {
      const b = new Uint8Array(12);
      crypto.getRandomValues(b);
      const t = Math.floor(Date.now() / 1000);
      b[0] = (t >> 24) & 255; b[1] = (t >> 16) & 255; b[2] = (t >> 8) & 255; b[3] = t & 255;
      return { text: Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('') };
    },
  },
  'wifi-password-generator': {
    fields: [{ id: 'len', label: 'Length', type: 'number', def: '12' }],
    run: (v) => {
      const n = Math.max(8, Math.min(63, parseInt(v.len, 10) || 12));
      return { text: randChars('ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', n) };
    },
  },
  'alphanumeric-token': {
    fields: [{ id: 'len', label: 'Length', type: 'number', def: '24' }],
    run: (v) => {
      const n = Math.max(4, Math.min(256, parseInt(v.len, 10) || 24));
      return { text: randChars('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', n) };
    },
  },
  'jwt-secret-generator': {
    fields: [{ id: 'bytes', label: 'Bytes', type: 'number', def: '32' }],
    run: (v) => {
      const n = Math.max(16, Math.min(64, parseInt(v.bytes, 10) || 32));
      return { text: randB64(n) };
    },
  },
};

Object.assign(SIMPLE_SPECS, SIMPLE_SPECS_EXTRA);

function defaultVals(spec: Spec | undefined): Val {
  const v: Val = {};
  spec?.fields?.forEach((f) => { v[f.id] = f.def ?? (f.type === 'select' ? f.options?.[0] ?? '' : ''); });
  return v;
}

export function SimpleEngine({ tool, initialFile, initialText }: ToolEngineProps) {
  const { t } = useLang();
  const slug = tool.slug;
  const spec = SIMPLE_SPECS[slug];
  // État initial calculé de façon synchrone : évite un premier run avec des champs vides (erreur transitoire).
  const [vals, setVals] = useState<Val>(() => defaultVals(spec));
  const [text, setText] = useState(() => spec?.textInput?.def ?? initialText ?? '');
  const [files, setFiles] = useState<File[]>(() => (initialFile ? [initialFile] : []));
  const [out, setOut] = useState<Out | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!out?.blob) {
      setBlobUrl(null);
      return;
    }
    const url = URL.createObjectURL(out.blob.blob);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [out?.blob]);

  useEffect(() => {
    setVals(defaultVals(spec));
    setText(spec?.textInput?.def ?? initialText ?? '');
    setFiles(initialFile ? [initialFile] : []);
    setOut(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const run = async () => {
    if (!spec) return;
    setBusy(true);
    try { setOut(await spec.run(vals, text, files)); }
    catch (e) { setOut(err((e as Error).message)); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (spec && !spec.fileInput) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(vals), text, slug]);

  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  if (!spec) return <div className="card p-6 text-[14px] text-[var(--ink-2)]">No engine for <code>{slug}</code></div>;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="card p-5 space-y-4">
        {spec.fileInput && (
          <div>
            <label className="mb-1.5 block text-[12px] font-extrabold text-[var(--ink-2)]">{spec.fileInput.label}</label>
            <button type="button" onClick={() => fileRef.current?.click()} className="jk-btn inline-flex w-full items-center justify-center gap-2 border-dashed px-4 py-6 text-[13px]">
              <Upload className="size-4" /> {files.length ? `${files.length} ${t('filesSelected')}` : t('chooseFiles')}
            </button>
            <input ref={fileRef} type="file" accept={spec.fileInput.accept} multiple={spec.fileInput.multiple} className="hidden"
              onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); setTimeout(run, 0); }} />
            {files.length > 0 && <ul className="mt-2 space-y-1 text-[12px] text-[var(--ink-3)]">{files.map((f, i) => <li key={i} className="truncate">{f.name} ({(f.size / 1024).toFixed(1)} KB)</li>)}</ul>}
          </div>
        )}
        {spec.textInput && (
          <div>
            <label className="mb-1.5 block text-[12px] font-extrabold text-[var(--ink-2)]">{spec.textInput.label ?? t('input')}</label>
            <textarea className="jk-input w-full font-mono text-[13px]" rows={spec.textInput.rows ?? 8}
              value={text} onChange={(e) => setText(e.target.value)} />
          </div>
        )}
        {spec.fields?.map((f) => (
          <div key={f.id}>
            <label className="mb-1.5 block text-[12px] font-extrabold text-[var(--ink-2)]">{f.label}</label>
            {f.type === 'select' ? (
              <select className="jk-select w-full" value={vals[f.id] ?? ''} onChange={(e) => setVals((s) => ({ ...s, [f.id]: e.target.value }))}>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input type={f.type === 'number' ? 'number' : 'text'} className="jk-input w-full font-mono text-[13px]"
                placeholder={f.ph} value={vals[f.id] ?? ''} onChange={(e) => setVals((s) => ({ ...s, [f.id]: e.target.value }))} />
            )}
          </div>
        ))}
        <div className="flex gap-2">
          <button type="button" onClick={run} disabled={busy} className="jk-btn jk-btn-primary px-4 py-2 text-[13px]">{busy ? t('working') : t('run')}</button>
          {['randomize-case', 'random-port', 'create-palindrome'].includes(slug) && (
            <button type="button" onClick={run} className="jk-btn inline-flex items-center gap-2 px-4 py-2 text-[13px]"><Dices className="size-3.5" /> {t('again')}</button>
          )}
        </div>
        {out?.error && <div className="rounded-[8px] border border-red-300 bg-red-50 p-3 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{out.error}</div>}
      </div>
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-extrabold">{t('result')}</div>
          <div className="flex gap-2">
            {out?.text && <button type="button" onClick={() => copy(out.text!)} className="jk-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px]">{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? t('copied') : t('copy')}</button>}
            {out?.blob && blobUrl && <a className="jk-btn jk-btn-primary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px]" href={blobUrl} download={out.blob.name}><Download className="size-3.5" /> {t('download')}</a>}
          </div>
        </div>
        {out?.rows && out.rows.length > 0 && (
          <dl className="divide-y divide-[var(--edge)] overflow-hidden rounded-[10px] border border-[var(--edge)]">
            {out.rows.map(([k, v], i) => (
              <div key={i} className="grid grid-cols-1 gap-0.5 sm:grid-cols-[180px_1fr] sm:gap-3 bg-[var(--paper)] px-3.5 py-2.5">
                <dt className="text-[12px] font-bold text-[var(--ink-3)]">{k}</dt>
                <dd className="break-all font-mono text-[12.5px]">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {out?.text && <pre className="max-h-[420px] overflow-auto rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-3.5 font-mono text-[12.5px] whitespace-pre-wrap break-all">{out.text}</pre>}
        {!out && <p className="text-[12.5px] text-[var(--ink-3)]">{t('resultsAppearHere')}</p>}
      </div>
    </div>
  );
}
