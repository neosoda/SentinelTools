'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Clock,
  Star,
  Search,
  ChevronRight,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Mail,
  Moon,
  Sun,
  Settings,
  Languages,
  Check,
  ShieldCheck,
  LayoutGrid,
  ArrowLeft,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  LANGUAGES,
  TOOL_BY_SLUG,
  type CategoryId,
} from '@/data/catalog';
import { applyTheme, getSettings, updateSettings } from '@/lib/storage';
import { BrandLogoMark, CategoryIcon } from './Icons';
import { SearchModal } from './SearchModal';
import { useLang } from '@/lib/LangContext';
import { localizeCategory } from '@/lib/i18n';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [searchOpen, setSearchOpen] = useState(false);
  const [localOpen, setLocalOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { lang, preference, setLang: setLangCtx, t } = useLang();
  const [dark, setDark] = useState(false);

  const localRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const mobileLocalRef = useRef<HTMLDivElement>(null);
  const mobileLangRef = useRef<HTMLDivElement>(null);

  // Sync active category expansion when navigating to a category page
  const cleanPath = pathname.replace(/\/$/, '') || '/';
  const activeCatId = CATEGORIES.find((c) => `/${c.id}` === cleanPath)?.id;
  const activeToolSlug = cleanPath.startsWith('/tools/')
    ? cleanPath.replace('/tools/', '')
    : null;
  const activeTool = activeToolSlug ? TOOL_BY_SLUG[activeToolSlug] : null;

  // Hors ligne : service worker en production seulement (contexte sécurisé requis).
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* navigation privée ou stockage refusé */ });
    }
  }, []);

  useEffect(() => {
    if (activeCatId) {
      setExpandedCats((prev) => ({ ...prev, [activeCatId]: true }));
    }
  }, [activeCatId]);

  useEffect(() => {
    const s = getSettings();
    applyTheme(s.theme);
    const isDarkNow =
      s.theme === 'dark' ||
      (s.theme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(isDarkNow);

    const onStorage = () => {
      const next = getSettings();
      const d =
        next.theme === 'dark' ||
        (next.theme === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      setDark(d);
    };
    window.addEventListener('sentinelstudio-storage-change', onStorage);
    return () => window.removeEventListener('sentinelstudio-storage-change', onStorage);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setLocalOpen(false);
        setLangOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const t = e.target as Node;
      const inLocal = localRef.current?.contains(t) || mobileLocalRef.current?.contains(t);
      const inLang = langRef.current?.contains(t) || mobileLangRef.current?.contains(t);
      if (localOpen && !inLocal && !inLang) {
        setLocalOpen(false);
      }
      if (langOpen && !inLang) {
        setLangOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [localOpen, langOpen]);

  const toggleCat = (id: string) => {
    setExpandedCats((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleDark = () => {
    const nextTheme = dark ? 'light' : 'dark';
    setDark(!dark);
    updateSettings({ theme: nextTheme });
  };

  const selectLang = (code: string) => {
    if (code === 'system' || code === 'fr' || code === 'en') setLangCtx(code);
    setLangOpen(false);
  };

  const currentLangObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  void currentLangObj;
  const isHome = cleanPath === '/';
  const isRecent = cleanPath === '/recent';
  const isFavorites = cleanPath === '/favorites';
  const isSettings = cleanPath === '/settings';
  const isContact = cleanPath === '/contact';
  const isPrivacy = cleanPath === '/privacy';

  const activeCategoryMeta: (typeof CATEGORIES)[number] | undefined = activeCatId
    ? CATEGORY_BY_ID[activeCatId]
    : activeTool
    ? CATEGORY_BY_ID[activeTool.primaryCategory]
    : undefined;

  const renderLocalPopover = (mobile = false) =>
    localOpen && (
      <div
        id="local-status-popover"
        role="dialog"
        aria-label={t('processingLocally')}
        className={
          mobile
            ? 'fixed left-3 top-[60px] z-50 w-[320px] max-w-[calc(100vw-24px)] rounded-[var(--r-lg)] border border-[var(--edge)] bg-[var(--surface)] p-5 text-[var(--ink)] shadow-[var(--sh-xl)]'
            : 'absolute right-0 top-full z-50 mt-2 w-[310px] max-w-[calc(100vw-2rem)] rounded-[var(--r-lg)] border border-[var(--edge)] bg-[var(--surface)] p-5 text-[var(--ink)] shadow-[var(--sh-xl)]'
        }
      >
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] text-[#111]">
            <ShieldCheck className="size-4.5" strokeWidth={2.2} />
          </span>
          <h3 className="text-[15px] font-extrabold tracking-[-0.02em]">
            {t('processingLocally')}
          </h3>
        </div>
        <p className="mt-3.5 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
          {t('processingLocallyBody')}
        </p>
        <p className="mt-2.5 text-[12.5px] leading-relaxed text-[var(--ink-3)]">
          {t('processingLocallySub')}
        </p>
        <Link prefetch={false}
          href="/privacy/"
          onClick={() => setLocalOpen(false)}
          className="mt-4 inline-block border-b-2 border-[var(--ink)] pb-0.5 text-[13px] font-bold text-[var(--ink)] hover:opacity-75"
        >
          {t('howItWorks')}
        </Link>
      </div>
    );

  const renderLangPopover = (mobile = false) =>
    langOpen && (
      <div
        role="dialog"
        aria-label={t('language')}
        className={
          mobile
            ? 'fixed left-1/2 top-[60px] z-50 w-[220px] -translate-x-1/2 overflow-hidden rounded-[var(--r-lg)] border border-[var(--edge)] bg-[var(--surface)] shadow-[var(--sh-xl)]'
            : 'absolute right-0 top-full z-50 mt-2 w-[210px] overflow-hidden rounded-[var(--r-lg)] border border-[var(--edge)] bg-[var(--surface)] shadow-[var(--sh-xl)]'
        }
      >
        <div className="border-b border-[var(--edge)] px-3.5 py-2 text-[12px] font-semibold text-[var(--ink-3)]">
          {t('language')}
        </div>
        <div className="max-h-[calc(100dvh-160px)] md:max-h-[420px] overflow-y-auto p-1.5">
          {[{ code: 'system', native: t('system'), short: 'AUTO' }, ...LANGUAGES].map((item) => {
            const selected = item.code === preference;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => selectLang(item.code)}
                aria-pressed={selected}
                className={`flex w-full items-center justify-between rounded-[var(--r-sm)] px-2.5 py-2 text-left text-[13.5px] font-bold transition-colors ${
                  selected
                    ? 'bg-[var(--ink)] text-[var(--paper)]'
                    : 'text-[var(--ink)] hover:bg-[var(--hover)]'
                }`}
              >
                <span>{item.native}</span>
                {selected ? (
                  <Check className="size-4" strokeWidth={2.5} />
                ) : (
                  <span className="font-mono text-[10.5px] font-semibold text-[var(--ink-3)]">
                    {item.short}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--paper)] text-[var(--ink)] md:flex-row">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--ink)] focus:px-3 focus:py-2 focus:text-xs focus:font-bold focus:text-[var(--paper)]"
      >
        {t('skipToContent')}
      </a>

      {/* DESKTOP / TABLET SIDEBAR */}
      <aside
        aria-label={t('mainNav')}
        className={`relative z-10 hidden h-full shrink-0 flex-col border-e border-[var(--edge)] bg-[var(--paper-2)] transition-[width] duration-150 md:flex ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[var(--sidebar-width)]'
        }`}
      >
        {/* Logo Row */}
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          <Link
            href="/"
            prefetch={false}
            className="flex items-center gap-2.5 overflow-hidden"
            aria-label="SentinelTools Home"
          >
            <BrandLogoMark className="size-[26px] shrink-0" />
            {!sidebarCollapsed && (
              <span className="truncate text-[16px] font-black tracking-[-0.03em] text-[var(--ink)]">
                SentinelTools
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex size-8 shrink-0 items-center justify-center rounded-md border-2 border-transparent text-[var(--ink)] hover:border-[var(--edge)] hover:bg-[var(--surface)]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="size-[18px]" />
            ) : (
              <PanelLeftClose className="size-[18px]" />
            )}
          </button>
        </div>

        {/* Search Trigger (y=68, h=40px -> nav starts at y=116 matching original) */}
        <div className="shrink-0 px-3 pt-3 pb-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className={`flex h-10 w-full items-center rounded-md border border-[var(--edge)] bg-[var(--surface)] shadow-[var(--sh-sm)] transition-colors hover:border-[var(--edge-strong)] ${
              sidebarCollapsed ? 'justify-center px-0' : 'gap-2 px-2.5 text-left'
            }`}
            aria-label={sidebarCollapsed ? t('openSearch') : undefined}
          >
            <Search className="size-4 shrink-0 text-[var(--ink)]" />
            {!sidebarCollapsed && (
              <>
                <span className="min-w-0 flex-1 text-[13.5px] font-semibold leading-tight text-[var(--ink)]">
                  {t("openSearch")}
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <kbd className="min-w-[20px] rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1 text-center font-mono text-[10.5px] leading-[16px] font-bold text-[var(--ink-2)] shadow-[1px_1px_0_var(--shadow-color)]">
                    Ctrl
                  </kbd>
                  <kbd className="min-w-[18px] rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1 text-center font-mono text-[10.5px] leading-[16px] font-bold text-[var(--ink-2)] shadow-[1px_1px_0_var(--shadow-color)]">
                    K
                  </kbd>
                </span>
              </>
            )}
          </button>
        </div>

        {/* Scrollable Primary + Categories Nav */}
        <nav className="flex min-h-0 w-full flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pb-4">
          <ul className="space-y-0.5">
            {[
              { href: '/', label: t('home'), icon: Home, active: isHome },
              { href: '/recent/', label: t('recent'), icon: Clock, active: isRecent },
              { href: '/favorites/', label: t('favorites'), icon: Star, active: isFavorites },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    aria-current={item.active ? 'page' : undefined}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`flex h-9 items-center gap-2.5 rounded-[var(--r-sm)] px-2.5 text-[13.5px] font-bold transition-colors ${
                      item.active
                        ? 'bg-[var(--ink)] text-[var(--paper)] shadow-[var(--sh-sm)]'
                        : 'text-[var(--ink)] hover:bg-[var(--hover)]'
                    } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={2.1} />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>

          {!sidebarCollapsed && (
            <div className="mt-5 mb-1.5 px-2 text-[11.5px] font-semibold text-[var(--ink-3)]">
              {t("toolsLabel")}
            </div>
          )}

          <ul className={`space-y-0.5 ${sidebarCollapsed ? 'mt-4' : ''}`}>
            {CATEGORIES.map((cat) => {
              const isActive = activeCatId === cat.id;
              const isExpanded = !!expandedCats[cat.id];
              return (
                <li key={cat.id} data-cat={cat.id}>
                  <div
                    className={`flex h-9 items-center rounded-[var(--r-sm)] transition-colors ${
                      isActive
                        ? 'border border-[var(--edge)] bg-[var(--cat)] text-[#111] shadow-[var(--sh-sm)]'
                        : 'text-[var(--ink)] hover:bg-[var(--hover)]'
                    }`}
                  >
                    <Link
                      href={`/${cat.id}/`}
                      prefetch={false}
                      aria-current={isActive ? 'page' : undefined}
                      title={sidebarCollapsed ? `${localizeCategory(cat, lang).label} (${cat.count})` : undefined}
                      className={`flex h-full min-w-0 flex-1 items-center gap-2.5 text-[13.5px] font-bold ${
                        sidebarCollapsed ? 'justify-center px-0' : 'ps-2'
                      }`}
                    >
                      <span
                        className="flex size-5 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-[var(--edge)] bg-[var(--cat)] text-[#111]"
                        aria-hidden="true"
                      >
                        <CategoryIcon category={cat.id} className="size-3" />
                      </span>
                      {!sidebarCollapsed && (
                        <span className="truncate">{localizeCategory(cat, lang).label}</span>
                      )}
                    </Link>

                    {!sidebarCollapsed && (
                      <>
                        <span
                          className={`pe-1 text-[11px] font-semibold tabular-nums ${
                            isActive ? 'text-[#111]/75' : 'text-[var(--ink-3)]'
                          }`}
                        >
                          {cat.count}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCat(cat.id)}
                          aria-label={`Expand ${localizeCategory(cat, lang).label}`}
                          aria-expanded={isExpanded}
                          className={`flex size-7 shrink-0 items-center justify-center rounded-[4px] ${
                            isActive
                              ? 'text-[#111] hover:bg-black/10'
                              : 'text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {isExpanded ? (
                            <ChevronDown className="size-3.5" />
                          ) : (
                            <ChevronRight className="size-3.5" />
                          )}
                        </button>
                      </>
                    )}
                  </div>

                  {!sidebarCollapsed && isExpanded && (
                    <ul className="my-1 ms-4 border-s border-[var(--edge)] ps-3 py-0.5 space-y-0.5">
                      {cat.sidebarQuick.map((slug) => {
                        const tool = TOOL_BY_SLUG[slug];
                        if (!tool) return null;
                        const activeT = activeToolSlug === slug;
                        return (
                          <li key={slug}>
                            <Link
                              href={`/tools/${slug}/`}
                              prefetch={false}
                              className={`block truncate rounded-[4px] px-2 py-1 text-[12.5px] font-semibold transition-colors ${
                                activeT
                                  ? 'bg-[var(--ink)] text-[var(--paper)]'
                                  : 'text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {tool.name}
                            </Link>
                          </li>
                        );
                      })}
                      <li>
                        <Link
                          href={`/${cat.id}/`}
                          prefetch={false}
                          className="block rounded-[4px] px-2 py-1 text-[12px] font-bold text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                        >
                          All {cat.count} &rarr;
                        </Link>
                      </li>
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="shrink-0 border-t border-[var(--edge)] p-3">
          <Link
            href="/privacy/"
            prefetch={false}
            className={`press flex h-9 w-full items-center justify-center gap-2 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] text-[13px] font-extrabold text-[#111] shadow-[var(--sh-sm)] ${
              sidebarCollapsed ? 'px-0' : 'px-3'
            }`}
          >
            <ShieldCheck className="size-4 shrink-0" strokeWidth={2.3} />
            {!sidebarCollapsed && <span>{t('privacy')}</span>}
          </Link>

          {!sidebarCollapsed && (
            <nav
              aria-label="Footer"
              className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-1 text-[12px] font-semibold text-[var(--ink-3)]"
            >
              <Link
                href="/contact/"
                prefetch={false}
                className={`hover:text-[var(--ink)] ${isContact ? 'text-[var(--ink)] underline' : ''}`}
              >
                {t('contact')}
              </Link>
              <Link
                href="/privacy/"
                prefetch={false}
                className={`hover:text-[var(--ink)] ${isPrivacy ? 'text-[var(--ink)] underline' : ''}`}
              >
                {t('privacy')}
              </Link>
              <Link
                href="/settings/"
                prefetch={false}
                className={`hover:text-[var(--ink)] ${isSettings ? 'text-[var(--ink)] underline' : ''}`}
              >
                Settings
              </Link>
            </nav>
          )}
        </div>
      </aside>

      {/* MOBILE TOP HEADER (< md) */}
      <header className="relative z-30 flex h-14 shrink-0 items-center gap-2 border-b border-[var(--edge)] bg-[var(--surface)] px-4 md:hidden">
        <Link href="/" prefetch={false} className="flex items-center gap-2" aria-label="SentinelTools Home">
          <BrandLogoMark className="size-6 shrink-0" />
          <span className="text-[15px] font-black tracking-[-0.03em] text-[var(--ink)]">
          SentinelTools
          </span>
        </Link>

        <div className="ms-auto flex items-center gap-1.5">
          {/* Mobile Local button */}
          <div className="relative" ref={mobileLocalRef}>
            <button
              type="button"
              onClick={() => setLocalOpen((v) => !v)}
              aria-expanded={localOpen}
              aria-controls="local-status-popover"
              className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] px-2.5 text-[12px] font-semibold text-[#111] shadow-[var(--sh-sm)]"
            >
              <span className="size-2 rounded-full border-[1.5px] border-[#111] bg-white" aria-hidden="true" />
              Local
            </button>
            {renderLocalPopover(true)}
          </div>

          {/* Mobile Language button */}
          <div className="relative" ref={mobileLangRef}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-label={`Language: ${currentLangObj.short}`}
              aria-expanded={langOpen}
              aria-haspopup="dialog"
              className={`inline-flex h-8 items-center gap-1 rounded-[var(--r-sm)] border border-[var(--edge)] px-2 text-[12px] font-bold shadow-[var(--sh-sm)] ${
                langOpen
                  ? 'bg-[var(--ink)] text-[var(--paper)]'
                  : 'bg-[var(--surface)] text-[var(--ink)]'
              }`}
            >
              <Languages className="size-3.5" aria-hidden="true" />
              <span className="sr-only">Language: </span>
              <span>{currentLangObj.short}</span>
              <ChevronDown className={`size-3 transition-transform ${langOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {renderLangPopover(true)}
          </div>

          <Link
            href="/privacy/"
            prefetch={false}
            aria-label={t('privacy')}
            className="flex size-8 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] text-[#111] shadow-[var(--sh-sm)]"
          >
            <ShieldCheck className="size-4" strokeWidth={2.2} />
          </Link>

          <Link
            href="/contact/"
            prefetch={false}
            aria-label={t('contact')}
            className="flex size-8 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--sh-sm)]"
          >
            <Mail className="size-4" strokeWidth={2} />
          </Link>
        </div>
      </header>

      {/* MAIN COLUMN */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* DESKTOP / TABLET TOP BAR */}
        <div className="relative z-20 hidden h-14 shrink-0 items-center gap-3 border-b border-[var(--edge)] bg-[var(--surface)] px-6 md:flex">
          {isHome ? (
            <>
              <p className="text-[12px] font-semibold text-[var(--ink-3)]">Dashboard</p>
              <span className="h-4 w-px bg-[var(--edge-strong)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                <kbd className="min-w-[20px] rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1 text-center font-mono text-[10.5px] leading-[16px] font-bold shadow-[1.5px_1.5px_0_var(--shadow-color)]">
                  Ctrl
                </kbd>
                <kbd className="min-w-[18px] rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1 text-center font-mono text-[10.5px] leading-[16px] font-bold shadow-[1.5px_1.5px_0_var(--shadow-color)]">
                  K
                </kbd>
                <span>search</span>
              </button>
            </>
          ) : isRecent ? (
            <p className="text-[12px] font-semibold text-[var(--ink-3)]">
              Library &middot; Recent
            </p>
          ) : isFavorites ? (
            <p className="text-[12px] font-semibold text-[var(--ink-3)]">
              Library &middot; Favorites
            </p>
          ) : activeCatId && activeCategoryMeta ? (
            <p className="flex items-center gap-3 text-[12px] font-semibold">
              <Link prefetch={false}
                href="/"
                className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:opacity-75"
              >
                <ArrowLeft className="size-3.5" />
                Home
              </Link>
              <span className="h-4 w-px bg-[var(--edge-strong)]" />
              <span className="text-[var(--ink-3)]">
                {activeCategoryMeta.index} / 14 &middot; {localizeCategory(activeCategoryMeta, lang).label}
              </span>
            </p>
          ) : activeTool && activeCategoryMeta ? (
            <p className="flex items-center gap-3 text-[12px] font-semibold">
              <Link prefetch={false}
                href={`/${activeCategoryMeta.id}/`}
                className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:opacity-75"
              >
                <ArrowLeft className="size-3.5" />
                {localizeCategory(activeCategoryMeta, lang).label}
              </Link>
              <span className="h-4 w-px bg-[var(--edge-strong)]" />
              <span className="truncate text-[var(--ink-3)]">{activeTool.name}</span>
            </p>
          ) : (
            <p className="flex items-center gap-3 text-[12px] font-semibold">
              <Link prefetch={false}
                href="/"
                className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:opacity-75"
              >
                <ArrowLeft className="size-3.5" />
                Home
              </Link>
              <span className="h-4 w-px bg-[var(--edge-strong)]" />
              <span className="capitalize text-[var(--ink-3)]">
                {cleanPath.replace('/', '') || 'Dashboard'}
              </span>
            </p>
          )}

          {/* Right Controls */}
          <div className="ms-auto flex items-center gap-2">
              <div className="relative" ref={langRef}>
                <button
                  type="button"
                  onClick={() => setLangOpen((v) => !v)}
                  aria-label={`Language: ${currentLangObj.short}`}
                  aria-expanded={langOpen}
                  aria-haspopup="dialog"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-2.5 text-[12px] font-bold text-[var(--ink)] shadow-[var(--sh-sm)] hover:border-[var(--edge-strong)]"
                >
                  <Languages className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">Language: </span>
                  <span>{currentLangObj.short}</span>
                  <ChevronDown className="size-3" aria-hidden="true" />
                </button>
                {renderLangPopover(false)}
              </div>

            <div className="relative" ref={localRef}>
              <button
                type="button"
                onClick={() => setLocalOpen((v) => !v)}
                aria-expanded={localOpen}
                aria-controls="local-status-popover"
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] px-3 text-[12px] font-semibold text-[#111] shadow-[var(--sh-sm)] hover:brightness-95"
              >
                <span className="size-2 rounded-full border-[1.5px] border-[#111] bg-white" aria-hidden="true" />
                Local
              </button>
              {renderLocalPopover(false)}
            </div>

                <button
                  type="button"
                  onClick={toggleDark}
                  aria-label="Toggle color theme"
                  className="flex size-8 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--sh-sm)] hover:border-[var(--edge-strong)]"
                >
                  {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </button>

                <Link
                  href="/settings/"
                  prefetch={false}
                  aria-label="Settings"
                  className="flex size-8 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--sh-sm)] hover:border-[var(--edge-strong)]"
                >
                  <Settings className="size-4" />
                </Link>
          </div>
        </div>

        {/* SCROLLABLE MAIN CONTENT */}
        <main id="main" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION (< md) */}
      <nav
        aria-label="Primary"
        className="relative z-20 flex h-16 shrink-0 items-stretch border-t border-[var(--edge)] bg-[var(--surface)] md:hidden"
      >
        <Link
          href="/"
          prefetch={false}
          className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            isHome ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'
          }`}
        >
          {isHome && (
            <span className="absolute top-0 inset-x-3 h-[3px] bg-[var(--ink)]" />
          )}
          <Home className="size-5" strokeWidth={2} />
          <span>Home</span>
        </Link>

        <Link
          href="/images/"
          prefetch={false}
          className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            activeCatId ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'
          }`}
        >
          {activeCatId && (
            <span className="absolute top-0 inset-x-3 h-[3px] bg-[var(--ink)]" />
          )}
          <LayoutGrid className="size-5" strokeWidth={2} />
          <span>Browse</span>
        </Link>

        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search tools"
            className="press flex size-11 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--yellow)] text-[#111] shadow-[var(--sh-sm)]"
          >
            <Search className="size-5" strokeWidth={2.4} />
          </button>
        </div>

        <Link
          href="/recent/"
          prefetch={false}
          className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            isRecent ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'
          }`}
        >
          {isRecent && (
            <span className="absolute top-0 inset-x-3 h-[3px] bg-[var(--ink)]" />
          )}
          <Clock className="size-5" strokeWidth={2} />
          <span>Recent</span>
        </Link>

        <Link
          href="/settings/"
          prefetch={false}
          className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            isSettings ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'
          }`}
        >
          {isSettings && (
            <span className="absolute top-0 inset-x-3 h-[3px] bg-[var(--ink)]" />
          )}
          <Settings className="size-5" strokeWidth={2} />
          <span>{t("settings")}</span>
        </Link>
      </nav>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
