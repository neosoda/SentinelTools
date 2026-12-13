'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { FAVORITE_STARTERS, TOOL_BY_SLUG } from '@/data/catalog';
import { getFavorites, toggleFavorite } from '@/lib/storage';
import { ToolIcon } from '@/components/Icons';
import { useLang } from '@/lib/LangContext';
import { localizeTool } from '@/lib/i18n';

export default function FavoritesPage() {
  const { lang, t } = useLang();
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const load = () => setFavorites(getFavorites());
    load();
    window.addEventListener('sentinelstudio-storage-change', load);
    return () => window.removeEventListener('sentinelstudio-storage-change', load);
  }, []);

  const favTools = favorites.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  const starterTools = FAVORITE_STARTERS.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6 md:px-10 md:py-12">
      <header className="border-b border-[var(--edge)] pb-6">
        <h1 className="text-[52px] leading-[0.86] font-extrabold tracking-[-0.04em] md:text-[80px]">
          {t('yourTools')}
        </h1>
        <p className="mt-4 max-w-[672px] text-[15px] leading-relaxed text-[var(--ink-2)] md:text-[17px]">
          {t('favoritesIntro')}
        </p>
      </header>

      <div className="mt-8">
        {favTools.length === 0 ? (
          <div className="card-flat stripes p-7 md:p-9">
            <span className="flex size-11 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--yellow)] text-[#111] shadow-[var(--sh-sm)]">
              <Star className="size-5" strokeWidth={2.2} />
            </span>
            <h2 className="mt-4 text-[22px] font-extrabold tracking-[-0.02em]">
              {t('noFavoritesYet')}
            </h2>
            <p className="mt-2 max-w-[512px] text-[14.5px] leading-relaxed text-[var(--ink-2)]">
              {t('favoritesEmptyHint')}
            </p>

            <ul className="mt-6 grid max-w-[680px] grid-cols-1 gap-3 sm:grid-cols-2">
              {starterTools.map((tool) => {
                const lt = localizeTool(tool, lang);
                return (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}/`}
                      prefetch={false}
                      data-cat={tool.primaryCategory}
                      className="card card-interactive flex items-start gap-3 p-3.5"
                    >
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[7px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                        <ToolIcon
                          slug={tool.slug}
                          category={tool.primaryCategory}
                          className="size-4.5"
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-extrabold text-[var(--ink)]">
                          {lt.name}
                        </div>
                        <p className="mt-0.5 text-[12.5px] leading-snug text-[var(--ink-3)]">
                          {lt.desc}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favTools.map((tool) => {
              const lt = localizeTool(tool, lang);
              return (
                <div
                  key={tool.slug}
                  data-cat={tool.primaryCategory}
                  className="card card-interactive relative flex items-start gap-3.5 p-4"
                >
                  <Link prefetch={false}
                    href={`/tools/${tool.slug}/`}
                    className="flex min-w-0 flex-1 items-start gap-3.5"
                  >
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[7px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                      <ToolIcon
                        slug={tool.slug}
                        category={tool.primaryCategory}
                        className="size-4.5"
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-extrabold text-[var(--ink)]">
                        {lt.name}
                      </div>
                      <p className="mt-0.5 text-[12.5px] leading-snug text-[var(--ink-3)]">
                        {lt.desc}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setFavorites(toggleFavorite(tool.slug))}
                    aria-label={`${t('removeFav')}: ${lt.name}`}
                    className="rounded p-1.5 text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                  >
                    <Star className="size-4 fill-[var(--yellow)] text-[var(--ink)]" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
