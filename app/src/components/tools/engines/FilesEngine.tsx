'use client';

import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Upload, Download, Copy, Check, FileArchive, Shield } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import { formatBytes } from '@/lib/storage';

function detectMagic(bytes: Uint8Array): string {
  const hex = Array.from(bytes.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join(' ').toUpperCase();
  if (hex.startsWith('89 50 4E 47')) return 'PNG Image (image/png)';
  if (hex.startsWith('FF D8 FF')) return 'JPEG Image (image/jpeg)';
  if (hex.startsWith('47 49 46 38')) return 'GIF Image (image/gif)';
  if (hex.startsWith('25 50 44 46')) return 'PDF Document (application/pdf)';
  if (hex.startsWith('50 4B 03 04')) return 'ZIP / Office Archive (application/zip)';
  if (hex.startsWith('52 49 46 46')) return 'RIFF Media (WAV / WebP / AVI)';
  if (hex.startsWith('1F 8B')) return 'GZIP Compressed Archive';
  if (hex.startsWith('00 61 73 6D')) return 'WebAssembly Binary (.wasm)';
  return 'Plain text or custom binary format';
}

function buildHexDump(bytes: Uint8Array, limit = 512): string {
  const slice = bytes.slice(0, limit);
  const lines: string[] = [];
  for (let i = 0; i < slice.length; i += 16) {
    const chunk = slice.slice(i, i + 16);
    const addr = i.toString(16).padStart(6, '0');
    const hex = Array.from(chunk, (b) => b.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' ');
    const ascii = Array.from(chunk, (b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
    lines.push(`${addr}  ${hex}  |${ascii}|`);
  }
  return lines.join('\n');
}

async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function FilesEngine({ tool, initialFile }: ToolEngineProps) {
  const slug = tool.slug;
  const isZipRead = slug === 'zip-tool' || slug === 'zip-browser';
  const isZipCreate = slug === 'zip-create';
  const isBatchRename = slug === 'batch-rename';
  const isDupes = slug === 'duplicate-files' || slug === 'file-compare';

  const [files, setFiles] = useState<File[]>([]);
  const [zipEntries, setZipEntries] = useState<{ name: string; size: number; dir: boolean; obj: JSZip.JSZipObject }[]>([]);
  const [fileStats, setFileStats] = useState<{ name: string; size: number; type: string; magic: string; sha256: string; hex: string }[]>([]);
  const [prefix, setPrefix] = useState('item_');
  const [findTxt, setFindTxt] = useState(' ');
  const [replaceTxt, setReplaceTxt] = useState('-');
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const inspectFiles = async (arr: File[]) => {
    setFiles(arr);
    if (isZipRead && arr[0]) {
      try {
        const z = await JSZip.loadAsync(await arr[0].arrayBuffer());
        const list: { name: string; size: number; dir: boolean; obj: JSZip.JSZipObject }[] = [];
        z.forEach((rel, obj) => {
          list.push({ name: rel, size: 0, dir: obj.dir, obj });
        });
        setZipEntries(list);
      } catch {
        setZipEntries([]);
      }
      return;
    }

    const stats = await Promise.all(
      arr.slice(0, 40).map(async (f) => {
        const buf = await f.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const hash = await sha256Hex(buf);
        return {
          name: f.name,
          size: f.size,
          type: f.type || 'unknown',
          magic: detectMagic(bytes),
          sha256: hash,
          hex: buildHexDump(bytes, 512),
        };
      })
    );
    setFileStats(stats);
  };

  useEffect(() => {
    if (initialFile) inspectFiles([initialFile]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  const createZip = async () => {
    if (files.length === 0) return;
    const z = new JSZip();
    for (const f of files) {
      z.file(f.name, await f.arrayBuffer());
    }
    const blob = await z.generateAsync({ type: 'blob' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'archive.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  const extractOne = async (entry: { name: string; obj: JSZip.JSZipObject }) => {
    const blob = await entry.obj.async('blob');
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = entry.name.split('/').pop() || 'file';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  const renameScript = files
    .map((f, i) => {
      const next = `${prefix}${String(i + 1).padStart(2, '0')}_${findTxt ? f.name.split(findTxt).join(replaceTxt) : f.name}`;
      return `mv "${f.name}" "${next}"`;
    })
    .join('\n');

  const duplicateGroups = isDupes
    ? Object.values(
        fileStats.reduce<Record<string, typeof fileStats>>((acc, s) => {
          (acc[s.sha256] ||= []).push(s);
          return acc;
        }, {})
      )
    : [];

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files.length) inspectFiles(Array.from(e.dataTransfer.files));
        }}
        className="card-flat stripes flex flex-col items-center justify-center gap-3 p-6 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          multiple={!isZipRead}
          accept={isZipRead ? '.zip' : undefined}
          className="hidden"
          onChange={(e) => e.target.files?.length && inspectFiles(Array.from(e.target.files))}
        />
        <button type="button" onClick={() => inputRef.current?.click()} className="jk-btn jk-btn-primary">
          <Upload className="size-4" />
          {isZipRead ? 'Choose ZIP Archive' : 'Choose File(s)'}
        </button>
        <p className="text-[12.5px] text-[var(--ink-3)]">
          {files.length > 0 ? `${files.length} file(s) selected (${formatBytes(files.reduce((s, f) => s + f.size, 0))})` : 'Inspect, hash, archive or compare files locally'}
        </p>
      </div>

      {isZipCreate && files.length > 0 && (
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-extrabold">{files.length} files ready to archive</span>
            <button type="button" onClick={createZip} className="jk-btn jk-btn-primary">
              <Download className="size-4" /> Download archive.zip
            </button>
          </div>
          <ul className="divide-y divide-[var(--line-soft)] text-[13px]">
            {files.map((f, i) => (
              <li key={i} className="flex justify-between py-2 font-mono">
                <span>{f.name}</span>
                <span className="text-[var(--ink-3)]">{formatBytes(f.size)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isZipRead && zipEntries.length > 0 && (
        <div className="card p-5 space-y-3">
          <div className="flex items-center gap-2 text-[14px] font-extrabold">
            <FileArchive className="size-4" /> {zipEntries.length} items inside ZIP
          </div>
          <div className="divide-y divide-[var(--line-soft)]">
            {zipEntries.map((entry) => (
              <div key={entry.name} className="flex items-center justify-between py-2 text-[13px]">
                <span className="font-mono">{entry.name}</span>
                {!entry.dir && (
                  <button type="button" onClick={() => extractOne(entry)} className="jk-btn text-[11.5px] py-1">
                    <Download className="size-3.5" /> Extract
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {isBatchRename && files.length > 0 && (
        <div className="card p-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="text-[12px] font-bold">Prefix<input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
            <label className="text-[12px] font-bold">Replace<input value={findTxt} onChange={(e) => setFindTxt(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
            <label className="text-[12px] font-bold">With<input value={replaceTxt} onChange={(e) => setReplaceTxt(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[12.5px] font-extrabold">Rename Script Preview</span>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(renameScript); setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="jk-btn text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy Script
            </button>
          </div>
          <pre className="rounded-[8px] border border-[var(--edge)] bg-[#181715] p-3.5 font-mono text-[12px] text-[#f5f2ea] overflow-auto">{renameScript}</pre>
        </div>
      )}

      {isDupes && duplicateGroups.length > 0 && (
        <div className="card p-5 space-y-3">
          <div className="text-[14px] font-extrabold">Comparison &amp; Duplicate Check (SHA-256)</div>
          {duplicateGroups.map((grp, i) => (
            <div key={i} className={`rounded-[8px] border p-3 ${grp.length > 1 ? 'border-[var(--warning)] bg-[var(--warning-soft)]' : 'border-[var(--edge)] bg-[var(--paper)]'}`}>
              <div className="font-mono text-[11px] font-bold text-[var(--ink-3)]">{grp[0].sha256}</div>
              <div className="mt-1 text-[13px] font-bold">
                {grp.length > 1 ? `Duplicate match (${grp.length} identical files): ` : 'Unique: '}
                {grp.map((g) => g.name).join(', ')}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isZipRead && !isZipCreate && !isBatchRename && fileStats.length > 0 && (
        <div className="space-y-4">
          {fileStats.map((st, idx) => (
            <div key={idx} className="card p-5 space-y-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 text-[12.5px]">
                <div><div className="text-[var(--ink-3)]">Name</div><div className="truncate font-extrabold">{st.name}</div></div>
                <div><div className="text-[var(--ink-3)]">Size</div><div className="font-extrabold">{formatBytes(st.size)} ({st.size.toLocaleString('en-US')} B)</div></div>
                <div><div className="text-[var(--ink-3)]">MIME</div><div className="font-bold">{st.type}</div></div>
                <div><div className="text-[var(--ink-3)]">Magic Signature</div><div className="font-bold text-[var(--success)]">{st.magic}</div></div>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] px-3 py-2 font-mono text-[11.5px]">
                <span className="inline-flex items-center gap-1.5 truncate"><Shield className="size-3.5 shrink-0" /> SHA-256: {st.sha256}</span>
                <button type="button" onClick={() => { navigator.clipboard?.writeText(st.sha256); setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="shrink-0 font-sans font-bold underline">
                  Copy
                </button>
              </div>
              <details open={slug === 'hex-viewer' || slug === 'file-inspector'}>
                <summary className="cursor-pointer text-[12px] font-extrabold text-[var(--ink-2)]">Hex Dump (first 512 bytes)</summary>
                <pre className="mt-2 overflow-x-auto rounded-[6px] border border-[var(--edge)] bg-[#181715] p-3 font-mono text-[11px] text-[#f5f2ea]">
                  {st.hex}
                </pre>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
