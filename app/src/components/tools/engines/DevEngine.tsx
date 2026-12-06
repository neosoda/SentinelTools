'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Check, RefreshCw, Play } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';

const REGEX_PATTERNS = [
  { name: 'Email address', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', sample: 'hello@example.com' },
  { name: 'URL (HTTP/HTTPS)', pattern: 'https?:\\/\\/[\\w\\-._~:/?#[\\]@!$&\'()*+,;=%]+', sample: 'https://sentinelstudio.local/tools' },
  { name: 'ISO Date (YYYY-MM-DD)', pattern: '\\d{4}-\\d{2}-\\d{2}', sample: '2026-12-06' },
  { name: 'IPv4 Address', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', sample: '192.168.1.10' },
  { name: 'Hex Color', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', sample: '#f6dc84' },
  { name: 'UUID v4', pattern: '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}', sample: '550e8400-e29b-41d4-a716-446655440000' },
  { name: 'Slug', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', sample: 'my-blog-post' },
  { name: 'Hashtag', pattern: '#[a-zA-Z0-9_]+', sample: '#privacy #local' },
];

const HTTP_STATUSES = [
  [200, 'OK', 'Standard successful HTTP response'],
  [201, 'Created', 'New resource created successfully'],
  [204, 'No Content', 'Success with empty response body'],
  [301, 'Moved Permanently', 'Permanent URL redirect'],
  [302, 'Found', 'Temporary URL redirect'],
  [304, 'Not Modified', 'Cached copy is still fresh'],
  [400, 'Bad Request', 'Malformed syntax or invalid parameters'],
  [401, 'Unauthorized', 'Authentication required'],
  [403, 'Forbidden', 'Authenticated but lacking permission'],
  [404, 'Not Found', 'Resource does not exist'],
  [409, 'Conflict', 'State conflict (e.g., duplicate record)'],
  [422, 'Unprocessable Entity', 'Semantic validation failure'],
  [429, 'Too Many Requests', 'Rate limit exceeded'],
  [500, 'Internal Server Error', 'Unexpected server-side exception'],
  [502, 'Bad Gateway', 'Invalid upstream response'],
  [503, 'Service Unavailable', 'Temporarily overloaded or down'],
  [504, 'Gateway Timeout', 'Upstream server timed out'],
] as const;

const MIME_TYPES = [
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.webp', 'image/webp'], ['.svg', 'image/svg+xml'],
  ['.pdf', 'application/pdf'], ['.json', 'application/json'], ['.csv', 'text/csv'], ['.html', 'text/html'],
  ['.css', 'text/css'], ['.js', 'text/javascript'], ['.wasm', 'application/wasm'], ['.zip', 'application/zip'],
  ['.mp3', 'audio/mpeg'], ['.wav', 'audio/wav'], ['.mp4', 'video/mp4'], ['.webm', 'video/webm'],
  ['.woff2', 'font/woff2'], ['.xml', 'application/xml'], ['.md', 'text/markdown'], ['.txt', 'text/plain'],
];

const GIT_CMDS = [
  ['git status', 'Inspect working tree and staged changes'],
  ['git checkout -b feature/name', 'Create and switch to a new branch'],
  ['git add -p', 'Interactively stage hunks'],
  ['git commit --amend --no-edit', 'Add staged edits to the last commit'],
  ['git rebase -i HEAD~3', 'Interactive squash/reorder last 3 commits'],
  ['git stash push -u -m "wip"', 'Stash tracked and untracked files'],
  ['git reflog', 'Inspect local HEAD history to recover commits'],
  ['git reset --soft HEAD~1', 'Undo last commit while keeping staged files'],
  ['git cherry-pick <sha>', 'Apply one commit onto current branch'],
  ['git log --oneline --graph --decorate', 'Compact visual commit tree'],
];

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----',
  '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..',
  '9': '----.', ' ': '/',
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bits = '';
  bytes.forEach((b) => (bits += b.toString(2).padStart(8, '0')));
  let out = '';
  for (let i = 0; i < bits.length; i += 5) {
    out += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)];
  }
  return out;
}

function uuidv4(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function uuidv7(): string {
  const ts = BigInt(Date.now()).toString(16).padStart(12, '0');
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, '0')).join('');
  return `${ts.slice(0, 8)}-${ts.slice(8, 12)}-7${rand.slice(0, 3)}-${((parseInt(rand.slice(3, 5), 16) & 0x3f) | 0x80).toString(16)}${rand.slice(5, 7)}-${rand.slice(7, 19)}`;
}

function nanoId(len = 21): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';
  const arr = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(arr, (b) => chars[b % chars.length]).join('');
}

function decodeBase64Url(str: string): string {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/');
  return atob(pad + '='.repeat((4 - (pad.length % 4)) % 4));
}

function ipToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => isNaN(n) || n < 0 || n > 255)) return 0;
  return (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export function DevEngine({ tool, initialText }: ToolEngineProps) {
  const slug = tool.slug;
  // Browser info read on mount only: Node exposes a global `navigator`, so reading it during
  // SSR produces different text than the client render (hydration mismatch).
  const [navInfo, setNavInfo] = useState<{ ua: string; platform: string; language: string; cores: number; online: boolean; vp: string } | null>(null);
  useEffect(() => {
    setNavInfo({
      ua: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      cores: navigator.hardwareConcurrency,
      online: navigator.onLine,
      vp: `${window.innerWidth} × ${window.innerHeight}`,
    });
  }, []);
  const [copied, setCopied] = useState(false);
  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  // Shared inputs
  const [input, setInput] = useState(
    initialText ||
      (slug.includes('jwt')
        ? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTUxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
        : slug.includes('url') || slug.includes('utm') || slug.includes('query') || slug.includes('github')
        ? 'https://example.com/blog/local-tools?utm_source=newsletter&utm_medium=email&fbclid=abc123&page=2'
        : slug.includes('sql')
        ? 'select id, name, email from users where active = true order by created_at desc limit 20;'
        : slug.includes('xml') || slug.includes('html')
        ? '<div class="card"><h1>Hello SentinelTools</h1><p>Formatted locally.</p></div>'
        : slug.includes('css')
        ? '.card { background: #fdfcf9; border: 1px solid #2a272321; border-radius: 14px; padding: 16px; }'
        : slug.includes('base64-decode')
        ? 'SGVsbG8gZnJvbSBMb2NhbEtpdCE='
        : slug.includes('hex-decoder')
        ? '48 65 6c 6c 6f 20 4c 6f 63 61 6c 4b 69 74'
        : 'Hello SentinelTools! Release due 2026-03 or 2026-04.')
  );
  const [input2, setInput2] = useState('Hello SentinelTools! Release due 2026-04 or 2026-05.\nNew line added.');

  // Regex state
  const [regexPat, setRegexPat] = useState('\\d{4}-\\d{2}');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexReplace, setRegexReplace] = useState('[$&]');

  // Hash / ID state
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [ids, setIds] = useState<string[]>([]);
  const [idCount, setIdCount] = useState(8);

  // Chmod state
  const [perms, setPerms] = useState([true, true, true, true, false, true, true, false, true]);

  // Subnet state
  const [cidr, setCidr] = useState('192.168.1.42/24');

  // Cron state
  const [cron, setCron] = useState('*/15 9-17 * * 1-5');

  // Keyboard inspector state
  const [lastKey, setLastKey] = useState<{ key: string; code: string; keyCode: number; shift: boolean; ctrl: boolean; alt: boolean } | null>(null);

  // HTTP / cURL state
  const [httpUrl, setHttpUrl] = useState('https://api.example.com/v1/items');
  const [httpMethod, setHttpMethod] = useState('POST');
  const [httpBody, setHttpBody] = useState('{"name":"SentinelTools","local":true}');

  // Playground state
  const [playCode, setPlayCode] = useState(
    slug === 'javascript-playground'
      ? `const nums = [1, 2, 3, 4, 5];\nconsole.log('Sum:', nums.reduce((a, b) => a + b, 0));\nconsole.log('Squares:', nums.map(n => n * n));`
      : `<style>body{font-family:system-ui;padding:24px;background:#f7f5f0;color:#2a2723}button{background:#f6dc84;border:1px solid #2a2723;padding:8px 16px;border-radius:6px;font-weight:700;cursor:pointer}</style>\n<h2>Live Local Playground</h2>\n<button onclick="document.getElementById('o').textContent='Clicked at '+new Date().toLocaleTimeString('en-US')">Click me</button>\n<p id="o"></p>`
  );
  const [jsLogs, setJsLogs] = useState<string[]>([]);

  // Reference filter
  const [refFilter, setRefFilter] = useState('');

  // Compute hashes
  useEffect(() => {
    if (slug !== 'hash-generator') return;
    let active = true;
    (async () => {
      const data = new TextEncoder().encode(input);
      const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
      const out: Record<string, string> = {};
      for (const a of algos) {
        const digest = await crypto.subtle.digest(a, data);
        out[a] = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
      }
      if (active) setHashes(out);
    })();
    return () => { active = false; };
  }, [slug, input]);

  // Generate IDs
  const regenIds = () => {
    if (slug === 'nanoid-generator') setIds(Array.from({ length: idCount }, () => nanoId(21)));
    else setIds(Array.from({ length: idCount }, (_, i) => (i % 2 === 0 ? uuidv4() : uuidv7())));
  };
  useEffect(() => {
    if (slug === 'uuid-generator' || slug === 'nanoid-generator') regenIds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, idCount]);

  // Keyboard listener
  useEffect(() => {
    if (slug !== 'keyboard-tester') return;
    const fn = (e: KeyboardEvent) => {
      setLastKey({ key: e.key, code: e.code, keyCode: e.keyCode, shift: e.shiftKey, ctrl: e.ctrlKey, alt: e.altKey });
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [slug]);

  // 1. REGEX TOOLS
  if (slug.startsWith('regex-')) {
    let matches: RegExpMatchArray[] = [];
    let regexErr = '';
    let replaced = '';
    let splitParts: string[] = [];
    try {
      const re = new RegExp(regexPat, regexFlags.includes('g') ? regexFlags : regexFlags + 'g');
      matches = [...input.matchAll(re)];
      replaced = input.replace(re, regexReplace);
      splitParts = input.split(new RegExp(regexPat, regexFlags.replace('g', '')));
    } catch (e) {
      regexErr = e instanceof Error ? e.message : 'Invalid regex';
    }

    return (
      <div className="space-y-4">
        <div className="card p-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_100px]">
            <label className="text-[12.5px] font-bold">
              Regular Expression
              <input value={regexPat} onChange={(e) => setRegexPat(e.target.value)} className="jk-input mt-1 w-full px-3 py-2 font-mono" />
            </label>
            <label className="text-[12.5px] font-bold">
              Flags
              <input value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className="jk-input mt-1 w-full px-3 py-2 font-mono" />
            </label>
          </div>
          {regexErr && <p className="text-[12.5px] font-bold text-[var(--danger)]">{regexErr}</p>}
          <label className="block text-[12.5px] font-bold">
            Test String ({matches.length} matches)
            <textarea rows={5} value={input} onChange={(e) => setInput(e.target.value)} className="jk-textarea mt-1 w-full p-3 font-mono text-[13px]" />
          </label>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3">
              <div className="text-[11.5px] font-bold text-[var(--ink-3)]">Matches / Extracted</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {matches.map((m, i) => (
                  <span key={i} className="rounded bg-[var(--lavender)] px-2 py-0.5 font-mono text-[12px] font-bold text-[#111]">
                    {m[0]}
                  </span>
                ))}
                {matches.length === 0 && <span className="text-[12px] text-[var(--ink-3)]">No matches</span>}
              </div>
            </div>
            <div className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3">
              <div className="text-[11.5px] font-bold text-[var(--ink-3)]">
                {slug === 'regex-escape' ? 'Escaped Pattern' : slug === 'regex-splitter' ? 'Split Parts' : 'Replace Preview'}
              </div>
              <pre className="mt-1.5 whitespace-pre-wrap font-mono text-[12px]">
                {slug === 'regex-escape'
                  ? input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
                  : slug === 'regex-splitter'
                  ? JSON.stringify(splitParts, null, 2)
                  : replaced}
              </pre>
            </div>
          </div>
        </div>

        <div className="card p-5 space-y-2.5">
          <div className="text-[13.5px] font-extrabold">Ready-made Regex Patterns</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {REGEX_PATTERNS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setRegexPat(p.pattern);
                  setInput(`Sample text containing ${p.sample} and more.`);
                }}
                className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-2.5 text-left hover:bg-[var(--hover)]"
              >
                <div className="text-[12.5px] font-extrabold">{p.name}</div>
                <div className="truncate font-mono text-[11px] text-[var(--ink-3)]">/{p.pattern}/g</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. DIFF CHECKER
  if (slug === 'diff-checker' || slug === 'text-diff' || slug === 'markdown-diff') {
    const aLines = input.split('\n');
    const bLines = input2.split('\n');
    const maxL = Math.max(aLines.length, bLines.length);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="card p-4 space-y-1.5">
            <div className="text-[12.5px] font-extrabold">Original</div>
            <textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[12.5px]" />
          </div>
          <div className="card p-4 space-y-1.5">
            <div className="text-[12.5px] font-extrabold">Modified</div>
            <textarea rows={10} value={input2} onChange={(e) => setInput2(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[12.5px]" />
          </div>
        </div>
        <div className="card overflow-hidden font-mono text-[12px]">
          {Array.from({ length: maxL }, (_, i) => {
            const a = aLines[i] ?? '';
            const b = bLines[i] ?? '';
            const same = a === b;
            return (
              <div key={i} className={`grid grid-cols-2 border-b border-[var(--line-soft)] ${same ? '' : 'bg-[var(--warning-soft)]'}`}>
                <div className={`px-3 py-1.5 border-r border-[var(--line-soft)] ${!same && a ? 'bg-[var(--danger-soft)]' : ''}`}>
                  <span className="me-2 text-[var(--ink-4)]">{i + 1}</span>
                  {a}
                </div>
                <div className={`px-3 py-1.5 ${!same && b ? 'bg-[var(--success-soft)]' : ''}`}>
                  <span className="me-2 text-[var(--ink-4)]">{i + 1}</span>
                  {b}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. JWT DECODER / INSPECTOR / GENERATOR
  if (slug.startsWith('jwt-')) {
    const parts = input.trim().split('.');
    let headerStr = '';
    let payloadStr = '';
    let err = '';
    try {
      if (parts.length >= 2) {
        headerStr = JSON.stringify(JSON.parse(decodeBase64Url(parts[0])), null, 2);
        payloadStr = JSON.stringify(JSON.parse(decodeBase64Url(parts[1])), null, 2);
      } else err = 'JWT must have header.payload.signature format.';
    } catch {
      err = 'Invalid Base64URL JWT payload.';
    }
    return (
      <div className="space-y-4">
        <div className="card p-5 space-y-2">
          <label className="block text-[12.5px] font-bold">
            Encoded JWT Token
            <textarea rows={4} value={input} onChange={(e) => setInput(e.target.value)} className="jk-textarea mt-1 w-full p-3 font-mono text-[12px]" />
          </label>
          {err && <p className="text-[12.5px] font-bold text-[var(--danger)]">{err}</p>}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="card p-4 space-y-2">
            <div className="text-[12.5px] font-extrabold">Header</div>
            <pre className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3 font-mono text-[12px] overflow-auto">{headerStr}</pre>
          </div>
          <div className="card p-4 space-y-2">
            <div className="text-[12.5px] font-extrabold">Payload / Claims</div>
            <pre className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3 font-mono text-[12px] overflow-auto">{payloadStr}</pre>
          </div>
        </div>
      </div>
    );
  }

  // 4. HASH GENERATOR
  if (slug === 'hash-generator') {
    return (
      <div className="space-y-4">
        <div className="card p-5 space-y-2">
          <label className="block text-[12.5px] font-bold">
            Input Text
            <textarea rows={4} value={input} onChange={(e) => setInput(e.target.value)} className="jk-textarea mt-1 w-full p-3 font-mono text-[13px]" />
          </label>
        </div>
        <div className="card divide-y divide-[var(--line-soft)]">
          {Object.entries(hashes).map(([algo, val]) => (
            <div key={algo} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-extrabold text-[var(--ink-3)]">{algo}</div>
                <div className="mt-0.5 break-all font-mono text-[12.5px] font-bold">{val}</div>
              </div>
              <button type="button" onClick={() => copy(val)} className="jk-btn text-[12px]">
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 5. UUID / NANOID GENERATOR
  if (slug === 'uuid-generator' || slug === 'nanoid-generator') {
    return (
      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[12.5px] font-bold">
            Count
            <input type="number" min={1} max={100} value={idCount} onChange={(e) => setIdCount(Number(e.target.value) || 8)} className="jk-input w-20 px-2.5 py-1" />
          </label>
          <button type="button" onClick={regenIds} className="jk-btn jk-btn-primary">
            <RefreshCw className="size-4" /> Regenerate
          </button>
          <button type="button" onClick={() => copy(ids.join('\n'))} className="jk-btn">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy All
          </button>
        </div>
        <div className="divide-y divide-[var(--line-soft)] rounded-[8px] border border-[var(--edge)] bg-[var(--paper)]">
          {ids.map((id, idx) => (
            <div key={idx} className="flex items-center justify-between px-3.5 py-2 font-mono text-[13px] font-bold">
              <span>{id}</span>
              <button type="button" onClick={() => copy(id)} className="text-[11px] font-sans font-bold text-[var(--ink-3)] hover:text-[var(--ink)]">
                Copy
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 6. CHMOD CALCULATOR
  if (slug === 'chmod-calculator') {
    const oct = [0, 3, 6].map((o) => (perms[o] ? 4 : 0) + (perms[o + 1] ? 2 : 0) + (perms[o + 2] ? 1 : 0)).join('');
    const sym = perms.map((p, i) => (p ? ['r', 'w', 'x'][i % 3] : '-')).join('');
    return (
      <div className="card p-6 space-y-5 max-w-xl">
        <div className="flex items-center gap-4 rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-4 font-mono">
          <div><div className="text-[11px] text-[var(--ink-3)]">Octal</div><div className="text-[28px] font-black">{oct}</div></div>
          <div className="ms-4"><div className="text-[11px] text-[var(--ink-3)]">Symbolic</div><div className="text-[22px] font-bold">-{sym}</div></div>
          <button type="button" onClick={() => copy(`chmod ${oct} filename`)} className="jk-btn ms-auto text-[12px]">Copy chmod {oct}</button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {['Owner', 'Group', 'Public'].map((grp, gIdx) => (
            <div key={grp} className="space-y-2 rounded-[8px] border border-[var(--edge)] p-3">
              <div className="text-[13px] font-extrabold">{grp}</div>
              {['Read (4)', 'Write (2)', 'Execute (1)'].map((lbl, bIdx) => {
                const idx = gIdx * 3 + bIdx;
                return (
                  <label key={lbl} className="flex items-center gap-2 text-[12.5px] font-semibold">
                    <input
                      type="checkbox"
                      checked={perms[idx]}
                      onChange={(e) => setPerms((p) => p.map((v, i) => (i === idx ? e.target.checked : v)))}
                    />
                    {lbl}
                  </label>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 7. SUBNET / CIDR / IP CALCULATOR
  if (['subnet-calculator', 'cidr-splitter', 'ip-range-to-cidr', 'ipv6-calculator', 'ip-converter'].includes(slug)) {
    const [ipStr, prefixStr] = cidr.split('/');
    const prefix = Math.max(0, Math.min(32, parseInt(prefixStr || '24', 10) || 24));
    const ipInt = ipToInt(ipStr || '192.168.1.42');
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const hosts = prefix >= 31 ? Math.pow(2, 32 - prefix) : Math.max(0, Math.pow(2, 32 - prefix) - 2);
    return (
      <div className="card p-6 space-y-4 max-w-2xl">
        <label className="block text-[13px] font-bold">
          IPv4 / CIDR
          <input value={cidr} onChange={(e) => setCidr(e.target.value)} className="jk-input mt-1 w-full px-3 py-2 font-mono" />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ['Network Address', intToIp(network)],
            ['Broadcast Address', intToIp(broadcast)],
            ['Subnet Mask', intToIp(mask)],
            ['Usable Hosts', hosts.toLocaleString('en-US')],
            ['First Host', intToIp(network + 1)],
            ['Last Host', intToIp(broadcast - 1)],
            ['Integer Value', String(ipInt)],
            ['Hex', '0x' + ipInt.toString(16).padStart(8, '0')],
            ['Binary', ipInt.toString(2).padStart(32, '0')],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">{k}</div>
              <div className="mt-1 break-all font-mono text-[13px] font-extrabold">{v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 8. CRON HELPER
  if (slug === 'cron-helper') {
    const parts = cron.trim().split(/\s+/);
    const labels = ['Minute (0-59)', 'Hour (0-23)', 'Day of Month (1-31)', 'Month (1-12)', 'Day of Week (0-6)'];
    return (
      <div className="card p-6 space-y-4 max-w-2xl">
        <label className="block text-[13px] font-bold">
          Cron Expression
          <input value={cron} onChange={(e) => setCron(e.target.value)} className="jk-input mt-1 w-full px-3 py-2 font-mono text-[16px]" />
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {labels.map((l, i) => (
            <div key={l} className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3 text-center">
              <div className="font-mono text-[18px] font-black">{parts[i] || '*'}</div>
              <div className="mt-1 text-[10.5px] font-bold text-[var(--ink-3)]">{l}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['Every 5 min', '*/5 * * * *'],
            ['Hourly', '0 * * * *'],
            ['Daily midnight', '0 0 * * *'],
            ['Weekdays 9am', '0 9 * * 1-5'],
            ['Monthly 1st', '0 0 1 * *'],
          ].map(([lbl, exp]) => (
            <button key={lbl} type="button" onClick={() => setCron(exp)} className="jk-btn text-[12px]">
              {lbl}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 9. PLAYGROUNDS (HTML/CSS/JS)
  if (slug.endsWith('-playground')) {
    const runJs = () => {
      const logs: string[] = [];
      try {
        const fn = new Function('console', playCode);
        fn({
          log: (...args: unknown[]) => logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
          error: (...args: unknown[]) => logs.push('ERR: ' + args.join(' ')),
        });
      } catch (e) {
        logs.push('Error: ' + (e instanceof Error ? e.message : String(e)));
      }
      setJsLogs(logs);
    };
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold">Code</span>
            {slug === 'javascript-playground' && (
              <button type="button" onClick={runJs} className="jk-btn jk-btn-primary text-[12px]">
                <Play className="size-3.5" /> Run JS
              </button>
            )}
          </div>
          <textarea rows={14} value={playCode} onChange={(e) => setPlayCode(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[12.5px]" />
        </div>
        <div className="card overflow-hidden p-4 space-y-2">
          <div className="text-[12.5px] font-extrabold">Live Output</div>
          {slug === 'javascript-playground' ? (
            <pre className="min-h-[280px] rounded-[6px] border border-[var(--edge)] bg-[#181715] p-3 font-mono text-[12.5px] text-[#f5f2ea]">
              {jsLogs.length ? jsLogs.join('\n') : 'Click "Run JS" to see console output.'}
            </pre>
          ) : (
            <iframe
              title="Sandbox Preview"
              sandbox="allow-scripts"
              srcDoc={slug === 'css-playground' ? `<style>${playCode}</style><div class="box">Styled Preview Box</div>` : playCode}
              className="h-[320px] w-full rounded-[6px] border border-[var(--edge)] bg-white"
            />
          )}
        </div>
      </div>
    );
  }

  // 10. REFERENCES (HTTP Status, Headers, MIME, Git, ASCII)
  if (['http-status', 'http-headers-reference', 'mime-lookup', 'git-commands', 'ascii-table'].includes(slug)) {
    const rows =
      slug === 'http-status'
        ? HTTP_STATUSES.map(([c, n, d]) => [String(c), n, d])
        : slug === 'mime-lookup'
        ? MIME_TYPES.map(([ext, m]) => [ext, m, 'Standard MIME mapping'])
        : slug === 'git-commands'
        ? GIT_CMDS.map(([cmd, d]) => [cmd, d, 'Git CLI'])
        : slug === 'ascii-table'
        ? Array.from({ length: 95 }, (_, i) => {
            const c = i + 32;
            return [String(c), '0x' + c.toString(16).toUpperCase(), String.fromCharCode(c)];
          })
        : [
            ['Content-Type', 'Media type of request/response body', 'Representation'],
            ['Authorization', 'Credentials for authenticating client', 'Security'],
            ['Cache-Control', 'Caching directives for browsers/CDNs', 'Caching'],
            ['Content-Security-Policy', 'Allowed origins for scripts/styles', 'Security'],
            ['Access-Control-Allow-Origin', 'CORS allowed origin header', 'CORS'],
            ['Accept-Encoding', 'Supported compression (gzip, br)', 'Negotiation'],
          ];
    const q = refFilter.toLowerCase();
    const filtered = rows.filter((r) => r.some((c) => c.toLowerCase().includes(q)));
    return (
      <div className="card p-5 space-y-4">
        <input value={refFilter} onChange={(e) => setRefFilter(e.target.value)} placeholder="Search reference..." className="jk-input w-full max-w-sm px-3 py-2" />
        <div className="divide-y divide-[var(--line-soft)] rounded-[8px] border border-[var(--edge)]">
          {filtered.map((r, i) => (
            <div key={i} className="grid grid-cols-1 gap-1 px-4 py-2.5 sm:grid-cols-[180px_1fr_160px] text-[13px]">
              <span className="font-mono font-extrabold">{r[0]}</span>
              <span className="text-[var(--ink-2)]">{r[1]}</span>
              <span className="text-[11.5px] text-[var(--ink-3)]">{r[2]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 11. KEYBOARD / USER-AGENT / BROWSER INFO
  if (slug === 'keyboard-tester' || slug === 'user-agent' || slug === 'browser-info') {
    const nav = navInfo;
    return (
      <div className="card p-6 space-y-4 max-w-2xl">
        {slug === 'keyboard-tester' ? (
          <div className="space-y-3 text-center py-6">
            <p className="text-[14px] font-bold text-[var(--ink-3)]">Press any key on your keyboard</p>
            {lastKey ? (
              <div className="space-y-3">
                <div className="inline-block rounded-[12px] border-2 border-[var(--ink)] bg-[var(--yellow)] px-8 py-4 font-mono text-[36px] font-black text-[#111]">
                  {lastKey.key === ' ' ? 'Space' : lastKey.key}
                </div>
                <div className="flex justify-center gap-3 font-mono text-[13px]">
                  <span>code: <strong>{lastKey.code}</strong></span>
                  <span>keyCode: <strong>{lastKey.keyCode}</strong></span>
                </div>
              </div>
            ) : (
              <div className="font-mono text-[24px] text-[var(--ink-4)]">Waiting for keypress...</div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              ['User Agent', nav?.ua || '—'],
              ['Platform', nav?.platform || '—'],
              ['Language', nav?.language || '—'],
              ['CPU Cores', nav ? String(nav.cores) : '—'],
              ['Online', nav ? String(nav.online) : '—'],
              ['Viewport', nav?.vp || '—'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3">
                <div className="text-[11px] font-bold text-[var(--ink-3)]">{k}</div>
                <div className="mt-1 break-all font-mono text-[12.5px] font-bold">{v}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 12. HTTP CLIENT / CURL / FETCH / AXIOS / HTTPIE GENERATOR
  if (['http-client', 'curl-converter', 'curl-generator', 'fetch-generator', 'axios-generator', 'httpie-generator'].includes(slug)) {
    const generated =
      slug === 'fetch-generator'
        ? `const res = await fetch('${httpUrl}', {\n  method: '${httpMethod}',\n  headers: { 'Content-Type': 'application/json' },\n  ${httpMethod !== 'GET' ? `body: JSON.stringify(${httpBody}),\n` : ''}});\nconst data = await res.json();`
        : slug === 'axios-generator'
        ? `import axios from 'axios';\nconst { data } = await axios({\n  method: '${httpMethod.toLowerCase()}',\n  url: '${httpUrl}',\n  ${httpMethod !== 'GET' ? `data: ${httpBody},\n` : ''}});`
        : slug === 'httpie-generator'
        ? `http ${httpMethod} '${httpUrl}' Content-Type:application/json <<< '${httpBody}'`
        : `curl -X ${httpMethod} '${httpUrl}' \\\n  -H 'Content-Type: application/json'${httpMethod !== 'GET' ? ` \\\n  -d '${httpBody}'` : ''}`;
    return (
      <div className="card p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[120px_1fr]">
          <select value={httpMethod} onChange={(e) => setHttpMethod(e.target.value)} className="jk-select px-3 py-2 font-bold">
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => <option key={m}>{m}</option>)}
          </select>
          <input value={httpUrl} onChange={(e) => setHttpUrl(e.target.value)} className="jk-input px-3 py-2 font-mono" />
        </div>
        {httpMethod !== 'GET' && (
          <textarea rows={3} value={httpBody} onChange={(e) => setHttpBody(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[12.5px]" />
        )}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold">Generated Code</span>
            <button type="button" onClick={() => copy(generated)} className="jk-btn text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
            </button>
          </div>
          <pre className="overflow-auto rounded-[8px] border border-[var(--edge)] bg-[#181715] p-4 font-mono text-[12.5px] text-[#f5f2ea]">
            {generated}
          </pre>
        </div>
      </div>
    );
  }

  // 13. UNIVERSAL ENCODER / DECODER / FORMATTER / URL / GIT / SEMVER TRANSFORMER
  const transformed = useMemo(() => {
    try {
      if (slug === 'base64') return btoa(unescape(encodeURIComponent(input)));
      if (slug === 'base64-decode') return decodeURIComponent(escape(atob(input.trim())));
      if (slug === 'base32-encoder') return base32Encode(input);
      if (slug === 'hex-encoder') return Array.from(new TextEncoder().encode(input), (b) => b.toString(16).padStart(2, '0')).join(' ');
      if (slug === 'hex-decoder') {
        const bytes = input.trim().split(/[\s,]+/).map((h) => parseInt(h, 16));
        return new TextDecoder().decode(new Uint8Array(bytes));
      }
      if (slug === 'binary-converter') {
        if (/^[01\s]+$/.test(input.trim())) {
          return input.trim().split(/\s+/).map((b) => String.fromCharCode(parseInt(b, 2))).join('');
        }
        return Array.from(input, (c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
      }
      if (slug === 'ascii-converter') return Array.from(input, (c) => c.charCodeAt(0)).join(' ');
      if (slug === 'octal-converter') return Array.from(input, (c) => c.charCodeAt(0).toString(8).padStart(3, '0')).join(' ');
      if (slug === 'unicode-converter' || slug === 'code-point-converter' || slug === 'unicode-inspector') {
        return Array.from(input).map((c) => `${c} → U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`).join('\n');
      }
      if (slug === 'rot13') return input.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c.charCodeAt(0) + 13) ? c.charCodeAt(0) + 13 : c.charCodeAt(0) - 13));
      if (slug === 'morse-code') {
        if (/^[.\-/\s]+$/.test(input.trim())) {
          return input.trim().split(/\s+/).map((t) => MORSE_REV[t] || '').join('');
        }
        return input.toUpperCase().split('').map((c) => MORSE_MAP[c] || c).join(' ');
      }
      if (slug === 'url-encoder') return encodeURIComponent(input);
      if (slug === 'url-decoder') return decodeURIComponent(input);
      if (slug === 'url-cleaner' || slug === 'utm-cleaner') {
        const u = new URL(input.trim());
        [...u.searchParams.keys()].forEach((k) => {
          if (/^(utm_|fbclid|gclid|mc_|ref$|yclid|msclkid)/i.test(k)) u.searchParams.delete(k);
        });
        return u.toString();
      }
      if (slug === 'url-parser' || slug === 'query-string-parser' || slug === 'github-url-parser' || slug === 'utm-builder' || slug === 'query-string-builder') {
        const u = new URL(input.trim());
        return JSON.stringify(
          {
            origin: u.origin,
            host: u.host,
            pathname: u.pathname,
            hash: u.hash,
            params: Object.fromEntries(u.searchParams.entries()),
          },
          null,
          2
        );
      }
      if (slug === 'html-entities') return input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
      if (slug === 'html-decode') {
        const map: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'" };
        return input.replace(/&(amp|lt|gt|quot|#x27|#39);/g, (m) => map[m] || m);
      }
      if (slug === 'sql-formatter') {
        return input
          .replace(/\s+/g, ' ')
          .replace(/\b(SELECT|FROM|WHERE|JOIN|LEFT JOIN|INNER JOIN|GROUP BY|ORDER BY|HAVING|LIMIT|INSERT INTO|VALUES|UPDATE|SET)\b/gi, (m) => `\n${m.toUpperCase()}`)
          .trim();
      }
      if (slug === 'sql-minifier' || slug === 'html-minifier' || slug === 'css-minifier') {
        return input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};:,>])\s*/g, '$1').trim();
      }
      if (slug === 'sql-in-clause') {
        const items = input.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
        return `IN (${items.map((x) => (isNaN(Number(x)) ? `'${x.replace(/'/g, "''")}'` : x)).join(', ')})`;
      }
      if (slug === 'sql-insert-generator') {
        const lines = input.split('\n').filter(Boolean);
        return lines.map((l, i) => `INSERT INTO items (id, value) VALUES (${i + 1}, '${l.replace(/'/g, "''")}');`).join('\n');
      }
      if (slug === 'xml-formatter' || slug === 'html-formatter' || slug === 'xml-validator') {
        let pad = 0;
        return input
          .replace(/(>)(<)(\/*)/g, '$1\n$2$3')
          .split('\n')
          .map((line) => {
            const t = line.trim();
            if (t.startsWith('</')) pad = Math.max(0, pad - 1);
            const res = '  '.repeat(pad) + t;
            if (t.startsWith('<') && !t.startsWith('</') && !t.endsWith('/>') && !t.includes('</')) pad++;
            return res;
          })
          .join('\n');
      }
      if (slug === 'css-formatter') {
        return input.replace(/\s*\{\s*/g, ' {\n  ').replace(/;\s*/g, ';\n  ').replace(/\s*\}\s*/g, '\n}\n').replace(/  \n\}/g, '}').trim();
      }
      if (slug === 'gitignore-generator') {
        return `# Dependencies\nnode_modules/\n.pnp\n\n# Builds\ndist/\nbuild/\n.next/\nout/\n\n# Env & OS\n.env*.local\n.DS_Store\nThumbs.db\n*.log`;
      }
      if (slug === 'conventional-commit') {
        return `feat(core): ${input.trim().toLowerCase().slice(0, 68)}`;
      }
      if (slug === 'git-branch-name') {
        return `feat/${input.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
      }
      if (slug === 'semver-calculator' || slug === 'semver-parser') {
        const m = input.match(/(\d+)\.(\d+)\.(\d+)/);
        const [maj, min, pat] = m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [1, 2, 3];
        return `Current: ${maj}.${min}.${pat}\nNext Patch: ${maj}.${min}.${pat + 1}\nNext Minor: ${maj}.${min + 1}.0\nNext Major: ${maj + 1}.0.0`;
      }
      return input;
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : 'Unable to convert input'}`;
    }
  }, [slug, input]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="card p-4 space-y-2">
        <div className="text-[12.5px] font-extrabold text-[var(--ink-2)]">Input</div>
        <textarea rows={12} value={input} onChange={(e) => setInput(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[13px]" />
      </div>
      <div className="card p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] font-extrabold text-[var(--ink-2)]">Output</span>
          <button type="button" onClick={() => copy(transformed)} className="jk-btn text-[12px]">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
          </button>
        </div>
        <textarea readOnly rows={12} value={transformed} className="jk-textarea w-full p-3 font-mono text-[13px]" />
      </div>
    </div>
  );
}
