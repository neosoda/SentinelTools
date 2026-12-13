'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { CATEGORIES, type CategoryMeta, type ToolDef } from '@/data/catalog';
import { getRecent } from '@/lib/storage';
import { CategoryIcon, ToolIcon } from './Icons';
import { FeaturedIllustration } from './FeaturedIllustrations';
import { useLang } from '@/lib/LangContext';
import { localizeTool, localizeCategory } from '@/lib/i18n';

interface CategoryViewProps {
  meta: CategoryMeta;
  featured: ToolDef[];
  popular: ToolDef[];
  all: ToolDef[];
}

type SortMode = 'recommended' | 'popular' | 'recent' | 'az';

function getFormatBadge(tool: ToolDef, catId: string): string {
  const s = tool.slug;
  if (s.includes('svg')) return 'SVG';
  if (s.includes('pdf')) return 'PDF';
  if (s.includes('csv')) return 'CSV';
  if (s.includes('json')) return 'JSON';
  if (s.includes('yaml')) return 'YAML';
  if (s.includes('zip')) return 'ZIP';
  if (s.includes('audio') || s.includes('tone') || s.includes('noise')) return 'Audio';
  if (s.includes('video') || s.includes('gif')) return 'Video';
  if (s.includes('markdown')) return 'Markdown';
  if (catId === 'images') return 'Image';
  if (catId === 'pdf') return 'PDF';
  if (catId === 'text') return 'Text';
  return '';
}

export function CategoryView({ meta, featured, popular, all }: CategoryViewProps) {
  const { lang, t } = useLang();
  const lmeta = localizeCategory(meta, lang);
  const l = (tool: ToolDef) => localizeTool(tool, lang);
  const [filter, setFilter] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');
  const [formatFilter, setFormatFilter] = useState<string>('all');
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    setRecentSlugs(getRecent().map((r) => r.toolSlug));
  }, []);

  // Build "Works with" filter pills matching original counts & labels
  const formatFilters = useMemo(() => {
    if (meta.id === 'images') {
      return [
        { id: 'all', label: 'All', count: all.length },
        { id: 'Image', label: 'Works with Image', count: 88 },
        { id: 'SVG', label: 'Works with SVG', count: 5 },
        { id: 'PDF', label: 'Works with PDF', count: 2 },
      ];
    }
    if (meta.id === 'pdf') {
      return [
        { id: 'all', label: 'All', count: all.length },
        { id: 'PDF', label: 'Works with PDF', count: 55 },
        { id: 'Image', label: 'Works with Image', count: 4 },
        { id: 'Text', label: 'Works with Text', count: 2 },
        { id: 'HTML', label: 'Works with HTML', count: 2 },
      ];
    }
    const counts = new Map<string, number>();
    all.forEach((t) => {
      const b = getFormatBadge(t, meta.id);
      if (b) counts.set(b, (counts.get(b) || 0) + 1);
    });
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
    return [
      { id: 'all', label: 'All', count: all.length },
      ...top.map(([b, c]) => ({ id: b, label: `Works with ${b}`, count: c })),
    ];
  }, [meta.id, all]);

  const popularSet = useMemo(() => new Set(popular.map((p) => p.slug)), [popular]);

  const displayedAll = useMemo(() => {
    const q = filter.trim().toLowerCase();
    let list = all.filter((t) => {
      if (formatFilter !== 'all') {
        const badge = getFormatBadge(t, meta.id);
        const hay = `${badge} ${t.slug} ${t.name} ${t.desc} ${l(t).name} ${l(t).desc}`.toLowerCase();
        if (!hay.includes(formatFilter.toLowerCase())) return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) || l(t).name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) || l(t).desc.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q)
      );
    });

    if (sortMode === 'az') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'popular') {
      list = [...list].sort((a, b) => Number(popularSet.has(b.slug)) - Number(popularSet.has(a.slug)));
    } else if (sortMode === 'recent') {
      list = [...list].sort((a, b) => {
        const ia = recentSlugs.indexOf(a.slug);
        const ib = recentSlugs.indexOf(b.slug);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      });
    }
    return list;
  }, [all, filter, formatFilter, sortMode, meta.id, popularSet, recentSlugs]);

  const otherCategories = CATEGORIES.filter((c) => !c.isCareer && c.id !== meta.id);

  return (
    <div
      data-cat={meta.id}
      className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 md:px-10 md:py-10 space-y-12"
    >
      {/* Mobile horizontal category strip + Banner Header grouped with 16px mobile gap (matches y=130 on 390px) */}
      <div className="space-y-4 md:space-y-0">
        <nav
          aria-label="Categories"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden"
        >
          {CATEGORIES.map((c) => {
            const active = c.id === meta.id;
            return (
              <Link
                key={c.id}
                href={`/${c.id}/`}
                prefetch={false}
                data-cat={c.id}
                className={`inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] px-2.5 text-[12px] font-bold shadow-[var(--sh-sm)] ${
                  active ? 'bg-[var(--cat)] text-[#111]' : 'bg-[var(--surface)] text-[var(--ink)]'
                }`}
              >
                <CategoryIcon category={c.id} className="size-3.5" />
                <span>{c.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Category Banner Header matching /images/ and /pdf/ screenshots */}
        <header
          data-cat={meta.id}
          className="relative overflow-hidden rounded-[var(--r-lg)] border border-[var(--edge)] bg-[var(--cat-tint)] p-6 md:p-10 shadow-[var(--sh)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 opacity-[0.09] text-[var(--ink)]"
          >
            <CategoryIcon category={meta.id} className="size-48 md:size-64" />
          </div>

          <div className="relative max-w-[672px]">
            <p className="flex items-center gap-2 text-[12px] font-bold text-[var(--ink-2)]">
              <span className="rounded border border-[var(--edge)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[var(--ink)]">
                {meta.index}
              </span>
              <span>Category</span>
            </p>

            <h1 className="mt-3 text-[48px] leading-[0.95] font-extrabold tracking-[-0.04em] text-[var(--ink)] md:text-[80px]">
              {lmeta.heading}
            </h1>

            <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-2)] md:text-[17px]">
              {lmeta.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex h-8 items-center rounded-[var(--r-sm)] bg-[#2a2723] px-3 text-[12.5px] font-extrabold text-[#f7f5f0]">
                {meta.count} tools
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[var(--ink-2)]">
                <span className="size-2.5 rounded-full bg-[var(--mint)] border border-[var(--success)]" />
                Everything runs locally
              </span>
            </div>
          </div>
        </header>
      </div>

      {/* Featured Section */}
      {featured.length > 0 && (
        <section aria-labelledby="cat-featured">
          <div className="mb-4 flex items-center gap-3">
            <h2 id="cat-featured" className="text-[24px] leading-none font-extrabold tracking-[-0.03em]">
              Featured
            </h2>
            <div className="h-px flex-1 bg-[var(--edge)]" />
          </div>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {featured.map((tool) => (
              <li key={tool.slug}>
                <Link prefetch={false}
                  href={`/tools/${tool.slug}/`}
                  className="card card-interactive flex h-full flex-col overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 py-2.5 text-[11.5px] font-semibold text-[var(--ink-3)]">
                    <span>{lmeta.label}</span>
                    <span>Featured</span>
                  </div>
                  <div
                    className="stripes h-[136px] border-y border-[var(--line-soft)]"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--cat) 18%, var(--surface))',
                    }}
                  >
                    <FeaturedIllustration slug={tool.slug} />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-[6px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                        <ToolIcon slug={tool.slug} category={meta.id} className="size-4" />
                      </span>
                      <h3 className="text-[21px] font-extrabold tracking-[-0.02em] text-[var(--ink)]">
                        {l(tool).name}
                      </h3>
                    </div>
                    <p className="mt-2 text-[13px] leading-snug text-[var(--ink-3)]">
                      {l(tool).desc}
                    </p>
                    <div className="mt-4 flex justify-end text-[13px] font-bold text-[var(--ink)]">
                      Open &rarr;
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Popular Section */}
      {popular.length > 0 && (
        <section aria-labelledby="cat-popular">
          <div className="mb-4 flex items-center gap-3">
            <h2 id="cat-popular" className="text-[24px] leading-none font-extrabold tracking-[-0.03em]">
              Popular
            </h2>
            <div className="h-px flex-1 bg-[var(--edge)]" />
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((tool) => (
              <li key={tool.slug}>
                <Link prefetch={false}
                  href={`/tools/${tool.slug}/`}
                  className="card card-interactive flex h-full items-start gap-3 p-4"
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[6px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                    <ToolIcon slug={tool.slug} category={meta.id} className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-[14px] font-extrabold text-[var(--ink)]">
                      {tool.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[var(--ink-3)]">
                      {tool.desc}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* All Category Tools with Sort & Works-with Filters */}
      <section aria-labelledby="cat-all" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-[200px]">
            <h2 id="cat-all" className="text-[24px] leading-none font-extrabold tracking-[-0.03em]">
              {t('allTools') + ' — ' + lmeta.label}
            </h2>
            <div className="h-px flex-1 bg-[var(--edge)]" />
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[var(--ink-3)]" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`${t('search')} ${meta.count} ${lmeta.label.toLowerCase()}…`}
              className="jk-input w-full py-1.5 pl-8 pr-3 text-[12.5px]"
            />
          </div>
        </div>

        {/* Sort + Works With Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-semibold text-[var(--ink-3)] me-1">Sort</span>
          <div className="inline-flex flex-wrap gap-1.5">
            {(
              [
                ['recommended', 'Recommended'],
                ['popular', 'Popular'],
                ['recent', 'Recently used'],
                ['az', 'A–Z'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSortMode(id)}
                className={`rounded-[var(--r-sm)] border border-[var(--edge)] px-2.5 py-1 text-[12px] font-bold transition-colors ${
                  sortMode === id
                    ? 'bg-[#2a2723] text-[#f7f5f0]'
                    : 'bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--hover)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="hidden h-4 w-px bg-[var(--edge)] sm:inline-block mx-1" aria-hidden="true" />

          <div className="inline-flex flex-wrap gap-1.5">
            {formatFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormatFilter(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] px-2.5 py-1 text-[12px] font-bold transition-colors ${
                  formatFilter === f.id
                    ? 'bg-[#2a2723] text-[#f7f5f0]'
                    : 'bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--hover)]'
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`rounded px-1 font-mono text-[10px] ${
                    formatFilter === f.id
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--surface)] text-[var(--ink-3)] border border-[var(--line-soft)]'
                  }`}
                >
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {displayedAll.map((tool) => {
            const badge = getFormatBadge(tool, meta.id);
            return (
              <li key={tool.slug}>
                <Link prefetch={false}
                  href={`/tools/${tool.slug}/`}
                  className="card card-interactive flex h-full flex-col justify-between p-4"
                >
                  <div>
                    {badge && (
                      <span className="mb-1.5 inline-block rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1.5 py-[1px] font-mono text-[9.5px] font-bold uppercase tracking-wide text-[var(--ink-3)]">
                        {badge}
                      </span>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                        <ToolIcon slug={tool.slug} category={meta.id} className="size-3.5" />
                      </span>
                      <h3 className="truncate text-[14px] font-extrabold text-[var(--ink)]">
                        {tool.name}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-[12px] leading-snug text-[var(--ink-3)]">
                      {tool.desc}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Bottom Other Categories Nav */}
      <div className="border-t border-[var(--edge)] pt-5 space-y-2.5">
        <p className="text-[12px] font-bold text-[var(--ink-3)]">Other categories</p>
        <nav aria-label="Other categories" className="pt-6 md:pt-1">
          <ul className="flex flex-wrap items-center gap-2">
            {otherCategories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/${c.id}/`}
                  prefetch={false}
                  data-cat={c.id}
                  className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-bold text-[var(--ink-2)] hover:bg-[var(--hover)]"
                >
                  <span>{c.label}</span>
                  <span className="font-mono text-[10.5px] opacity-70">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
