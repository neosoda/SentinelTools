import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, WifiOff, Cpu, Trash2 } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-[920px] px-4 py-8 sm:px-6 md:px-10 md:py-10 space-y-8">
      <header className="max-w-[672px] border-b border-[var(--edge)] pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--edge)] bg-[var(--mint)] px-3 py-1 text-[12px] font-bold text-[#111]">
          <ShieldCheck className="size-4" />
          Privacy Center
        </div>
        <h1 className="mt-4 text-[48px] leading-[0.95] font-extrabold tracking-[-0.04em] md:text-[72px]">
          Your files stay here.
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-2)]">
          Your files are processed inside this browser. Nothing is uploaded for processing.
          No account is required. What is stored, is stored in this browser, and you can
          erase it at any time.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          {
            icon: Cpu,
            title: 'What happens to your files',
            body: 'When you open a file, the browser gives this page read access to it in memory. Canvas, Web Audio, Web Crypto, PDF.js, and JSZip process every byte right on your device.',
          },
          {
            icon: Lock,
            title: 'Zero server uploads',
            body: 'This entire application is a static bundle. There is no file upload endpoint, no cloud queue, and no external processing API.',
          },
          {
            icon: WifiOff,
            title: 'Offline capable',
            body: 'Once the page is loaded, tools continue to process images, PDFs, audio, code, and text even if you disconnect from the network.',
          },
          {
            icon: Trash2,
            title: 'Full control over browser storage',
            body: 'Only your pinned favorites, recent tool names, and theme preference are saved in localStorage. You can wipe everything in one click inside Settings.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="card p-6">
              <span className="flex size-10 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--cyan)] text-[#111]">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-4 text-[18px] font-extrabold">{card.title}</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">{card.body}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link prefetch={false} href="/settings/" className="jk-btn jk-btn-primary">
          Open Settings
        </Link>
        <Link prefetch={false} href="/" className="jk-btn">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
