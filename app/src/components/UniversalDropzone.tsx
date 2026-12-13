'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, ClipboardPaste } from 'lucide-react';
import {
  addRecent,
  detectFileRoute,
  detectPastedTextRoute,
  setPendingDrop,
} from '@/lib/storage';

const CHIPS = ['Image', 'PDF', 'CSV', 'JSON', 'ZIP', 'Text', 'Audio', 'Video', 'SVG', 'Font'];

export function UniversalDropzone() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const openFile = (file: File) => {
    const dest = detectFileRoute(file);
    setPendingDrop(file, null);
    addRecent({
      toolSlug: dest.slug,
      toolName: dest.label,
      category: dest.category,
      fileName: file.name,
      fileSize: file.size,
    });
    setStatusMsg(`Opening ${file.name} in ${dest.label}...`);
    router.push(`/tools/${dest.slug}/`);
  };

  const openText = (text: string) => {
    if (!text.trim()) return;
    const dest = detectPastedTextRoute(text);
    setPendingDrop(null, text);
    addRecent({
      toolSlug: dest.slug,
      toolName: dest.label,
      category: dest.category,
      fileName: 'Pasted snippet',
      fileSize: text.length,
    });
    setStatusMsg(`Opening pasted content in ${dest.label}...`);
    router.push(`/tools/${dest.slug}/`);
  };

  const handlePasteClick = async () => {
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            const ext = imgType.split('/')[1] || 'png';
            openFile(new File([blob], `pasted-image.${ext}`, { type: imgType }));
            return;
          }
        }
      }
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          openText(text);
          return;
        }
      }
      setStatusMsg('Clipboard is empty — copy a file, image, or text first.');
    } catch {
      setStatusMsg('Press Ctrl+V anywhere on the page to paste.');
    }
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        openFile(files[0]);
        return;
      }
      const text = e.clipboardData?.getData('text/plain');
      if (text) {
        e.preventDefault();
        openText(text);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  return (
    <section
      aria-label="Open a file"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) openFile(file);
      }}
      className={`dropzone relative mt-5 max-w-xl overflow-hidden bg-[color-mix(in_srgb,var(--yellow)_16%,var(--surface))] p-0 text-start ${
        dragging ? 'dropzone-active' : ''
      }`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Drop or pick a file"
            className="flex size-16 -rotate-3 items-center justify-center rounded-[12px] border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--sh)] transition-transform hover:rotate-0"
          >
            <Plus className="size-7" strokeWidth={2.4} />
          </button>
          <span className="hidden rounded-[4px] border border-[var(--edge)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-3)] sm:inline-block">
            Universal drop
          </span>
        </div>

        <h2 className="mt-4 text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-[var(--ink)]">
          Drop anything
        </h2>
        <p className="mt-0.5 text-[14.5px] font-bold text-[var(--ink)]">
          We&rsquo;ll figure out what it is.
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {CHIPS.map((chip) => (
            <span
              key={chip}
              className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-2)]"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) openFile(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="press inline-flex h-10 items-center justify-center rounded-[8px] bg-[var(--ink)] px-5 text-[13.5px] font-extrabold text-[var(--paper)] shadow-[var(--sh-sm)]"
          >
            Choose file
          </button>

          <button
            type="button"
            onClick={handlePasteClick}
            className="press hidden h-10 items-center gap-2 rounded-[8px] border border-[var(--edge)] bg-[var(--surface)] px-3.5 text-[13px] font-bold text-[var(--ink)] shadow-[var(--sh-sm)] sm:inline-flex"
          >
            <ClipboardPaste className="size-4 text-[var(--ink-2)]" />
            <span>Paste</span>
            <span className="inline-flex items-center gap-0.5">
              <kbd className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1 font-mono text-[10.5px] font-bold">
                Ctrl
              </kbd>
              <kbd className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1 font-mono text-[10.5px] font-bold">
                V
              </kbd>
            </span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink-2)] sm:ms-auto">
            <span className="size-2 rounded-full bg-[var(--mint)] border border-[var(--success)]" />
            Nothing leaves this device
          </span>
        </div>

        {statusMsg && (
          <p className="mt-2.5 text-[12px] font-semibold text-[var(--ink-2)]">{statusMsg}</p>
        )}
      </div>
    </section>
  );
}
