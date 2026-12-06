'use client';

import React from 'react';

export function FeaturedIllustration({ slug }: { slug: string }) {
  switch (slug) {
    case 'photo-editor':
      return (
        <div className="flex h-full w-full items-center justify-center gap-4 px-5 py-4">
          <svg viewBox="0 0 140 88" className="h-[78px] w-auto shrink-0">
            <rect x="2" y="2" width="136" height="84" rx="4" fill="#a9b5ef" stroke="#2a2723" strokeWidth="1.5" />
            <rect x="82" y="14" width="32" height="16" rx="8" fill="#f6dc84" />
            <path d="M2 74 L42 36 L76 62 L100 44 L138 74 L138 86 L2 86 Z" fill="#fdfcf9" stroke="#2a2723" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <div className="flex w-20 flex-col gap-2.5">
            {[68, 38, 82].map((pos, i) => (
              <div key={i} className="relative h-2 rounded-full bg-[var(--surface)] border border-[var(--edge)]">
                <span
                  className="absolute top-1/2 size-3.5 -translate-y-1/2 rounded-[3px] border border-[var(--edge-strong)] bg-[#a9b5ef]"
                  style={{ left: `${pos}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      );

    case 'screenshot-studio':
      return (
        <div className="flex h-full w-full items-center justify-center px-5 py-4">
          <div className="flex h-[76px] w-[124px] items-center justify-center rounded-[10px] bg-[#a9b5ef] p-2.5 shadow-[var(--sh-sm)]">
            <div className="h-full w-full rounded-[6px] border border-[var(--edge-strong)] bg-[var(--surface)] p-2">
              <div className="flex gap-1">
                <span className="size-1.5 rounded-full bg-[var(--ink)]" />
                <span className="size-1.5 rounded-full bg-[var(--ink)]" />
                <span className="size-1.5 rounded-full bg-[var(--ink)]" />
              </div>
              <div className="mt-2.5 space-y-1.5">
                <div className="h-1.5 w-3/4 rounded-full bg-[var(--ink-3)]/50" />
                <div className="h-1.5 w-full rounded-full bg-[var(--ink-3)]/35" />
                <div className="h-1.5 w-1/2 rounded-full bg-[var(--ink-3)]/35" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'image-compress':
      return (
        <div className="flex h-full w-full items-center justify-center gap-3 px-4 py-4 font-mono text-[10px] font-bold text-[var(--ink)]">
          <div className="flex h-[70px] w-[54px] items-end justify-center rounded-[6px] border border-[var(--edge)] bg-[var(--surface)] pb-2 shadow-[var(--sh-sm)]">
            4.2MB
          </div>
          <span className="text-[14px]">&rarr;</span>
          <div className="flex h-[46px] w-[42px] items-end justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--surface)] pb-1.5 shadow-[var(--sh-sm)]">
            980K
          </div>
        </div>
      );

    case 'pdf-editor':
      return (
        <div className="flex h-full w-full items-center justify-center px-5 py-4">
          <div className="w-[140px] rounded-[6px] border border-[var(--edge)] bg-[var(--surface)] p-3 shadow-[var(--sh-sm)]">
            <svg viewBox="0 0 110 34" className="h-8 w-full">
              <path
                d="M4 24 C16 4, 24 30, 36 18 C48 6, 56 28, 70 14 C82 4, 92 22, 106 12"
                fill="none"
                stroke="#2a2723"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <div className="mt-1 border-t border-[var(--ink)] pt-1 font-mono text-[8px] font-bold tracking-wider text-[var(--ink-2)]">
              SIGN HERE &times;
            </div>
          </div>
        </div>
      );

    case 'pdf-studio':
      return (
        <div className="flex h-full w-full items-center justify-center gap-1.5 px-4 py-4">
          <div className="flex h-14 w-10 items-start rounded-[4px] border border-[var(--edge)] bg-[var(--surface)] p-1 font-mono text-[9px] font-bold shadow-[var(--sh-sm)]">
            1
          </div>
          <div className="flex h-10 w-14 items-start justify-end rounded-[4px] border border-[var(--edge)] bg-[var(--surface)] p-1 font-mono text-[9px] font-bold shadow-[var(--sh-sm)]">
            2
          </div>
          <div className="flex h-14 w-10 items-start rounded-[4px] border border-[var(--edge)] bg-[var(--surface)] p-1 font-mono text-[9px] font-bold shadow-[var(--sh-sm)]">
            3
          </div>
          <span className="ms-1 text-[16px] font-bold text-[var(--ink)]">↻</span>
        </div>
      );

    case 'pdf-compress':
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-4 py-4 font-mono">
          <span className="text-[11px] font-bold text-[var(--ink-3)] line-through">12.4 MB</span>
          <span className="text-[12px] font-bold text-[var(--ink)]">&darr;</span>
          <span className="rounded-[5px] border border-[var(--edge)] bg-[var(--coral)] px-2.5 py-1 text-[12px] font-extrabold text-[#111] shadow-[var(--sh-sm)]">
            3.2 MB
          </span>
        </div>
      );

    case 'csv-studio':
      return (
        <div className="flex h-full w-full items-center justify-center px-5 py-3">
          <div className="w-full max-w-[190px] overflow-hidden rounded-[6px] border border-[var(--edge)] bg-[var(--surface)] font-mono text-[9.5px] shadow-[var(--sh-sm)]">
            <div className="grid grid-cols-4 border-b border-[var(--edge)] bg-[var(--acid)]/55 px-2 py-1 font-bold text-[#111]">
              <span>id</span><span>name</span><span>city</span><span>qty</span>
            </div>
            {[
              ['1', 'Ada', 'Paris', '12'],
              ['2', 'Lin', 'Oslo', '8'],
              ['3', 'Mo', 'Rome', '21'],
            ].map((row) => (
              <div key={row[0]} className="grid grid-cols-4 border-b border-[var(--line-soft)] px-2 py-0.5 text-[var(--ink-2)] last:border-b-0">
                {row.map((c, i) => <span key={i}>{c}</span>)}
              </div>
            ))}
          </div>
        </div>
      );

    case 'json-studio':
      return (
        <div className="flex h-full w-full items-center justify-center px-5 py-3">
          <pre className="rounded-[6px] border border-[var(--edge)] bg-[var(--surface)] px-3.5 py-2.5 font-mono text-[10px] leading-snug text-[var(--ink)] shadow-[var(--sh-sm)]">
{`{
  "tool": "json",
  "local": true
}`}
          </pre>
        </div>
      );

    case 'regex-tester':
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 py-3 font-mono">
          <div className="rounded-[5px] border border-[var(--edge)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] shadow-[var(--sh-sm)]">
            /\d&#123;4&#125;-\d&#123;2&#125;/g
          </div>
          <div className="text-[10.5px] text-[var(--ink-2)]">
            due <mark className="rounded bg-[var(--lavender)] px-1 text-[#111]">2025-03</mark> or{' '}
            <mark className="rounded bg-[var(--lavender)] px-1 text-[#111]">2025-04</mark>
          </div>
        </div>
      );

    case 'markdown-editor':
      return (
        <div className="flex h-full w-full items-center justify-center gap-2.5 px-4 py-3 text-[10.5px]">
          <div className="rounded-[5px] border border-[var(--edge)] bg-[var(--surface)] p-2 font-mono text-[9.5px] text-[var(--ink-2)]">
            # Title<br />**bold** _it_
          </div>
          <span className="font-bold">&rarr;</span>
          <div className="rounded-[5px] border border-[var(--edge)] bg-[var(--surface)] p-2 text-[10.5px]">
            <div className="font-extrabold">Title</div>
            <div><strong>bold</strong> <em>it</em></div>
          </div>
        </div>
      );

    case 'color-tools':
      return (
        <div className="flex h-full w-full items-center justify-center gap-3 px-4 py-3">
          <span className="size-12 rounded-[8px] border border-[var(--edge)] bg-[#FF8FC7] shadow-[var(--sh-sm)]" />
          <div className="space-y-0.5 font-mono text-[9.5px] text-[var(--ink-2)]">
            <div className="font-bold text-[var(--ink)]">#FF8FC7</div>
            <div>rgb(255 143 199)</div>
            <div>oklch(79% .14 350)</div>
          </div>
        </div>
      );

    case 'gradient-generator':
      return (
        <div className="flex h-full w-full items-center justify-center px-5 py-3">
          <div
            className="h-14 w-36 rounded-[8px] border border-[var(--edge)] shadow-[var(--sh-sm)]"
            style={{ background: 'linear-gradient(125deg, #f2c0d6 0%, #a9b5ef 52%, #f6dc84 100%)' }}
          />
        </div>
      );

    case 'invoice-generator':
      return (
        <div className="flex h-full w-full items-center justify-center px-4 py-3">
          <div className="w-36 rounded-[6px] border border-[var(--edge)] bg-[var(--surface)] p-2.5 font-mono text-[9.5px] shadow-[var(--sh-sm)]">
            <div className="flex justify-between font-bold">
              <span>INVOICE</span>
              <span className="text-[var(--ink-3)]">#001</span>
            </div>
            <div className="mt-2 border-t border-[var(--line-soft)] pt-1.5 text-right text-[13px] font-black">
              $3,480
            </div>
          </div>
        </div>
      );

    case 'receipt-generator':
      return (
        <div className="flex h-full w-full items-center justify-center px-4 py-3">
          <div className="w-36 rounded-[6px] border border-[var(--edge)] bg-[var(--surface)] p-2 font-mono text-[8.5px] leading-tight shadow-[var(--sh-sm)]">
            <div className="font-bold text-center border-b border-dashed border-[var(--edge-strong)] pb-1">RECEIPT</div>
            <div className="mt-1 flex justify-between"><span>Coffee</span><span>4.50</span></div>
            <div className="flex justify-between"><span>Bagel</span><span>3.20</span></div>
            <div className="mt-1 flex justify-between border-t border-dashed border-[var(--edge-strong)] pt-1 font-bold"><span>PAID</span><span>8.32</span></div>
          </div>
        </div>
      );

    case 'audio-inspector':
    case 'audio-trimmer':
      return (
        <div className="flex h-full w-full items-center justify-center gap-[3px] px-5 py-4">
          {[18, 34, 52, 26, 62, 48, 30, 56, 68, 42, 24, 54, 40, 28, 46, 22].map((h, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full bg-[var(--ink)]/75"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      );

    default:
      return (
        <div className="flex h-full w-full items-center justify-center gap-2 px-5 py-4">
          <div className="flex items-center gap-1.5 rounded-[8px] border border-[var(--edge)] bg-[var(--surface)] px-3 py-2 font-mono text-[11px] font-bold text-[var(--ink)] shadow-[var(--sh-sm)]">
            <span className="size-2.5 rounded-full bg-[var(--cat)] border border-[var(--edge)]" />
            <span>{slug.replace(/-/g, ' ')}</span>
          </div>
        </div>
      );
  }
}
