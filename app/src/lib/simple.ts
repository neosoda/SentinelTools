// SentinelTools — simple tool logic (pure functions for text/data/time/number tools)

// ---------- CSV ----------

export function parseCsv(text: string, delimiter?: string): string[][] {
  const delim = delimiter ?? detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else inQ = false;
      } else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === delim) { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c === '\r') { /* skip */ }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}

export function detectDelimiter(text: string): string {
  const first = text.split('\n', 1)[0] ?? '';
  const counts: Record<string, number> = {};
  for (const d of [',', ';', '\t', '|']) counts[d] = first.split(d).length - 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? ',';
}

export function toCsv(rows: string[][], delimiter = ','): string {
  return rows
    .map((r) => r.map((c) => {
      if (c.includes(delimiter) || c.includes('"') || c.includes('\n')) return `"${c.replace(/"/g, '""')}"`;
      return c;
    }).join(delimiter))
    .join('\n');
}

export function csvTranspose(text: string, delimiter?: string): string {
  const rows = parseCsv(text, delimiter);
  if (!rows.length) return '';
  const width = Math.max(...rows.map((r) => r.length));
  const norm = rows.map((r) => { while (r.length < width) r.push(''); return r; });
  const out: string[][] = [];
  for (let c = 0; c < width; c++) out.push(norm.map((r) => r[c]));
  return toCsv(out, delimiter ?? detectDelimiter(text));
}

export function csvToXml(text: string, rootName = 'root', rowName = 'row'): string {
  const rows = parseCsv(text);
  if (!rows.length) return '';
  const headers = rows[0];
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const lines = [`<?xml version="1.0" encoding="UTF-8"?>`, `<${rootName}>`];
  for (let i = 1; i < rows.length; i++) {
    lines.push(`  <${rowName}>`);
    rows[i].forEach((cell, j) => {
      const tag = (headers[j] || `col${j + 1}`).replace(/[^a-zA-Z0-9_-]/g, '_').replace(/^\d/, '_$&') || `col${j + 1}`;
      lines.push(`    <${tag}>${esc(cell)}</${tag}>`);
    });
    lines.push(`  </${rowName}>`);
  }
  lines.push(`</${rootName}>`);
  return lines.join('\n');
}

export function csvToYaml(text: string): string {
  const rows = parseCsv(text);
  if (!rows.length) return '';
  const headers = rows[0];
  const yesc = (s: string) => (/[:#{}[\],&*!|>'"%@`]/.test(s) || s !== s.trim() || s === '' ? JSON.stringify(s) : s);
  const lines: string[] = [];
  for (let i = 1; i < rows.length; i++) {
    lines.push('-');
    rows[i].forEach((cell, j) => lines.push(`  ${headers[j] || 'col' + (j + 1)}: ${yesc(cell)}`));
  }
  return lines.join('\n');
}

export function csvInsertColumn(text: string, position: number, name: string, value: string, delimiter?: string): string {
  const rows = parseCsv(text, delimiter);
  return toCsv(rows.map((r) => {
    const out = [...r];
    out.splice(Math.max(0, Math.min(r.length, position)), 0, r === rows[0] ? name : value);
    return out;
  }), delimiter ?? detectDelimiter(text));
}

export function csvSwapColumns(text: string, a: number, b: number, delimiter?: string): string {
  const rows = parseCsv(text, delimiter);
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  if (a < 0 || b < 0 || a >= width || b >= width) throw new Error(`Column index out of range (valid: 0–${Math.max(0, width - 1)})`);
  return toCsv(rows.map((r) => {
    const out = [...r];
    while (out.length < width) out.push('');
    const t = out[a]; out[a] = out[b]; out[b] = t;
    return out;
  }), delimiter ?? detectDelimiter(text));
}

export function csvIncomplete(text: string, delimiter?: string): { rows: number[]; text: string } {
  const rows = parseCsv(text, delimiter);
  if (!rows.length) return { rows: [], text: '' };
  const width = rows[0].length;
  const bad: number[] = [];
  rows.forEach((r, i) => { if (i > 0 && r.length !== width) bad.push(i + 1); });
  return { rows: bad, text: bad.map((n) => `line ${n}: ${rows[n - 1]?.length ?? 0}/${width} fields`).join('\n') || 'all rows complete' };
}

// ---------- Text ----------

const INVISIBLE: [RegExp, string][] = [
  [/\u200B/g, 'ZWSP'], [/\u200C/g, 'ZWNJ'], [/\u200D/g, 'ZWJ'], [/\uFEFF/g, 'BOM/ZWNBSP'],
  [/\u00A0/g, 'NBSP'], [/\u2060/g, 'WJ'], [/\u180E/g, 'MVS'], [/\u2028/g, 'LS'], [/\u2029/g, 'PS'],
  [/\u00AD/g, 'SHY'], [/\u3000/g, 'IDEO-SPACE'],
];

export function hiddenChars(text: string): string {
  return text.replace(/[\u200B\u200C\u200D\uFEFF\u00A0\u2060\u180E\u2028\u2029\u00AD\u3000]/g, (c) => {
    for (const [re, name] of INVISIBLE) if (re.test(c)) return `[${name}]`;
    return `[U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}]`;
  });
}

export function isPalindrome(text: string): boolean {
  const clean = text.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]/g, '');
  return clean.length > 0 && clean === [...clean].reverse().join('');
}

export function makePalindrome(text: string): string {
  return text + [...text].reverse().join('');
}

export function randomizeCase(text: string): string {
  return Array.from(text).map((c) => (crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? c.toUpperCase() : c.toLowerCase())).join('');
}

export function censorWords(text: string, words: string): string {
  const list = words.split(/[,\n]/).map((w) => w.trim()).filter(Boolean);
  let out = text;
  for (const w of list) {
    if (!w) continue;
    out = out.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), (m) => '█'.repeat(Math.max(3, m.length)));
  }
  return out;
}

export function extractSubstring(text: string, start: number, end: number): string {
  const len = text.length;
  const ns = start < 0 ? Math.max(0, len + start) : Math.min(len, start);
  const ne = end < 0 ? len + end + 1 : Math.min(len, end);
  return ns <= ne ? text.slice(ns, ne) : '';
}

export function wrapText(text: string, width: number): string {
  const w = Math.max(1, width);
  return text.split('\n').map((line) => {
    if (line.length <= w) return line;
    const words = line.split(/\s+/);
    const out: string[] = [];
    let cur = '';
    for (const word of words) {
      if ((cur + ' ' + word).trim().length > w && cur) { out.push(cur); cur = word; }
      else cur = (cur ? cur + ' ' : '') + word;
    }
    if (cur) out.push(cur);
    return out.join('\n');
  }).join('\n');
}

export function truncateText(text: string, max: number, ellipsis = '…'): string {
  if (text.length <= max) return text;
  return text.slice(0, Math.max(0, max - ellipsis.length)) + ellipsis;
}

export function sumNumbers(text: string): { sum: number; count: number; values: number[] } {
  const values = (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  return { sum: values.reduce((a, b) => a + b, 0), count: values.length, values };
}

// ---------- Numbers ----------

export function arithmeticSequence(a1: number, d: number, n: number): { terms: number[]; sum: number } {
  const terms: number[] = [];
  for (let i = 0; i < n; i++) terms.push(a1 + i * d);
  return { terms, sum: (n / 2) * (2 * a1 + (n - 1) * d) };
}

export function randomPort(min = 1024, max = 65535): number {
  const lo = Math.max(1, Math.min(65535, min)), hi = Math.max(lo, Math.min(65535, max));
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return lo + (buf[0] % (hi - lo + 1));
}

// ---------- Time ----------

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function secondsToHms(total: number): string {
  const s = Math.max(0, Math.floor(total));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function hmsToSeconds(hms: string): number | null {
  const m = hms.trim().match(/^(\d+):([0-5]?\d):([0-5]?\d)(?:\.(\d+))?$/);
  if (!m) return null;
  return parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10) + (m[4] ? parseFloat('0.' + m[4]) : 0);
}

export function timeToDecimal(hms: string): number | null {
  const s = hmsToSeconds(hms);
  return s === null ? null : s / 3600;
}

export function decimalToTime(decimalHours: number): string {
  const totalSec = Math.round(decimalHours * 3600);
  return secondsToHms(totalSec);
}

export function truncateTime(hms: string, unit: 'hour' | 'minute'): string | null {
  const s = hmsToSeconds(hms);
  if (s === null) return null;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (unit === 'hour') return `${String(h).padStart(2, '0')}:00:00`;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
}

export function daysBetween(a: string, b: string): number | null {
  const ta = Date.parse(a), tb = Date.parse(b);
  if (Number.isNaN(ta) || Number.isNaN(tb)) return null;
  return Math.round(Math.abs(tb - ta) / 86400000);
}

// Simple 5-field cron next-run calculator (minute granularity)
export function cronNextRuns(expr: string, count = 5): string[] | null {
  const fields = expr.trim().split(/\s+/);
  if (fields.length !== 5) return null;
  const parse = (f: string, min: number, max: number): Set<number> | null => {
    const out = new Set<number>();
    for (const part of f.split(',')) {
      const [base, stepStr] = part.split('/');
      const step = stepStr ? parseInt(stepStr, 10) : 1;
      let lo = min, hi = max;
      if (base !== '*') {
        if (base.includes('-')) { const [a, b] = base.split('-'); lo = parseInt(a, 10); hi = parseInt(b, 10); }
        else { lo = parseInt(base, 10); hi = base === '*' ? max : lo; }
      }
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < min || hi > max || step < 1) return null;
      for (let v = lo; v <= hi; v += step) out.add(v);
    }
    return out;
  };
  const mins = parse(fields[0], 0, 59);
  const hours = parse(fields[1], 0, 23);
  const doms = parse(fields[2], 1, 31);
  const months = parse(fields[3], 1, 12);
  const dows = parse(fields[4], 0, 7);
  if (!mins || !hours || !doms || !months || !dows) return null;
  const out: string[] = [];
  const now = new Date();
  now.setSeconds(0, 0);
  now.setMinutes(now.getMinutes() + 1);
  for (let i = 0; i < 366 * 24 * 60 && out.length < count; i++) {
    if (mins.has(now.getMinutes()) && hours.has(now.getHours()) && doms.has(now.getDate()) && months.has(now.getMonth() + 1) && dows.has(now.getDay())) {
      out.push(now.toISOString().replace('T', ' ').slice(0, 16) + ' UTC');
    }
    now.setMinutes(now.getMinutes() + 1);
  }
  return out;
}

// ---------- EPUB ----------

export interface EpubChapter { title: string; text: string }

export async function buildEpub(title: string, author: string, chapters: EpubChapter[]): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const manifestItems = chapters.map((_, i) => `<item id="ch${i + 1}" href="ch${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join('\n    ');
  const spineItems = chapters.map((_, i) => `<itemref idref="ch${i + 1}"/>`).join('\n    ');
  const tocItems = chapters.map((c, i) => `<navPoint id="np${i + 1}" playOrder="${i + 1}"><navLabel><text>${esc(c.title)}</text></navLabel><content src="ch${i + 1}.xhtml"/></navPoint>`).join('\n    ');
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.file('META-INF/container.xml', `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`);
  zip.file('OEBPS/content.opf', `<?xml version="1.0"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="id" version="2.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${esc(title)}</dc:title><dc:creator>${esc(author)}</dc:creator><dc:language>en</dc:language><dc:identifier id="id">urn:uuid:${crypto.randomUUID()}</dc:identifier>
  </metadata>
  <manifest>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    ${manifestItems}
  </manifest>
  <spine toc="ncx">
    ${spineItems}
  </spine>
</package>`);
  zip.file('OEBPS/toc.ncx', `<?xml version="1.0"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="urn:uuid:x"/></head>
  <docTitle><text>${esc(title)}</text></docTitle>
  <navMap>
    ${tocItems}
  </navMap>
</ncx>`);
  chapters.forEach((c, i) => {
    const paras = c.text.split(/\n+/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('\n    ');
    zip.file(`OEBPS/ch${i + 1}.xhtml`, `<?xml version="1.0"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>${esc(c.title)}</title></head>
<body><h1>${esc(c.title)}</h1>
    ${paras}
</body></html>`);
  });
  return zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
}

// ---------- Audio merge ----------

export async function mergeAudioFiles(files: File[]): Promise<Blob> {
  const ctx = new OfflineAudioContext(1, 1, 44100);
  const buffers: AudioBuffer[] = [];
  for (const f of files) {
    const buf = await f.arrayBuffer();
    buffers.push(await ctx.decodeAudioData(buf));
  }
  const total = buffers.reduce((a, b) => a + b.length, 0);
  const rate = buffers[0].sampleRate;
  const channels = Math.max(...buffers.map((b) => b.numberOfChannels));
  const out = new OfflineAudioContext(channels, total, rate);
  let offset = 0;
  for (const b of buffers) {
    const src = out.createBufferSource();
    src.buffer = b;
    src.connect(out.destination);
    src.start(offset / rate);
    offset += b.length;
  }
  const rendered = await out.startRendering();
  return audioBufferToWav(rendered);
}

export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const len = buffer.length * numCh * 2;
  const buf = new ArrayBuffer(44 + len);
  const v = new DataView(buf);
  const writeStr = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF'); v.setUint32(4, 36 + len, true); writeStr(8, 'WAVE');
  writeStr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, numCh, true);
  v.setUint32(24, buffer.sampleRate, true); v.setUint32(28, buffer.sampleRate * numCh * 2, true);
  v.setUint16(32, numCh * 2, true); v.setUint16(34, 16, true);
  writeStr(36, 'data'); v.setUint32(40, len, true);
  const data = new Float32Array(buffer.length * numCh);
  for (let ch = 0; ch < numCh; ch++) {
    const cd = buffer.getChannelData(ch);
    for (let i = 0; i < buffer.length; i++) data[i * numCh + ch] = cd[i];
  }
  let o = 44;
  for (let i = 0; i < data.length; i++, o += 2) {
    const s = Math.max(-1, Math.min(1, data[i]));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

// ---------- Image helpers ----------

export async function setImageOpacity(file: File, opacity: number): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width; canvas.height = bmp.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
  ctx.drawImage(bmp, 0, 0);
  return canvasToPng(canvas);
}

export async function recolorImage(file: File, fromHex: string, toHex: string, tolerance = 30): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width; canvas.height = bmp.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0);
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const [fr, fg, fb] = hexToRgb(fromHex);
  const [tr, tg, tb] = hexToRgb(toHex);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.sqrt((d[i] - fr) ** 2 + (d[i + 1] - fg) ** 2 + (d[i + 2] - fb) ** 2);
    if (dist <= tolerance) { d[i] = tr; d[i + 1] = tg; d[i + 2] = tb; }
  }
  ctx.putImageData(img, 0, 0);
  return canvasToPng(canvas);
}

export async function transparentBackground(file: File, tolerance = 24): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width; canvas.height = bmp.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0);
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const w = canvas.width, h = canvas.height;
  // sample border pixels as background color
  const border: [number, number, number][] = [];
  for (let x = 0; x < w; x++) { border.push([d[x * 4], d[x * 4 + 1], d[x * 4 + 2]]); border.push([d[((h - 1) * w + x) * 4], d[((h - 1) * w + x) * 4 + 1], d[((h - 1) * w + x) * 4 + 2]]); }
  for (let y = 0; y < h; y++) { border.push([d[y * w * 4], d[y * w * 4 + 1], d[y * w * 4 + 2]]); border.push([d[(y * w + w - 1) * 4], d[(y * w + w - 1) * 4 + 1], d[(y * w + w - 1) * 4 + 2]]); }
  const avg = border.reduce((a, c) => [a[0] + c[0] / border.length, a[1] + c[1] / border.length, a[2] + c[2] / border.length], [0, 0, 0]);
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.sqrt((d[i] - avg[0]) ** 2 + (d[i + 1] - avg[1]) ** 2 + (d[i + 2] - avg[2]) ** 2);
    if (dist <= tolerance) d[i + 3] = 0;
  }
  ctx.putImageData(img, 0, 0);
  return canvasToPng(canvas);
}

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace('#', '');
  return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));
}
