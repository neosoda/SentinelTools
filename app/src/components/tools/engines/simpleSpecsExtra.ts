// Extra spec-driven tools (browserytools parity batch). Multi-line bodies only.
import * as S from '@/lib/simple';
import { WORDS5 } from '@/lib/words5';
import { RATES_USD, RATE_NOTE, ELEMENTS, EMOJIS, MODELS, PRICE_NOTE } from '@/lib/tables';

export type Val = Record<string, string>;
export type Row = [string, string];
export interface Out { rows?: Row[]; text?: string; error?: string; blob?: { blob: Blob; name: string } }
export interface Field { id: string; label: string; def?: string; ph?: string; type?: 'text' | 'number' | 'textarea' | 'select'; options?: string[] }
export interface Spec {
  fields?: Field[];
  textInput?: { label?: string; def?: string; rows?: number };
  fileInput?: { label?: string; accept?: string; multiple?: boolean };
  run: (v: Val, text: string, files: File[]) => Out | Promise<Out>;
}

const err = (m: string): Out => ({ error: m });

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  const b = new Uint32Array(a.length);
  crypto.getRandomValues(b);
  for (let i = a.length - 1; i > 0; i--) {
    const j = b[i] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function lineDiff(a: string, b: string): string {
  const A = a.split('\n'), B = b.split('\n');
  const out: string[] = [];
  const max = Math.max(A.length, B.length);
  for (let i = 0; i < max; i++) {
    const x = A[i], y = B[i];
    if (x === y) out.push('  ' + (x ?? ''));
    else {
      if (x !== undefined) out.push('- ' + x);
      if (y !== undefined) out.push('+ ' + y);
    }
  }
  return out.join('\n');
}

function parseSrt(text: string): { start: string; end: string; text: string }[] {
  const blocks = text.replace(/\r/g, '').split(/\n\n+/);
  const out: { start: string; end: string; text: string }[] = [];
  for (const b of blocks) {
    const lines = b.split('\n').filter((l) => l.trim() !== '');
    if (!lines.length) continue;
    let i = 0;
    if (/^\d+$/.test(lines[0].trim())) i = 1;
    const time = lines[i] ?? '';
    const m = time.match(/(\d+:\d+:\d+,\d+)\s*-->\s*(\d+:\d+:\d+,\d+)/);
    out.push({ start: m?.[1] ?? '', end: m?.[2] ?? '', text: lines.slice(i + 1).join('\n') });
  }
  return out;
}

export const SIMPLE_SPECS_EXTRA: Record<string, Spec> = {
  'currency-converter': {
    fields: [
      { id: 'amount', label: 'Amount', type: 'number', def: '100' },
      { id: 'from', label: 'From', type: 'select', options: Object.keys(RATES_USD), def: 'USD' },
      { id: 'to', label: 'To', type: 'select', options: Object.keys(RATES_USD), def: 'EUR' },
    ],
    run: (v) => {
      const amt = parseFloat(v.amount);
      const from = RATES_USD[v.from], to = RATES_USD[v.to];
      if (!Number.isFinite(amt) || !from || !to) return err('Invalid input');
      const usd = amt / from;
      const res = usd * to;
      return { rows: [['Result', `${res.toFixed(2)} ${v.to}`], ['Rate', `1 ${v.from} = ${(to / from).toFixed(4)} ${v.to}`], ['Note', RATE_NOTE]] };
    },
  },
  'wordle-solver': {
    fields: [
      { id: 'pattern', label: 'Pattern (letters known, . or _ for unknown)', def: '..a..' },
      { id: 'exclude', label: 'Letters NOT in word (optional)', def: '' },
      { id: 'include', label: 'Letters that ARE in word (optional)', def: '' },
    ],
    run: (v) => {
      const pat = v.pattern.toLowerCase().replace(/[^a-z_.]/g, '').padEnd(5, '.').slice(0, 5);
      const excl = new Set(v.exclude.toLowerCase().replace(/[^a-z]/g, '').split(''));
      const incl = v.include.toLowerCase().replace(/[^a-z]/g, '');
      const re = new RegExp('^' + pat.replace(/[.]/g, '[a-z]').replace(/_/g, '[a-z]') + '$');
      const matches = WORDS5.filter((w) => {
        if (!re.test(w)) return false;
        if ([...w].some((c) => excl.has(c))) return false;
        if (incl && ![...incl].every((c) => w.includes(c))) return false;
        return true;
      });
      return { text: matches.slice(0, 200).join(' '), rows: [['Matches', String(matches.length)]] };
    },
  },
  'anagram-solver': {
    fields: [{ id: 'letters', label: 'Letters', def: 'aelrt' }],
    run: (v) => {
      const letters = v.letters.toLowerCase().replace(/[^a-z]/g, '');
      if (letters.length < 3) return err('Enter at least 3 letters');
      const sorted = (s: string) => [...s].sort().join('');
      const target = sorted(letters);
      const matches = WORDS5.filter((w) => w.length >= 3 && w.length <= letters.length && sorted(w) === target.slice(0, w.length) && target.startsWith(sorted(w)));
      const exact = WORDS5.filter((w) => sorted(w) === target);
      return { text: exact.join(' ') || '(no exact anagram — partial: ' + matches.slice(0, 50).join(' ') + ')', rows: [['Exact anagrams', String(exact.length)], ['Partial', String(matches.length)]] };
    },
  },
  'group-maker': {
    textInput: { label: 'Names (one per line)', def: 'Alice\nBob\nCarol\nDavid\nEmma\nFrank\nGrace\nHeidi' },
    fields: [{ id: 'size', label: 'Group size', type: 'number', def: '3' }],
    run: (v, t) => {
      const names = t.split('\n').map((x) => x.trim()).filter(Boolean);
      const size = Math.max(1, parseInt(v.size, 10) || 1);
      const shuffled = shuffle(names);
      const groups: string[] = [];
      for (let i = 0; i < shuffled.length; i += size) groups.push(`Group ${groups.length + 1}: ${shuffled.slice(i, i + size).join(', ')}`);
      return { text: groups.join('\n\n'), rows: [['People', String(names.length)], ['Groups', String(groups.length)]] };
    },
  },
  'bingo-card-generator': {
    fields: [{ id: 'free', label: 'Free center cell', type: 'select', options: ['yes', 'no'], def: 'yes' }],
    run: (v) => {
      const cols = ['B', 'I', 'N', 'G', 'O'];
      const ranges: [number, number][] = [[1, 15], [16, 30], [31, 45], [46, 60], [61, 75]];
      const rows: Row[] = [];
      let card = '';
      for (let c = 0; c < 5; c++) {
        const nums: number[] = [];
        const used = new Set<number>();
        while (nums.length < 5) {
          const b = new Uint32Array(1);
          crypto.getRandomValues(b);
          const n = ranges[c][0] + (b[0] % (ranges[c][1] - ranges[c][0] + 1));
          if (!used.has(n)) { used.add(n); nums.push(n); }
        }
        const line = nums.map((n, r) => (c === 2 && r === 2 && v.free === 'yes' ? 'FREE' : String(n)));
        card += cols[c] + ': ' + line.join('  ') + '\n';
        rows.push([cols[c], line.join('  ')]);
      }
      return { text: card, rows };
    },
  },
  'periodic-table': {
    fields: [
      { id: 'q', label: 'Atomic number, symbol or name', def: '26' },
      { id: 'all', label: 'List all 118', type: 'select', options: ['no', 'yes'], def: 'no' },
    ],
    run: (v) => {
      if (v.all === 'yes') {
        return { text: ELEMENTS.map((e) => `${e.z} ${e.symbol} ${e.name} (${e.mass})`).join('\n') };
      }
      const q = v.q.trim().toLowerCase();
      const el = ELEMENTS.find((e) => String(e.z) === q || e.symbol.toLowerCase() === q || e.name.toLowerCase() === q);
      if (!el) return err('Element not found');
      return { rows: [['Atomic number', String(el.z)], ['Symbol', el.symbol], ['Name', el.name], ['Atomic mass', String(el.mass)], ['Group', String(el.group)], ['Period', String(el.period)]] };
    },
  },
  'emoji-picker': {
    fields: [{ id: 'q', label: 'Search keyword', def: 'fire' }],
    run: (v) => {
      const q = v.q.trim().toLowerCase();
      const matches = EMOJIS.filter((x) => !q || x.k.includes(q)).slice(0, 40);
      return { text: matches.map((x) => x.e).join(' '), rows: [['Matches', String(matches.length)]] };
    },
  },
  'prompt-library': {
    fields: [{
      id: 'p', label: 'Prompt', type: 'select', def: 'code-review',
      options: ['code-review', 'explain-like-im-5', 'debug', 'refactor', 'write-tests', 'security-audit', 'summarize-pr', 'translate'],
    }],
    run: (v) => {
      const prompts: Record<string, string> = {
        'code-review': 'Review this code for bugs, security issues and readability. List concrete findings with file:line and a suggested fix for each.',
        'explain-like-im-5': 'Explain this topic as if I were 5 years old: simple words, a short analogy, and one example.',
        'debug': 'Here is an error message and the relevant code. Give me the 3 most likely root causes, how to verify each, and the smallest fix.',
        'refactor': 'Refactor this code to be clearer and simpler without changing behavior. Explain each change in one line.',
        'write-tests': 'Write a focused test suite for this function covering happy path, edge cases and invalid input. Use the project test framework.',
        'security-audit': 'Audit this code for OWASP Top 10 issues. For each finding: severity, exploit scenario, and remediation.',
        'summarize-pr': 'Summarize this pull request: what changed, why, risks, and what to check first in review.',
        'translate': 'Translate the following text to French, keeping tone and formatting (markdown and code blocks unchanged).',
      };
      return { text: prompts[v.p] ?? '' };
    },
  },
  'mcp-config-generator': {
    fields: [
      { id: 'name', label: 'Server name', def: 'filesystem' },
      { id: 'cmd', label: 'Command', def: 'npx' },
      { id: 'args', label: 'Arguments (space separated)', def: '-y @modelcontextprotocol/server-filesystem /data' },
      { id: 'env', label: 'Env (KEY=VALUE, comma separated)', def: '' },
    ],
    run: (v) => {
      const env: Record<string, string> = {};
      for (const kv of v.env.split(',')) {
        const i = kv.indexOf('=');
        if (i > 0) env[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
      }
      const server: Record<string, unknown> = { command: v.cmd || 'npx', args: v.args.split(/\s+/).filter(Boolean) };
      if (Object.keys(env).length) server.env = env;
      const cfg = { mcpServers: { [v.name || 'server']: server } };
      return { text: JSON.stringify(cfg, null, 2) };
    },
  },
  'ai-instruction-diff': {
    fields: [
      { id: 'a', label: 'Instruction A', def: 'Be concise.\nUse bullet points.\nAnswer in English.' },
      { id: 'b', label: 'Instruction B', def: 'Be concise.\nUse numbered lists.\nAnswer in French.' },
    ],
    run: (v) => ({ text: lineDiff(v.a, v.b) }),
  },
  'ai-cost-calculator': {
    fields: [
      { id: 'model', label: 'Model', type: 'select', options: MODELS.map((m) => m.id), def: 'gpt-4o' },
      { id: 'inTok', label: 'Input tokens', type: 'number', def: '1000000' },
      { id: 'outTok', label: 'Output tokens', type: 'number', def: '200000' },
      { id: 'calls', label: 'Calls per month', type: 'number', def: '1000' },
    ],
    run: (v) => {
      const m = MODELS.find((x) => x.id === v.model);
      if (!m) return err('Unknown model');
      const inT = parseFloat(v.inTok) || 0;
      const outT = parseFloat(v.outTok) || 0;
      const calls = parseFloat(v.calls) || 1;
      const perCall = (inT * m.inPrice + outT * m.outPrice) / 1e6;
      return { rows: [['Cost per call', '$' + perCall.toFixed(4)], ['Monthly cost', '$' + (perCall * calls).toFixed(2)], ['Note', PRICE_NOTE]] };
    },
  },
  'context-window': {
    fields: [{ id: 'model', label: 'Model', type: 'select', options: MODELS.map((m) => m.id), def: 'gemini-2.5-pro' }],
    run: (v) => {
      const m = MODELS.find((x) => x.id === v.model);
      if (!m) return err('Unknown model');
      return { rows: [['Model', m.id], ['Context window', m.ctx.toLocaleString('en-US') + ' tokens'], ['Input price', '$' + m.inPrice + ' / 1M'], ['Output price', '$' + m.outPrice + ' / 1M'], ['Note', m.note]] };
    },
  },
  'model-comparison': {
    fields: [
      { id: 'a', label: 'Model A', type: 'select', options: MODELS.map((m) => m.id), def: 'gpt-4o' },
      { id: 'b', label: 'Model B', type: 'select', options: MODELS.map((m) => m.id), def: 'claude-sonnet-4' },
    ],
    run: (v) => {
      const a = MODELS.find((x) => x.id === v.a);
      const b = MODELS.find((x) => x.id === v.b);
      if (!a || !b) return err('Unknown model');
      return { rows: [['', a.id + ' vs ' + b.id], ['Context', a.ctx.toLocaleString('en-US') + ' vs ' + b.ctx.toLocaleString('en-US')], ['Input $/1M', a.inPrice + ' vs ' + b.inPrice], ['Output $/1M', a.outPrice + ' vs ' + b.outPrice], ['Notes', a.note + ' | ' + b.note]] };
    },
  },
  'subtitle-studio': {
    textInput: { label: 'SRT content', rows: 10, def: '1\n00:00:01,000 --> 00:00:04,000\nHello world\n\n2\n00:00:05,000 --> 00:00:08,000\nSecond subtitle line' },
    run: (v, t) => {
      const subs = parseSrt(t);
      const rows: Row[] = subs.slice(0, 50).map((s, i) => ['# ' + (i + 1) + '  ' + s.start + ' -> ' + s.end, s.text.replace(/\n/g, ' / ')]);
      const cleaned = subs.map((s, i) => (i + 1) + '\n' + s.start + ' --> ' + s.end + '\n' + s.text).join('\n\n');
      const all: Row[] = rows.concat([['Subtitles', String(subs.length)]]);
      return { text: cleaned, rows: all };
    },
  },
  'chart-maker': {
    textInput: { label: 'Data: label,value per line', rows: 8, def: 'Jan,12\nFeb,19\nMar,7\nApr,23\nMay,15' },
    fields: [{ id: 'type', label: 'Chart type', type: 'select', options: ['bar', 'line'], def: 'bar' }],
    run: (v, t) => {
      const pairs = t.split('\n').map((l) => l.split(',')).filter((p) => p.length >= 2 && p[1].trim() !== '');
      const data = pairs.map((p) => ({ label: p[0].trim(), value: parseFloat(p[1]) || 0 }));
      if (!data.length) return err('No data');
      const W = 640, H = 360, pad = 40;
      const max = Math.max(...data.map((d) => d.value), 1);
      const bw = (W - pad * 2) / data.length;
      let shapes = '';
      data.forEach((d, i) => {
        const h = (d.value / max) * (H - pad * 2);
        const x = pad + i * bw + bw * 0.15;
        const y = H - pad - h;
        const w = bw * 0.7;
        if (v.type === 'bar') {
          shapes += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#7f8fd0" rx="3"/>';
        }
        shapes += '<text x="' + (x + w / 2) + '" y="' + (H - pad + 16) + '" font-size="11" text-anchor="middle" fill="#666">' + d.label + '</text>';
        shapes += '<text x="' + (x + w / 2) + '" y="' + (y - 5) + '" font-size="11" text-anchor="middle" fill="#333">' + d.value + '</text>';
        if (v.type === 'line') shapes += '<circle cx="' + (x + w / 2) + '" cy="' + y + '" r="4" fill="#d08f86"/>';
      });
      if (v.type === 'line') {
        const pts = data.map((d, i) => (pad + i * bw + bw * 0.5) + ',' + (H - pad - (d.value / max) * (H - pad * 2))).join(' ');
        shapes = '<polyline points="' + pts + '" fill="none" stroke="#d08f86" stroke-width="2.5"/>' + shapes;
      }
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="#fff"/>' + shapes + '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#999"/></svg>';
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      return { blob: { blob, name: 'chart.svg' }, rows: [['Points', String(data.length)], ['Max', String(max)]] };
    },
  },
  'airgap-transfer': {
    textInput: { label: 'Data to encode (text)', rows: 6, def: '{"wifi":"MyNetwork","password":"secret123"}' },
    fields: [{ id: 'chunk', label: 'Chunk size (chars)', type: 'number', def: '400' }],
    run: async (v, t) => {
      const QRCode = (await import('qrcode')).default;
      const JSZip = (await import('jszip')).default;
      const size = Math.max(50, parseInt(v.chunk, 10) || 400);
      const chunks: string[] = [];
      for (let i = 0; i < t.length; i += size) chunks.push(t.slice(i, i + size));
      if (!chunks.length) chunks.push('');
      const zip = new JSZip();
      for (let i = 0; i < chunks.length; i++) {
        const payload = 'SENTINEL:' + (i + 1) + '/' + chunks.length + ':' + chunks[i];
        const dataUrl = await QRCode.toDataURL(payload, { margin: 1, width: 320 });
        const bin = atob(dataUrl.split(',')[1]);
        const bytes = new Uint8Array(bin.length);
        for (let j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
        zip.file('chunk-' + String(i + 1).padStart(3, '0') + '-of-' + chunks.length + '.png', bytes);
      }
      const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
      return { blob: { blob, name: 'airgap-qr-chunks.zip' }, rows: [['Chunks', String(chunks.length)], ['Total chars', String(t.length)]] };
    },
  },
  'photo-collage': {
    fileInput: { label: 'Images (grid order)', accept: 'image/*', multiple: true },
    fields: [{ id: 'cols', label: 'Columns', type: 'number', def: '2' }],
    run: async (v, t, files) => {
      if (files.length < 2) return err('Add at least 2 images');
      const cols = Math.max(1, Math.min(6, parseInt(v.cols, 10) || 2));
      const cell = 300;
      const rows = Math.ceil(files.length / cols);
      const canvas = document.createElement('canvas');
      canvas.width = cols * cell;
      canvas.height = rows * cell;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < files.length; i++) {
        const bmp = await createImageBitmap(files[i]);
        const scale = Math.max(cell / bmp.width, cell / bmp.height);
        const w = bmp.width * scale;
        const h = bmp.height * scale;
        ctx.drawImage(bmp, (i % cols) * cell + (cell - w) / 2, Math.floor(i / cols) * cell + (cell - h) / 2, w, h);
      }
      const blob = await S.canvasToPng(canvas);
      return { blob: { blob, name: 'collage.png' }, rows: [['Images', String(files.length)], ['Grid', cols + 'x' + rows]] };
    },
  },
  'notepad': {
    textInput: { label: 'Note (saved locally in this browser)', rows: 12, def: '' },
    run: (v, t) => {
      try { localStorage.setItem('sentinelstudio_notepad', t); } catch { /* empty */ }
      const words = (t.match(/\S+/g) ?? []).length;
      return { rows: [['Saved', new Date().toLocaleTimeString('en-US')], ['Characters', String(t.length)], ['Words', String(words)]] };
    },
  },
  'todo-list': {
    textInput: { label: 'One task per line ([x] = done)', rows: 10, def: '[x] Buy milk\nWrite report\nCall dentist' },
    run: (v, t) => {
      const items = t.split('\n').map((l) => l.trim()).filter(Boolean);
      const done = items.filter((l) => /^\[x\]/i.test(l)).length;
      try { localStorage.setItem('sentinelstudio_todos', t); } catch { /* empty */ }
      const text = items.map((l) => (/^\[x\]/i.test(l) ? '☑ ' : '☐ ') + l.replace(/^\[(x| )\]/i, '')).join('\n');
      return { text, rows: [['Tasks', String(items.length)], ['Done', String(done)], ['Remaining', String(items.length - done)]] };
    },
  },
  'habit-tracker': {
    fields: [{ id: 'habit', label: 'Habit name', def: 'Read 10 pages' }],
    run: (v) => {
      const key = 'sentinelstudio_habit_' + (v.habit || 'habit').toLowerCase().replace(/\s+/g, '_');
      const today = new Date().toISOString().slice(0, 10);
      let days: string[] = [];
      try { days = JSON.parse(localStorage.getItem(key) || '[]'); } catch { days = []; }
      if (!days.includes(today)) {
        days.push(today);
        days = days.slice(-365);
        try { localStorage.setItem(key, JSON.stringify(days)); } catch { /* empty */ }
      }
      const last30: Row[] = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().slice(0, 10);
        last30.push([iso, days.includes(iso) ? 'done' : '-']);
      }
      const head: Row[] = [['Habit', v.habit || 'habit'], ['Total days done', String(days.length)]];
      const rows: Row[] = head.concat(last30);
      return { rows };
    },
  },
};
