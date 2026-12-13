'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, Trash2, ArrowRight } from 'lucide-react';
import { clearRecent, formatBytes, getRecent, type RecentItem } from '@/lib/storage';
import { TOOL_BY_SLUG } from '@/data/catalog';
import { CategoryIcon } from '@/components/Icons';
import { useLang } from '@/lib/LangContext';
import { localizeTool } from '@/lib/i18n';

export default function RecentPage() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<RecentItem[]>([]);

  useEffect(() => {
    const load = () => setItems(getRecent());
    load();
    window.addEventListener('sentinelstudio-storage-change', load);
    return () => window.removeEventListener('sentinelstudio-storage-change', load);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6 md:px-10 md:py-12">
      <header className="border-b border-[var(--edge)] pb-6">
        <div className="flex items-end justify-between gap-4">
          <h1 className="text-[52px] leading-[0.86] font-extrabold tracking-[-0.04em] md:text-[80px]">
            {t('recent')}
          </h1>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearRecent();
                setItems([]);
              }}
              className="jk-btn text-[12px]"
            >
              <Trash2 className="size-3.5" />
              {t('clearHistory')}
            </button>
          )}
        </div>
        <p className="mt-4 max-w-[672px] text-[15px] leading-relaxed text-[var(--ink-2)] md:text-[17px]">
          {t('recentIntro')}
        </p>
      </header>

      <div className="mt-8">
        {items.length === 0 ? (
          <div className="card-flat stripes p-7 md:p-9">
            <span className="flex size-11 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--yellow)] text-[#111] shadow-[var(--sh-sm)]">
              <Clock className="size-5" strokeWidth={2.2} />
            </span>
            <h2 className="mt-4 text-[20px] font-extrabold tracking-[-0.02em]">
              {t('nothingYet')}
            </h2>
            <p className="mt-2 max-w-[512px] text-[15px] leading-relaxed text-[var(--ink-2)]">
              {t('recentEmptyHint')}{' '}
              <Link
                href="/"
                prefetch={false}
                className="text-[14px] font-bold text-[var(--ink)] underline decoration-2 underline-offset-4 hover:opacity-75"
              >
                {t('dropDashboard')}
              </Link>
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const def = TOOL_BY_SLUG[item.toolSlug];
              const localizedName = def ? localizeTool(def, lang).name : item.toolName;
              return (
                <Link prefetch={false}
                  key={item.id}
                  href={`/tools/${item.toolSlug}/`}
                  data-cat={item.category}
                  className="card card-interactive flex items-center gap-3.5 p-4"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                    <CategoryIcon category={item.category} className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-extrabold text-[var(--ink)]">
                      {item.fileName || localizedName}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
                      <span className="truncate">{localizedName}</span>
                      {item.fileSize ? <span>&middot; {formatBytes(item.fileSize)}</span> : null}
                    </div>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-[var(--ink-3)]" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
