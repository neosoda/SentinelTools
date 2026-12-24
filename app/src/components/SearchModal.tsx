'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Star, X, ArrowRight } from 'lucide-react';
import { useLang } from '@/lib/LangContext';
import { CATEGORY_BY_ID, searchTools, TOOL_BY_SLUG, type ToolDef } from '@/data/catalog';
import { getFavorites } from '@/lib/storage';
import { CategoryIcon } from './Icons';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const { t } = useLang();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setFavorites(getFavorites());
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const rawResults = searchTools(query, 36);
  const favTools = !query.trim()
    ? favorites.map((s) => TOOL_BY_SLUG[s]).filter(Boolean)
    : [];
  const results: ToolDef[] = [
    ...favTools,
    ...rawResults.filter((t) => !favTools.some((f) => f.slug === t.slug)),
  ];

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const navigate = (slug: string) => {
    onClose();
    router.push(`/tools/${slug}/`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      navigate(results[activeIdx].slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-[10vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search all tools"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[var(--r-lg)] border border-[var(--edge-strong)] bg-[var(--surface)] shadow-[var(--sh-xl)]"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--edge)] px-4 py-3">
          <Search className="size-4 shrink-0 text-[var(--ink-3)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder') + ' (PDF, image, JSON…)'}
            className="w-full bg-transparent text-[14.5px] font-medium text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded p-1 text-[var(--ink-3)] hover:bg-[var(--hover)]"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          )}
          <kbd className="rounded border border-[var(--edge)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-3)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-[13.5px] text-[var(--ink-3)]">
              No tools match &ldquo;{query}&rdquo;. Try &ldquo;pdf&rdquo;, &ldquo;compress&rdquo;, &ldquo;json&rdquo;, or &ldquo;audio&rdquo;.
            </div>
          ) : (
            <>
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                {query.trim() ? `${results.length} matches` : 'Quick access'}
              </div>
              <ul className="space-y-0.5">
                {results.map((tool, idx) => {
                  const cat = CATEGORY_BY_ID[tool.primaryCategory];
                  const isFav = favorites.includes(tool.slug);
                  const active = idx === activeIdx;
                  return (
                    <li key={tool.slug}>
                      <button
                        type="button"
                        onClick={() => navigate(tool.slug)}
                        onMouseEnter={() => setActiveIdx(idx)}
                        data-cat={tool.primaryCategory}
                        className={`flex w-full items-center gap-3 rounded-[var(--r-sm)] px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'bg-[var(--ink)] text-[var(--paper)]'
                            : 'text-[var(--ink)] hover:bg-[var(--hover)]'
                        }`}
                      >
                        <span
                          className="flex size-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]"
                        >
                          <CategoryIcon category={tool.primaryCategory} className="size-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[13.5px] font-bold">{tool.name}</span>
                            {isFav && <Star className="size-3 fill-current text-[var(--yellow)]" />}
                          </div>
                          <p
                            className={`truncate text-[12px] ${
                              active ? 'text-[var(--paper)]/75' : 'text-[var(--ink-3)]'
                            }`}
                          >
                            {tool.desc}
                          </p>
                        </div>
                        <span
                          className={`hidden shrink-0 rounded px-1.5 py-0.5 text-[10.5px] font-bold sm:inline-block ${
                            active
                              ? 'bg-[var(--paper)]/15 text-[var(--paper)]'
                              : 'bg-[var(--paper-2)] text-[var(--ink-3)]'
                          }`}
                        >
                          {cat?.label}
                        </span>
                        <ArrowRight className="size-3.5 shrink-0 opacity-60" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--edge)] bg-[var(--paper-2)] px-4 py-2 text-[11px] font-medium text-[var(--ink-3)]">
          <span>↑↓ navigate · ↵ open · esc close</span>
          <span>703 local browser tools</span>
        </div>
      </div>
    </div>
  );
}
