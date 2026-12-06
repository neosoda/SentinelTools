// SentinelTools — PDF operations for the spec-driven PdfSimpleEngine.
// All processing is local: pdf-lib (structure) + pdfjs-dist (render/text).
import { PDFDocument, rgb, degrees } from 'pdf-lib';
import JSZip from 'jszip';
import { buildEpub, type EpubChapter } from './simple';

export async function loadPdf(file: File | Blob): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}

export async function pdfDoc(data: Uint8Array): Promise<PDFDocument> {
  return PDFDocument.load(data, { ignoreEncryption: true });
}

export async function savePdf(doc: PDFDocument): Promise<Blob> {
  const bytes = await doc.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

async function loadPdfjs(): Promise<typeof import('pdfjs-dist')> {
  const mod = await import('pdfjs-dist');
  mod.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  return mod;
}

export async function renderPages(data: Uint8Array, scale = 1.5): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }[]> {
  const pdfjs = await loadPdfjs();
  const doc = await pdfjs.getDocument({ data }).promise;
  const out: { canvas: HTMLCanvasElement; width: number; height: number }[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;
    out.push({ canvas, width: canvas.width, height: canvas.height });
  }
  return out;
}

export async function extractPagesText(data: Uint8Array): Promise<string[]> {
  const pdfjs = await loadPdfjs();
  const doc = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    pages.push(tc.items.map((it) => ('str' in it ? String(it.str) : '')).join(' ').replace(/\s+/g, ' ').trim());
  }
  return pages;
}

export async function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/png'): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), type, 0.92));
}

// invert or grayscale a canvas in place
export function filterCanvas(canvas: HTMLCanvasElement, mode: 'invert' | 'grayscale'): void {
  const ctx = canvas.getContext('2d')!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (mode === 'invert') {
      d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2];
    } else {
      const g = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      d[i] = g; d[i + 1] = g; d[i + 2] = g;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export async function pagesToFilteredPdf(data: Uint8Array, mode: 'invert' | 'grayscale'): Promise<Blob> {
  const rendered = await renderPages(data, 1.5);
  const out = await PDFDocument.create();
  for (const { canvas } of rendered) {
    filterCanvas(canvas, mode);
    const png = await canvasToBlob(canvas);
    const img = await out.embedPng(await png.arrayBuffer());
    const page = out.addPage([canvas.width, canvas.height]);
    page.drawImage(img, { x: 0, y: 0, width: canvas.width, height: canvas.height });
  }
  return savePdf(out);
}

export async function pagesToZip(data: Uint8Array, format: 'png' | 'jpg' = 'png'): Promise<Blob> {
  const rendered = await renderPages(data, 1.5);
  const zip = new JSZip();
  for (let i = 0; i < rendered.length; i++) {
    const blob = await canvasToBlob(rendered[i].canvas, format === 'jpg' ? 'image/jpeg' : 'image/png');
    zip.file(`page-${String(i + 1).padStart(3, '0')}.${format}`, await blob.arrayBuffer());
  }
  return zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
}

export async function pdfToEpub(data: Uint8Array, title: string, author: string): Promise<Blob> {
  const pages = await extractPagesText(data);
  const chapters: EpubChapter[] = pages
    .map((t, i) => ({ title: `Page ${i + 1}`, text: t }))
    .filter((c) => c.text.length > 0);
  if (!chapters.length) chapters.push({ title: 'Page 1', text: '(no extractable text — likely a scanned PDF)' });
  return buildEpub(title || 'Document', author || 'SentinelTools', chapters);
}

export async function pdfToMarkdown(data: Uint8Array): Promise<string> {
  const pages = await extractPagesText(data);
  return pages.map((t, i) => `# Page ${i + 1}\n\n${t || '_'}`).join('\n\n---\n\n');
}

export async function svgToPdf(svgText: string): Promise<Blob> {
  const blob = new Blob([svgText], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('Invalid SVG')); img.src = url; });
    const w = img.naturalWidth || 300, h = img.naturalHeight || 150;
    const scale = Math.min(1, 1600 / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = await canvasToBlob(canvas);
    const doc = await PDFDocument.create();
    const embedded = await doc.embedPng(await png.arrayBuffer());
    const page = doc.addPage([canvas.width, canvas.height]);
    page.drawImage(embedded, { x: 0, y: 0, width: canvas.width, height: canvas.height });
    return savePdf(doc);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function addBlankPage(data: Uint8Array, position: number): Promise<Blob> {
  const doc = await pdfDoc(data);
  const n = doc.getPageCount();
  const idx = Math.max(0, Math.min(n, position));
  const last = doc.getPage(Math.max(0, n - 1));
  doc.insertPage(idx, [last.getWidth(), last.getHeight()]);
  return savePdf(doc);
}

export async function editMetadata(data: Uint8Array, meta: { title?: string; author?: string; subject?: string; keywords?: string; creator?: string }): Promise<Blob> {
  const doc = await pdfDoc(data);
  if (meta.title !== undefined) doc.setTitle(meta.title);
  if (meta.author !== undefined) doc.setAuthor(meta.author);
  if (meta.subject !== undefined) doc.setSubject(meta.subject);
  if (meta.keywords !== undefined) doc.setKeywords(meta.keywords.split(/[,\s]+/).filter(Boolean));
  if (meta.creator !== undefined) doc.setCreator(meta.creator);
  doc.setProducer('SentinelTools');
  doc.setModificationDate(new Date());
  return savePdf(doc);
}

export async function removeAnnotations(data: Uint8Array): Promise<Blob> {
  const doc = await pdfDoc(data);
  const pages = doc.getPages();
  for (const page of pages) {
    if (page.node.Annots()) {
      page.node.delete('Annots' as never);
    }
  }
  return savePdf(doc);
}

export async function splitPagesInHalf(data: Uint8Array): Promise<Blob> {
  // each page becomes two pages: left half, right half (content beyond the
  // half-width media box is clipped by the page itself)
  const src = await pdfDoc(data);
  const out = await PDFDocument.create();
  const pages = src.getPages();
  const embedded = await out.embedPages(pages);
  pages.forEach((p, i) => {
    const w = p.getWidth(), h = p.getHeight();
    const e = embedded[i];
    const leftPage = out.addPage([w / 2, h]);
    leftPage.drawPage(e, { x: 0, y: 0, width: w, height: h });
    const rightPage = out.addPage([w / 2, h]);
    rightPage.drawPage(e, { x: -w / 2, y: 0, width: w, height: h });
  });
  return savePdf(out);
}

export function listFormFields(data: Uint8Array): Promise<{ name: string; type: string }[]> {
  return pdfDoc(data).then((doc) => {
    try {
      const form = doc.getForm();
      return form.getFields().map((f) => ({ name: f.getName(), type: f.constructor.name }));
    } catch {
      return [];
    }
  });
}

export async function fillForm(data: Uint8Array, valuesText: string): Promise<Blob> {
  const doc = await pdfDoc(data);
  const form = doc.getForm();
  const lines = valuesText.split('\n').map((l) => l.trim()).filter(Boolean);
  let filled = 0;
  for (const line of lines) {
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const name = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim();
    try {
      const field = form.getField(name);
      if (field && 'setText' in field) { (field as { setText: (s: string) => void }).setText(value); filled++; }
      else if (field && 'check' in field && (value === 'true' || value === 'yes' || value === 'on')) { (field as { check: () => void }).check(); filled++; }
    } catch { /* skip unknown */ }
  }
  form.flatten();
  void filled;
  return savePdf(doc);
}

export { rgb, degrees };
