'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Star, ShieldCheck, ArrowLeft } from 'lucide-react';
import { CATEGORY_BY_ID, TOOL_BY_SLUG, type ToolDef } from '@/data/catalog';
import {
  addRecent,
  consumePendingDrop,
  getFavorites,
  toggleFavorite,
} from '@/lib/storage';
import { ToolIcon } from '@/components/Icons';
import { useLang } from '@/lib/LangContext';
import { localizeTool, localizeCategory } from '@/lib/i18n';
import { ensureAccessibleNames } from '@/lib/a11yNames';

export interface ToolEngineProps {
  tool: ToolDef;
  initialFile: File | null;
  initialText: string | null;
}

export function ToolShell({
  tool,
  renderEngine,
}: {
  tool: ToolDef;
  renderEngine: (props: ToolEngineProps) => React.ReactNode;
}) {
  const [isFav, setIsFav] = useState(false);
  const { lang, t } = useLang();
  const [initialFile, setInitialFile] = useState<File | null>(null);
  const [initialText, setInitialText] = useState<string | null>(null);
  const engineRef = useRef<HTMLDivElement>(null);

  // Nom accessible garanti pour les champs/boutons des moteurs (rafraîchi quand l'UI de l'outil change).
  useEffect(() => {
    const root = engineRef.current;
    if (!root) return;
    const dict = { input: t('input'), output: t('output'), action: t('run') };
    const apply = () => ensureAccessibleNames(root, dict);
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [t, tool.slug]);

  const cat = CATEGORY_BY_ID[tool.primaryCategory];
  const ltool = localizeTool(tool, lang);
  const lcat = cat ? localizeCategory(cat, lang) : cat;
  const related = (cat?.toolSlugs || [])
    .filter((s) => s !== tool.slug)
    .slice(0, 6)
    .map((s) => TOOL_BY_SLUG[s])
    .filter(Boolean);

  useEffect(() => {
    setIsFav(getFavorites().includes(tool.slug));
    const dropped = consumePendingDrop();
    if (dropped.file) setInitialFile(dropped.file);
    if (dropped.text) setInitialText(dropped.text);
    addRecent({
      toolSlug: tool.slug,
      toolName: tool.name,
      category: tool.primaryCategory,
      fileName: dropped.file?.name,
      fileSize: dropped.file?.size,
    });
  }, [tool.slug, tool.name, tool.primaryCategory]);

  const onToggleFav = () => {
    const next = toggleFavorite(tool.slug);
    setIsFav(next.includes(tool.slug));
  };

  return (
    <div
      data-cat={tool.primaryCategory}
      className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 md:px-10 md:py-8 space-y-6"
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--edge)] pb-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold text-[var(--ink-3)]">
            <Link prefetch={false}
              href={`/${tool.primaryCategory}/`}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--edge)] bg-[var(--cat)] px-2 py-0.5 text-[#111] hover:brightness-95"
            >
              <ArrowLeft className="size-3" />
              {lcat?.label}
            </Link>
            <span className="inline-flex items-center gap-1 text-[var(--success)]">
              <ShieldCheck className="size-3.5" />
              {t('runsLocally')}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--cat)] text-[#111] shadow-[var(--sh-sm)]">
              <ToolIcon slug={tool.slug} category={tool.primaryCategory} className="size-5" />
            </span>
            <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[34px]">
              {ltool.name}
            </h1>
            <button
              type="button"
              onClick={onToggleFav}
              aria-label={isFav ? t('removeFav') : t('addFav')}
              title={isFav ? t('removeFav') : t('addFav')}
              className="flex size-9 shrink-0 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--sh-sm)] hover:bg-[var(--hover)]"
            >
              <Star
                className={`size-4.5 ${
                  isFav ? 'fill-[var(--yellow)] text-[var(--ink)]' : 'text-[var(--ink-3)]'
                }`}
              />
            </button>
          </div>
          <p className="mt-2 max-w-2xl text-[14.5px] text-[var(--ink-2)]">{ltool.desc}</p>
        </div>
      </header>

      {/* Main Tool Workspace */}
      <div className="min-h-[360px]">
        <div ref={engineRef}>{renderEngine({ tool, initialFile, initialText })}</div>
      </div>

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="no-print border-t border-[var(--edge)] pt-6">
          <h2 className="mb-3 text-[15px] font-extrabold text-[var(--ink-2)]">
            {t('related')} — {lcat?.label}
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {related.map((r) => (
              <Link prefetch={false}
                key={r.slug}
                href={`/tools/${r.slug}/`}
                className="card card-interactive flex items-start gap-2.5 p-3"
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                  <ToolIcon slug={r.slug} category={r.primaryCategory} className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-extrabold">{localizeTool(r, lang).name}</div>
                  <p className="line-clamp-1 text-[11.5px] text-[var(--ink-3)]">{localizeTool(r, lang).desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
