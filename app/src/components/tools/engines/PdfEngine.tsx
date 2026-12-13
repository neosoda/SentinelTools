'use client';

import { docxParagraphs, pptxSlideParagraphs, sortSlideNames, wrapText, toSupportedChars } from '@/lib/office';
import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import JSZip from 'jszip';
import {
  Upload,
  Download,
  FileText,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCw,
  Copy,
  Check,
  PenTool,
} from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import { formatBytes } from '@/lib/storage';
import { useLang } from '@/lib/LangContext';

function downloadBytes(bytes: Uint8Array, filename: string, mime = 'application/pdf') {
  const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([ab], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parsePageRange(input: string, maxPages: number): number[] {
  const result: number[] = [];
  for (const part of input.split(',')) {
    const p = part.trim();
    if (!p) continue;
    if (p.includes('-')) {
      const [a, b] = p.split('-').map((n) => parseInt(n.trim(), 10));
      if (!isNaN(a) && !isNaN(b)) {
        for (let i = Math.max(1, a); i <= Math.min(maxPages, b); i++) result.push(i - 1);
      }
    } else {
      const n = parseInt(p, 10);
      if (!isNaN(n) && n >= 1 && n <= maxPages) result.push(n - 1);
    }
  }
  return result;
}

export function PdfEngine({ tool, initialFile }: ToolEngineProps) {
  const { t } = useLang();
  const slug = tool.slug;
  const isCreateFromText = ['text-to-pdf', 'markdown-to-pdf', 'html-to-pdf'].includes(slug);
  const isImagesToPdf = slug === 'images-to-pdf';
  const isDocxOrPptx = slug === 'docx-to-pdf' || slug === 'pptx-to-pdf';
  const isMultiPdf = slug === 'pdf-merge' || slug === 'pdf-interleave' || slug === 'pdf-compare';
  const isToImages = ['pdf-to-images', 'pdf-to-png', 'pdf-to-jpg', 'pdf-to-webp', 'pdf-screenshot', 'pdf-images'].includes(slug);
  const isExtractText = ['pdf-to-text', 'pdf-to-html', 'pdf-word-counter'].includes(slug);
  const isInspect = [
    'pdf-inspector',
    'pdf-size-analyzer',
    'pdf-structure',
    'pdf-page-counter',
    'pdf-page-dimensions',
    'pdf-version',
    'pdf-fonts',
    'pdf-attachments',
    'pdf-color-space',
  ].includes(slug);

  const [files, setFiles] = useState<File[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [rotations, setRotations] = useState<Record<number, number>>({});
  const [metaInfo, setMetaInfo] = useState<Record<string, string>>({});
  const [extractedText, setExtractedText] = useState('');
  const [renderedImages, setRenderedImages] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Tool options
  const [rangeText, setRangeText] = useState('1-2');
  // Fixed SSR-safe default; real date set on mount (avoids hydration mismatch)
  const [watermarkText, setWatermarkText] = useState(
    slug === 'pdf-bates' ? 'DOC-0001' : slug === 'pdf-add-date' ? '2025-01-01' : 'CONFIDENTIAL'
  );
  useEffect(() => {
    if (slug === 'pdf-add-date') setWatermarkText(new Date().toLocaleDateString('en-US'));
  }, [slug]);
  const [overlayText, setOverlayText] = useState('Added note via SentinelTools');
  const [overlayX, setOverlayX] = useState(60);
  const [overlayY, setOverlayY] = useState(720);
  const [sourceText, setSourceText] = useState(
    slug === 'markdown-to-pdf'
      ? '# Project Brief\n\nAll PDFs are created locally inside your browser.\n\n- Zero uploads\n- Instant download\n- Private by default'
      : slug === 'html-to-pdf'
      ? '<h1>HTML to PDF</h1><p>Converted cleanly in your browser without any server.</p>'
      : 'Hello from SentinelTools!\n\nType or paste any text here to generate a crisp, downloadable PDF document directly in your browser.'
  );
  const [oddEven, setOddEven] = useState<'odd' | 'even'>('odd');
  const [marginPt, setMarginPt] = useState(36);
  const [dpiScale, setDpiScale] = useState(1.5);
  const [copied, setCopied] = useState(false);

  // Signature pad for pdf-sign / pdf-editor / pdf-studio
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasSig, setHasSig] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const inspectPdf = async (file: File) => {
    setError('');
    setStatus('Reading PDF locally...');
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const count = doc.getPageCount();
      setPageCount(count);
      setPageOrder(Array.from({ length: count }, (_, i) => i));
      setRotations({});
      const firstPage = count > 0 ? doc.getPage(0).getSize() : { width: 0, height: 0 };
      const header = new TextDecoder().decode(new Uint8Array(buf.slice(0, 16)));
      const verMatch = header.match(/%PDF-(\d+\.\d+)/);
      setMetaInfo({
        Filename: file.name,
        'File Size': formatBytes(file.size),
        'PDF Version': verMatch ? verMatch[1] : '1.7',
        Pages: String(count),
        'First Page Size': `${Math.round(firstPage.width)} × ${Math.round(firstPage.height)} pt`,
        Orientation: firstPage.width > firstPage.height ? 'Landscape' : 'Portrait',
        Title: doc.getTitle() || '—',
        Author: doc.getAuthor() || '—',
        Subject: doc.getSubject() || '—',
        Creator: doc.getCreator() || '—',
        Producer: doc.getProducer() || '—',
      });
      setRangeText(count > 1 ? `1-${Math.min(2, count)}` : '1');
      setStatus(`Loaded ${file.name} (${count} page${count === 1 ? '' : 's'})`);

      // Render previews or extract text via pdfjs-dist
      if (isToImages || isExtractText || slug === 'pdf-viewer' || slug === 'pdf-presentation' || slug === 'pdf-editor' || slug === 'pdf-studio') {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buf) });
        const pdf = await loadingTask.promise;

        if (isExtractText) {
          let fullText = '';
          for (let p = 1; p <= pdf.numPages; p++) {
            const page = await pdf.getPage(p);
            const tc = await page.getTextContent();
            const line = tc.items.map((it) => ('str' in it ? it.str : '')).join(' ');
            fullText += `--- Page ${p} ---\n${line}\n\n`;
          }
          setExtractedText(
            slug === 'pdf-to-html'
              ? `<!doctype html><html><body>${fullText
                  .split('\n\n')
                  .map((p) => `<p>${p.replace(/</g, '&lt;')}</p>`)
                  .join('\n')}</body></html>`
              : fullText.trim()
          );
        }

        const imgs: string[] = [];
        const maxRender = Math.min(pdf.numPages, isToImages ? 20 : 6);
        for (let p = 1; p <= maxRender; p++) {
          const page = await pdf.getPage(p);
          const vp = page.getViewport({ scale: isToImages ? dpiScale : 0.9 });
          const c = document.createElement('canvas');
          c.width = vp.width;
          c.height = vp.height;
          await page.render({ canvasContext: c.getContext('2d')!, viewport: vp }).promise;
          const mime = slug === 'pdf-to-jpg' ? 'image/jpeg' : slug === 'pdf-to-webp' ? 'image/webp' : 'image/png';
          imgs.push(c.toDataURL(mime, 0.9));
        }
        setRenderedImages(imgs);
      }
    } catch (e) {
      setError(`Could not parse PDF: ${e instanceof Error ? e.message : 'invalid file'}`);
    }
  };

  useEffect(() => {
    if (initialFile && initialFile.name.toLowerCase().endsWith('.pdf')) {
      setFiles([initialFile]);
      inspectPdf(initialFile);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  const onFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const arr = Array.from(list);
    setFiles(arr);
    if (!isImagesToPdf && !isDocxOrPptx) {
      inspectPdf(arr[0]);
    } else {
      setStatus(`${arr.length} file(s) ready`);
    }
  };

  const runAction = async () => {
    setBusy(true);
    setError('');
    try {
      // 1. Create PDF from Text / Markdown / HTML
      if (isCreateFromText) {
        const doc = await PDFDocument.create();
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const plain =
          slug === 'html-to-pdf'
            ? sourceText.replace(/<[^>]+>/g, '\n').replace(/\n+/g, '\n')
            : sourceText.replace(/^#+\s*/gm, '').replace(/\*\*/g, '');
        const lines = plain.split('\n');
        let page = doc.addPage([595, 842]);
        let y = 790;
        for (const raw of lines) {
          const wrapped = raw.match(/.{1,82}(\s|$)|.{1,82}/g) || [''];
          for (const w of wrapped) {
            if (y < 54) {
              page = doc.addPage([595, 842]);
              y = 790;
            }
            page.drawText(w.trimEnd(), { x: 48, y, size: 11.5, font, color: rgb(0.16, 0.15, 0.14) });
            y -= 17;
          }
        }
        downloadBytes(await doc.save(), `${slug}.pdf`);
        setStatus('PDF generated and downloaded!');
        return;
      }

      // 2. DOCX / PPTX → PDF (texte) : paragraphes, titres, une diapositive par page ; entités XML décodées
      if (isDocxOrPptx && files[0]) {
        const zip = await JSZip.loadAsync(await files[0].arrayBuffer());
        const isDocx = slug === 'docx-to-pdf';
        const doc = await PDFDocument.create();
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const bold = await doc.embedFont(StandardFonts.HelveticaBold);
        const okChars = new Set(font.getCharacterSet());
        const clean = (t: string) => toSupportedChars(t, okChars);
        if (isDocx) {
          const entry = zip.files['word/document.xml'];
          if (!entry) throw new Error('Not a valid .docx file (word/document.xml missing)');
          const paras = docxParagraphs(await entry.async('text'));
          const [W, H, M] = [595, 842, 56];
          let page = doc.addPage([W, H]);
          let y = H - M;
          for (const p of paras) {
            const size = p.heading === 1 ? 20 : p.heading === 2 ? 16 : p.heading === 3 ? 13.5 : 11;
            const f = p.heading ? bold : font;
            const lead = size * 1.4;
            const lines = p.text ? wrapText(clean(p.text), Math.floor((W - 2 * M) / (size * 0.5))) : [''];
            for (const ln of lines) {
              if (y < M) { page = doc.addPage([W, H]); y = H - M; }
              if (ln) page.drawText(ln, { x: M, y, size, font: f, color: rgb(0.1, 0.1, 0.1) });
              y -= lead;
            }
            y -= size * 0.4;
          }
        } else {
          const names = sortSlideNames(Object.keys(zip.files).filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k)));
          if (!names.length) throw new Error('Not a valid .pptx file (no slides found)');
          const [W, H, M] = [842, 595, 48];
          for (const [i, n] of names.entries()) {
            let page = doc.addPage([W, H]);
            let y = H - M;
            page.drawText(`Slide ${i + 1}`, { x: M, y, size: 9, font, color: rgb(0.5, 0.5, 0.5) });
            y -= 34;
            for (const [j, para] of pptxSlideParagraphs(await zip.files[n].async('text')).entries()) {
              const size = j === 0 ? 24 : 15;
              for (const ln of wrapText(clean(para), Math.floor((W - 2 * M) / (size * 0.5)))) {
                if (y < M) { page = doc.addPage([W, H]); y = H - M; }
                page.drawText(ln, { x: M, y, size, font: j === 0 ? bold : font, color: rgb(0.1, 0.1, 0.1) });
                y -= size * 1.45;
              }
              y -= 8;
            }
          }
        }
        downloadBytes(await doc.save(), files[0].name.replace(/\.(docx|pptx)$/i, '.pdf'));
        setStatus(t('docxConvertedStatus'));
        return;
      }

      // 3. Images to PDF
      if (isImagesToPdf && files.length > 0) {
        const doc = await PDFDocument.create();
        for (const f of files) {
          const u = URL.createObjectURL(f);
          const im = await new Promise<HTMLImageElement>((res) => {
            const img = new Image();
            img.onload = () => res(img);
            img.src = u;
          });
          URL.revokeObjectURL(u);
          const c = document.createElement('canvas');
          c.width = im.naturalWidth;
          c.height = im.naturalHeight;
          c.getContext('2d')!.drawImage(im, 0, 0);
          const pngBlob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/png'));
          const embedded = await doc.embedPng(await pngBlob.arrayBuffer());
          const page = doc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        }
        downloadBytes(await doc.save(), 'images-to-pdf.pdf');
        setStatus(`Created ${files.length}-page PDF!`);
        return;
      }

      if (files.length === 0) {
        setError('Please select a PDF file first.');
        return;
      }

      // 4. Merge or Interleave multiple PDFs
      if (slug === 'pdf-merge' || slug === 'pdf-interleave') {
        const out = await PDFDocument.create();
        const docs = await Promise.all(
          files.map(async (f) => PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }))
        );
        if (slug === 'pdf-interleave' && docs.length >= 2) {
          const maxLen = Math.max(docs[0].getPageCount(), docs[1].getPageCount());
          for (let i = 0; i < maxLen; i++) {
            if (i < docs[0].getPageCount()) {
              const [p] = await out.copyPages(docs[0], [i]);
              out.addPage(p);
            }
            if (i < docs[1].getPageCount()) {
              const [p] = await out.copyPages(docs[1], [i]);
              out.addPage(p);
            }
          }
        } else {
          for (const d of docs) {
            const copied = await out.copyPages(d, d.getPageIndices());
            copied.forEach((p) => out.addPage(p));
          }
        }
        downloadBytes(await out.save(), `${slug}.pdf`);
        setStatus(`Merged ${files.length} PDFs (${out.getPageCount()} pages)!`);
        return;
      }

      // 5. PDF to Images ZIP export
      if (isToImages && renderedImages.length > 0) {
        const zip = new JSZip();
        const ext = slug === 'pdf-to-jpg' ? 'jpg' : slug === 'pdf-to-webp' ? 'webp' : 'png';
        renderedImages.forEach((dataUrl, i) => {
          const b64 = dataUrl.split(',')[1];
          zip.file(`page-${i + 1}.${ext}`, b64, { base64: true });
        });
        const z = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(z);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pdf-pages-${ext}.zip`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus(`Downloaded ${renderedImages.length} page images as ZIP!`);
        return;
      }

      // 6. Single-PDF manipulation via pdf-lib
      const src = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true });
      const total = src.getPageCount();
      const font = await src.embedFont(StandardFonts.HelveticaBold);

      if (slug === 'pdf-split' || slug === 'pdf-extract' || slug === 'pdf-extract-odd-even') {
        const indices =
          slug === 'pdf-extract-odd-even'
            ? Array.from({ length: total }, (_, i) => i).filter((i) =>
                oddEven === 'odd' ? (i + 1) % 2 === 1 : (i + 1) % 2 === 0
              )
            : parsePageRange(rangeText, total);
        if (indices.length === 0) {
          setError('Enter valid page numbers (e.g. 1-3, 5).');
          return;
        }
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, indices);
        copied.forEach((p) => out.addPage(p));
        downloadBytes(await out.save(), `${slug}.pdf`);
        setStatus(`Extracted ${indices.length} page(s)!`);
        return;
      }

      if (slug === 'pdf-delete-pages' || slug === 'pdf-delete-blank') {
        const toRemove = new Set(parsePageRange(rangeText, total));
        const keep = Array.from({ length: total }, (_, i) => i).filter((i) => !toRemove.has(i));
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, keep);
        copied.forEach((p) => out.addPage(p));
        downloadBytes(await out.save(), 'deleted-pages.pdf');
        setStatus(`Saved PDF with ${keep.length} remaining page(s)!`);
        return;
      }

      if (slug === 'pdf-reverse') {
        const out = await PDFDocument.create();
        const rev = Array.from({ length: total }, (_, i) => total - 1 - i);
        (await out.copyPages(src, rev)).forEach((p) => out.addPage(p));
        downloadBytes(await out.save(), 'reversed.pdf');
        setStatus('Reversed all pages!');
        return;
      }

      if (slug === 'pdf-duplicate') {
        const indices = parsePageRange(rangeText, total);
        const finalOrder: number[] = [];
        for (let i = 0; i < total; i++) {
          finalOrder.push(i);
          if (indices.includes(i)) finalOrder.push(i);
        }
        const out = await PDFDocument.create();
        (await out.copyPages(src, finalOrder)).forEach((p) => out.addPage(p));
        downloadBytes(await out.save(), 'duplicated.pdf');
        setStatus(`Duplicated selected pages (${finalOrder.length} total)!`);
        return;
      }

      if (slug === 'pdf-reorder' || slug === 'pdf-organizer' || slug === 'pdf-rotate') {
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, pageOrder);
        copied.forEach((p, idx) => {
          const deg = rotations[pageOrder[idx]] || 0;
          if (deg) p.setRotation(degrees((p.getRotation().angle + deg) % 360));
          out.addPage(p);
        });
        downloadBytes(await out.save(), `${slug}.pdf`);
        setStatus('Saved reorganized PDF!');
        return;
      }

      if (slug === 'pdf-remove-metadata') {
        src.setTitle('');
        src.setAuthor('');
        src.setSubject('');
        src.setKeywords([]);
        src.setCreator('');
        src.setProducer('');
        downloadBytes(await src.save(), 'stripped-metadata.pdf');
        setStatus('Removed all PDF metadata fields!');
        return;
      }

      if (slug === 'pdf-flatten') {
        try {
          src.getForm().flatten();
        } catch {}
        downloadBytes(await src.save(), 'flattened.pdf');
        setStatus('Flattened PDF form fields!');
        return;
      }

      if (slug === 'pdf-n-up' || slug === 'pdf-booklet') {
        const out = await PDFDocument.create();
        for (let i = 0; i < total; i += 2) {
          const sheet = out.addPage([842, 595]);
          const [p1] = await out.embedPages([src.getPage(i)]);
          sheet.drawPage(p1, { x: 12, y: 12, width: 400, height: 570 });
          if (i + 1 < total) {
            const [p2] = await out.embedPages([src.getPage(i + 1)]);
            sheet.drawPage(p2, { x: 430, y: 12, width: 400, height: 570 });
          }
        }
        downloadBytes(await out.save(), `${slug}.pdf`);
        setStatus('Generated 2-up landscape PDF!');
        return;
      }

      if (slug === 'pdf-margins' || slug === 'pdf-crop' || slug === 'pdf-resize') {
        const pages = src.getPages();
        pages.forEach((p) => {
          const { width: w, height: h } = p.getSize();
          if (slug === 'pdf-crop') {
            p.setCropBox(marginPt, marginPt, Math.max(100, w - marginPt * 2), Math.max(100, h - marginPt * 2));
          } else if (slug === 'pdf-margins') {
            p.setSize(w + marginPt * 2, h + marginPt * 2);
            p.translateContent(marginPt, marginPt);
          } else {
            p.setSize(595, 842); // A4 normalize
          }
        });
        downloadBytes(await src.save(), `${slug}.pdf`);
        setStatus('Updated page geometry!');
        return;
      }

      // Watermark / Page Numbers / Header-Footer / Date / Bates / Redact / Sign / Editor / Studio / Compress
      const pages = src.getPages();
      let sigEmbed = null;
      if ((slug === 'pdf-sign' || slug === 'pdf-editor' || slug === 'pdf-studio') && hasSig && sigCanvasRef.current) {
        const pngBlob = await new Promise<Blob>((res) => sigCanvasRef.current!.toBlob((b) => res(b!), 'image/png'));
        sigEmbed = await src.embedPng(await pngBlob.arrayBuffer());
      }

      pages.forEach((p, idx) => {
        const { width: w, height: h } = p.getSize();
        if (slug === 'pdf-watermark') {
          p.drawText(watermarkText, {
            x: w * 0.2,
            y: h * 0.45,
            size: 44,
            font,
            color: rgb(0.5, 0.5, 0.5),
            opacity: 0.28,
            rotate: degrees(35),
          });
        } else if (slug === 'pdf-page-numbers') {
          p.drawText(`Page ${idx + 1} of ${total}`, { x: w / 2 - 36, y: 24, size: 10, font, color: rgb(0.25, 0.25, 0.25) });
        } else if (slug === 'pdf-header-footer' || slug === 'pdf-add-date' || slug === 'pdf-bates') {
          const label = slug === 'pdf-bates' ? `${watermarkText}-${String(idx + 1).padStart(4, '0')}` : watermarkText;
          p.drawText(label, { x: 36, y: h - 28, size: 10, font, color: rgb(0.25, 0.25, 0.25) });
          p.drawText(`Page ${idx + 1}`, { x: w - 72, y: 22, size: 10, font, color: rgb(0.25, 0.25, 0.25) });
        } else if (slug === 'pdf-redact') {
          p.drawRectangle({ x: overlayX, y: Math.min(h - 40, overlayY), width: 220, height: 24, color: rgb(0, 0, 0) });
        } else if (slug === 'pdf-editor' || slug === 'pdf-studio' || slug === 'pdf-annotate' || slug === 'pdf-sign') {
          if (idx === 0 && overlayText) {
            p.drawText(overlayText, { x: overlayX, y: Math.min(h - 30, overlayY), size: 13, font, color: rgb(0.1, 0.1, 0.1) });
          }
          if (idx === 0 && sigEmbed) {
            p.drawImage(sigEmbed, { x: overlayX, y: Math.max(40, overlayY - 70), width: 160, height: 55 });
          }
        }
      });

      const saved = await src.save({ useObjectStreams: true });
      downloadBytes(saved, `${slug}-output.pdf`);
      setStatus(`Saved ${formatBytes(saved.length)} (original ${formatBytes(files[0].size)})`);
    } catch (e) {
      setError(`Operation failed: ${e instanceof Error ? e.message : 'unknown error'}`);
    } finally {
      setBusy(false);
    }
  };

  // Signature drawing handlers
  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = sigCanvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d')!;
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setDrawing(true);
    setHasSig(true);
  };
  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || !sigCanvasRef.current) return;
    const rect = sigCanvasRef.current.getBoundingClientRect();
    const ctx = sigCanvasRef.current.getContext('2d')!;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  return (
    <div className="space-y-5">
      {/* Text / Markdown / HTML to PDF */}
      {isCreateFromText ? (
        <div className="card p-5 space-y-4">
          <label className="block text-[13px] font-bold">
            Source Content
            <textarea
              rows={10}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              className="jk-textarea mt-1.5 w-full p-3 font-mono text-[13px]"
            />
          </label>
          <button type="button" onClick={runAction} disabled={busy} className="jk-btn jk-btn-primary">
            <Download className="size-4" /> Generate &amp; Download PDF
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {isDocxOrPptx && (
            <div className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper-2)] px-4 py-3 text-[13px] text-[var(--ink-2)]">
              {slug === 'docx-to-pdf' ? t('textOnlyNoticeDocx') : t('textOnlyNoticePptx')}
            </div>
          )}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFiles(e.dataTransfer.files);
            }}
            className="card-flat stripes flex flex-col items-center justify-center gap-3 p-6 text-center"
          >
            <input
              ref={fileRef}
              type="file"
              accept={isImagesToPdf ? 'image/*' : slug === 'docx-to-pdf' ? '.docx' : slug === 'pptx-to-pdf' ? '.pptx' : 'application/pdf,.pdf'}
              multiple={isMultiPdf || isImagesToPdf}
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
            <button type="button" onClick={() => fileRef.current?.click()} className="jk-btn jk-btn-primary">
              <Upload className="size-4" />
              {isImagesToPdf ? 'Choose images' : isMultiPdf ? 'Choose PDF files' : isDocxOrPptx ? `Choose ${slug.split('-')[0].toUpperCase()} file` : 'Choose PDF file'}
            </button>
            <p className="text-[12.5px] text-[var(--ink-3)]">
              {files.length > 0
                ? files.map((f) => `${f.name} (${formatBytes(f.size)})`).join(' · ')
                : t('localPdfHint')}
            </p>
          </div>
        </div>
      )}

      {error && <div className="rounded-[8px] border border-[var(--danger)] bg-[var(--danger-soft)] p-3 text-[13px] font-bold text-[var(--danger)]">{error}</div>}
      {status && <div className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper-2)] p-3 text-[13px] font-bold text-[var(--ink)]">{status}</div>}

      {/* Metadata / Inspector Grid */}
      {isInspect && Object.keys(metaInfo).length > 0 && (
        <div className="card p-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {Object.entries(metaInfo).map(([k, v]) => (
            <div key={k} className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--paper)] p-3">
              <div className="text-[11px] font-bold uppercase text-[var(--ink-3)]">{k}</div>
              <div className="mt-1 truncate text-[13.5px] font-extrabold">{v}</div>
            </div>
          ))}
        </div>
      )}

      {/* Extracted Text / Word Count */}
      {isExtractText && extractedText && (
        <div className="card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[13.5px] font-extrabold">
              Extracted Text &middot; {extractedText.split(/\s+/).filter(Boolean).length.toLocaleString('en-US')} words &middot; {extractedText.length.toLocaleString('en-US')} chars
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(extractedText);
                setCopied(true);
                setTimeout(() => setCopied(false), 1200);
              }}
              className="jk-btn text-[12px]"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy Text
            </button>
          </div>
          <textarea readOnly rows={12} value={extractedText} className="jk-textarea w-full p-3 font-mono text-[12.5px]" />
        </div>
      )}

      {/* Workspace Options for PDF modification */}
      {!isCreateFromText && files.length > 0 && !isInspect && !isExtractText && (
        <div className="card p-5 space-y-4">
          {['pdf-split', 'pdf-extract', 'pdf-delete-pages', 'pdf-delete-blank', 'pdf-duplicate'].includes(slug) && (
            <label className="block max-w-sm text-[13px] font-bold">
              Page Ranges (e.g. 1-3, 5) — Total: {pageCount} pages
              <input type="text" value={rangeText} onChange={(e) => setRangeText(e.target.value)} className="jk-input mt-1 w-full px-3 py-2" />
            </label>
          )}

          {slug === 'pdf-extract-odd-even' && (
            <div className="flex gap-2">
              {(['odd', 'even'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setOddEven(m)}
                  className={`jk-btn capitalize ${oddEven === m ? 'jk-btn-primary' : ''}`}
                >
                  Extract {m} pages
                </button>
              ))}
            </div>
          )}

          {['pdf-watermark', 'pdf-header-footer', 'pdf-add-date', 'pdf-bates'].includes(slug) && (
            <label className="block max-w-md text-[13px] font-bold">
              Stamp / Watermark Text
              <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="jk-input mt-1 w-full px-3 py-2" />
            </label>
          )}

          {['pdf-margins', 'pdf-crop'].includes(slug) && (
            <label className="block max-w-xs text-[13px] font-bold">
              Margin / Crop Amount ({marginPt} pt)
              <input type="range" min={10} max={120} value={marginPt} onChange={(e) => setMarginPt(Number(e.target.value))} className="mt-1 w-full" />
            </label>
          )}

          {['pdf-editor', 'pdf-studio', 'pdf-annotate', 'pdf-sign', 'pdf-redact'].includes(slug) && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2.5">
                <label className="block text-[12.5px] font-bold">
                  {slug === 'pdf-redact' ? 'Redaction Label' : 'Annotation / Text Overlay'}
                  <input type="text" value={overlayText} onChange={(e) => setOverlayText(e.target.value)} className="jk-input mt-1 w-full px-3 py-1.5" />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[12px] font-bold">
                    X Position (pt)
                    <input type="number" value={overlayX} onChange={(e) => setOverlayX(Number(e.target.value))} className="jk-input mt-1 w-full px-2.5 py-1.5" />
                  </label>
                  <label className="text-[12px] font-bold">
                    Y Position (pt)
                    <input type="number" value={overlayY} onChange={(e) => setOverlayY(Number(e.target.value))} className="jk-input mt-1 w-full px-2.5 py-1.5" />
                  </label>
                </div>
              </div>
              {['pdf-sign', 'pdf-editor', 'pdf-studio'].includes(slug) && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12.5px] font-bold">
                    <span className="inline-flex items-center gap-1"><PenTool className="size-3.5" /> Draw Signature</span>
                    <button
                      type="button"
                      onClick={() => {
                        const c = sigCanvasRef.current;
                        if (c) c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
                        setHasSig(false);
                      }}
                      className="text-[11.5px] underline"
                    >
                      Clear
                    </button>
                  </div>
                  <canvas
                    ref={sigCanvasRef}
                    width={320}
                    height={100}
                    onPointerDown={startDraw}
                    onPointerMove={moveDraw}
                    onPointerUp={() => setDrawing(false)}
                    onPointerLeave={() => setDrawing(false)}
                    className="w-full cursor-crosshair rounded-[6px] border border-[var(--edge)] bg-white"
                  />
                </div>
              )}
            </div>
          )}

          {/* Page Organizer List */}
          {['pdf-reorder', 'pdf-organizer', 'pdf-rotate', 'pdf-studio'].includes(slug) && pageOrder.length > 0 && (
            <div className="space-y-2">
              <div className="text-[12.5px] font-bold">Pages ({pageOrder.length}) — Reorder, Rotate, or Remove</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {pageOrder.map((origIdx, pos) => (
                  <div key={`${origIdx}-${pos}`} className="flex flex-col items-center gap-1.5 rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-2.5">
                    <div className="flex items-center gap-1 font-mono text-[12px] font-extrabold">
                      <FileText className="size-3.5" /> P.{origIdx + 1}
                      {rotations[origIdx] ? <span className="text-[10px] text-[var(--ink-3)]">({rotations[origIdx]}&deg;)</span> : null}
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={pos === 0}
                        onClick={() => {
                          const n = [...pageOrder];
                          [n[pos - 1], n[pos]] = [n[pos], n[pos - 1]];
                          setPageOrder(n);
                        }}
                        className="rounded border border-[var(--edge)] p-1 disabled:opacity-30"
                        title="Move left"
                      >
                        <ArrowUp className="size-3 -rotate-90" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRotations((r) => ({ ...r, [origIdx]: ((r[origIdx] || 0) + 90) % 360 }))}
                        className="rounded border border-[var(--edge)] p-1"
                        title="Rotate 90°"
                      >
                        <RotateCw className="size-3" />
                      </button>
                      <button
                        type="button"
                        disabled={pos === pageOrder.length - 1}
                        onClick={() => {
                          const n = [...pageOrder];
                          [n[pos + 1], n[pos]] = [n[pos], n[pos + 1]];
                          setPageOrder(n);
                        }}
                        className="rounded border border-[var(--edge)] p-1 disabled:opacity-30"
                        title="Move right"
                      >
                        <ArrowDown className="size-3 -rotate-90" />
                      </button>
                      <button
                        type="button"
                        disabled={pageOrder.length <= 1}
                        onClick={() => setPageOrder((o) => o.filter((_, i) => i !== pos))}
                        className="rounded border border-[var(--edge)] p-1 text-[var(--danger)] disabled:opacity-30"
                        title="Remove"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isToImages && (
            <label className="block max-w-xs text-[12.5px] font-bold">
              Render Quality Scale ({dpiScale}x)
              <input type="range" min={1} max={3} step={0.5} value={dpiScale} onChange={(e) => setDpiScale(Number(e.target.value))} className="mt-1 w-full" />
            </label>
          )}

          <button type="button" onClick={runAction} disabled={busy} className="jk-btn jk-btn-primary">
            <Download className="size-4" />
            {busy ? 'Processing...' : isToImages ? 'Download All Pages (ZIP)' : `Run ${tool.name} & Download`}
          </button>
        </div>
      )}

      {/* Rendered Page Previews */}
      {renderedImages.length > 0 && (
        <div className="card p-5 space-y-3">
          <div className="text-[13px] font-extrabold">Page Preview ({renderedImages.length} rendered)</div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {renderedImages.map((src, i) => (
              <div key={i} className="overflow-hidden rounded-[8px] border border-[var(--edge)] bg-white p-2 shadow-[var(--sh-sm)]">
                <img src={src} alt={`Page ${i + 1}`} className="w-full" />
                <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold text-[#4d4943]">
                  <span>Page {i + 1}</span>
                  <a href={src} download={`page-${i + 1}.png`} className="underline">
                    Save image
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
