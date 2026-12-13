'use client';

import React from 'react';
import Link from 'next/link';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { useLang } from '@/lib/LangContext';

export default function NotFound() {
  const { t } = useLang();

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col items-start px-4 py-14 sm:px-6 md:px-10 md:py-20">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--edge)] bg-[var(--yellow)] px-3 py-1 text-[12px] font-bold text-[#111]">
        <FileQuestion className="size-4" />
        404
      </div>
      <h1 className="mt-4 text-[44px] leading-[0.95] font-extrabold tracking-[-0.04em] md:text-[64px]">
        {t('notFoundTitle')}
      </h1>
      <p className="mt-4 max-w-[540px] text-[15.5px] leading-relaxed text-[var(--ink-2)]">
        {t('notFoundBody')}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link prefetch={false} href="/" className="jk-btn jk-btn-primary">
          <ArrowLeft className="size-4" />
          {t('notFoundHome')}
        </Link>
      </div>
    </div>
  );
}
