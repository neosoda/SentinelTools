'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, Download, Play, Copy, Check } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import * as P from '@/lib/pdfops';
import { useLang } from '@/lib/LangContext';

type Val = Record<string, string>;
type Row = [string, string];
interface Out { rows?: Row[]; text?: string; error?: string; blob?: { blob: Blob; name: string } }
interface Field { id: string; label: string; def?: string; ph?: string; type?: 'text' | 'number' | 'textarea' | 'select'; options?: string[] }
interface Spec {
  needsPdf?: boolean;
  textInput?: { label?: string; def?: string; rows?: number };
  fields?: Field[];
  run: (v: Val, text: string, pdfData: Uint8Array | null) => Out | Promise<Out>;
}

const err = (m: string): Out => ({ error: m });

export const PDF_SPECS: Record<string, Spec> = {
  'pdf-add-blank-page': {
    needsPdf: true,
    fields: [{ id: 'pos', label: 'Insert at page (0 = before first)', type: 'number', def: '0' }],
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.addBlankPage(d, parseInt(v.pos, 10) || 0);
      return { blob: { blob, name: 'with-blank-page.pdf' }, rows: [['Done', 'blank page inserted']] };
    },
  },
  'pdf-edit-metadata': {
    needsPdf: true,
    fields: [
      { id: 'title', label: 'Title', def: 'My document' },
      { id: 'author', label: 'Author', def: 'Jane Doe' },
      { id: 'subject', label: 'Subject', def: '' },
      { id: 'keywords', label: 'Keywords (comma separated)', def: '' },
      { id: 'creator', label: 'Creator', def: 'SentinelTools' },
    ],
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.editMetadata(d, v as Record<string, string>);
      return { blob: { blob, name: 'metadata-edited.pdf' } };
    },
  },
  'pdf-form-fill': {
    needsPdf: true,
    textInput: { label: 'Field values, one per line: FieldName=value', def: '', rows: 6 },
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const fields = await P.listFormFields(d);
      const blob = await P.fillForm(d, t);
      return {
        blob: { blob, name: 'filled.pdf' },
        rows: [['Form fields in PDF', String(fields.length)], ...fields.slice(0, 30).map((f) => [f.name, f.type] as Row)],
      };
    },
  },
  'pdf-invert-colors': {
    needsPdf: true,
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.pagesToFilteredPdf(d, 'invert');
      return { blob: { blob, name: 'inverted.pdf' } };
    },
  },
  'pdf-to-greyscale': {
    needsPdf: true,
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.pagesToFilteredPdf(d, 'grayscale');
      return { blob: { blob, name: 'greyscale.pdf' } };
    },
  },
  'pdf-remove-annotations': {
    needsPdf: true,
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.removeAnnotations(d);
      return { blob: { blob, name: 'annotations-removed.pdf' } };
    },
  },
  'pdf-split-in-half': {
    needsPdf: true,
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.splitPagesInHalf(d);
      return { blob: { blob, name: 'split-in-half.pdf' } };
    },
  },
  'pdf-pages-to-zip': {
    needsPdf: true,
    fields: [{ id: 'fmt', label: 'Image format', type: 'select', options: ['png', 'jpg'], def: 'png' }],
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.pagesToZip(d, v.fmt === 'jpg' ? 'jpg' : 'png');
      return { blob: { blob, name: 'pages.zip' } };
    },
  },
  'pdf-to-epub': {
    needsPdf: true,
    fields: [
      { id: 'title', label: 'Book title', def: 'My Book' },
      { id: 'author', label: 'Author', def: 'Unknown' },
    ],
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const blob = await P.pdfToEpub(d, v.title || 'Document', v.author || 'Unknown');
      return { blob: { blob, name: 'book.epub' } };
    },
  },
  'pdf-to-markdown': {
    needsPdf: true,
    run: async (v, t, d) => {
      if (!d) return err('Add a PDF');
      const md = await P.pdfToMarkdown(d);
      return { text: md };
    },
  },
  'svg-to-pdf': {
    textInput: { label: 'SVG markup', rows: 10, def: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150"><rect width="300" height="150" fill="#a9b5ef"/><text x="20" y="80" font-size="24" font-family="sans-serif">Hello PDF</text></svg>' },
    run: async (v, t) => {
      if (!t.trim()) return err('Paste SVG markup');
      try {
        const blob = await P.svgToPdf(t);
        return { blob: { blob, name: 'from-svg.pdf' } };
      } catch (e) { return err((e as Error).message); }
    },
  },
};

export function PdfSimpleEngine({ tool, initialFile }: ToolEngineProps) {
  const { t } = useLang();
  const slug = tool.slug;
  const spec = PDF_SPECS[slug];
  const [vals, setVals] = useState<Val>({});
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [out, setOut] = useState<Out | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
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
    const v: Val = {};
    spec?.fields?.forEach((f) => { v[f.id] = f.def ?? (f.type === 'select' ? f.options?.[0] ?? '' : ''); });
    setVals(v);
    setText(spec?.textInput?.def ?? '');
    setOut(null);
    if (initialFile) void onFile(initialFile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const onFile = async (f: File) => {
    setFile(f);
    try { setPdfData(await P.loadPdf(f)); } catch (e) { setOut(err('Cannot read PDF: ' + (e as Error).message)); }
  };

  const run = async () => {
    if (!spec) return;
    setBusy(true);
    try { setOut(await spec.run(vals, text, pdfData)); }
    catch (e) { setOut(err((e as Error).message)); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (spec && (pdfData || !spec.needsPdf)) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(vals), text, pdfData, slug]);

  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  if (!spec) return <div className="card p-6 text-[14px] text-[var(--ink-2)]">No engine for <code>{slug}</code></div>;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="card p-5 space-y-4">
        {spec.needsPdf && (
          <div>
            <label className="mb-1.5 block text-[12px] font-extrabold text-[var(--ink-2)]">{t('pdfFile')}</label>
            <button type="button" onClick={() => fileRef.current?.click()} className="jk-btn inline-flex w-full items-center justify-center gap-2 border-dashed px-4 py-6 text-[13px]">
              <Upload className="size-4" /> {file ? file.name : t('choosePdf')}
            </button>
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); }} />
          </div>
        )}
        {spec.textInput && (
          <div>
            <label className="mb-1.5 block text-[12px] font-extrabold text-[var(--ink-2)]">{spec.textInput.label}</label>
            <textarea className="jk-input w-full font-mono text-[13px]" rows={spec.textInput.rows ?? 8} value={text} onChange={(e) => setText(e.target.value)} />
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
              <input type={f.type === 'number' ? 'number' : 'text'} className="jk-input w-full font-mono text-[13px]" placeholder={f.ph} value={vals[f.id] ?? ''} onChange={(e) => setVals((s) => ({ ...s, [f.id]: e.target.value }))} />
            )}
          </div>
        ))}
        <button type="button" onClick={run} disabled={busy || (spec.needsPdf && !pdfData)} className="jk-btn jk-btn-primary inline-flex items-center gap-2 px-4 py-2 text-[13px]">
          <Play className="size-3.5" /> {busy ? t('processing') : t('run')}
        </button>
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
        {!out && <p className="text-[12.5px] text-[var(--ink-3)]">{spec.needsPdf ? t('choosePdfToStart') : t('resultsAppearHere')}</p>}
      </div>
    </div>
  );
}
