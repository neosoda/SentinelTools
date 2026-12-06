'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Coffee,
  Mail,
  Users,
  ArrowRight,
  Clock,
  Star,
  Shield,
  WifiOff,
  UserX,
  CloudOff,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  MOST_USED,
  QUICK_ACTIONS,
  TOOL_BY_SLUG,
  TOOLS,
  type CategoryId,
} from '@/data/catalog';
import { getFavorites, getRecent, type RecentItem } from '@/lib/storage';
import { CategoryIcon, ToolIcon } from '@/components/Icons';
import { UniversalDropzone } from '@/components/UniversalDropzone';
import { FeaturedIllustration } from '@/components/FeaturedIllustrations';

// 10 neutral module cards with clean geometric SVG <img> assets (12 images total with top & bottom)
const PARTNER_SLOTS = [
  { name: 'VectorBase', desc: 'Fast embedded storage for local apps', img: '/partners/slot-1.svg' },
  { name: 'EdgeFetch', desc: 'Reliable web data workflows at scale', img: '/partners/slot-2.svg' },
  { name: 'CraftStudio', desc: 'Playful tactile design packs for makers', img: '/partners/slot-3.svg' },
  { name: 'ByteForge', desc: 'Build systems tools from scratch', img: '/partners/slot-4.svg' },
  { name: 'DeskGrid', desc: 'Minimalist workspace accessories & mats', img: '/partners/slot-5.svg' },
  { name: 'IndexClub', desc: 'Independent research community for builders', img: '/partners/slot-6.svg' },
  { name: 'LaunchPad', desc: 'Connect directly with early-stage teams', img: '/partners/slot-7.svg' },
  { name: 'PulseFlow', desc: 'Real-time signal tracking for analysts', img: '/partners/slot-8.svg', badge: 'New' },
  { name: 'StatDeck', desc: 'Structured data insights in seconds', img: '/partners/slot-9.svg' },
  { name: 'OpenGrid', desc: 'Open source workspace for local tools', img: '/partners/slot-10.svg', tag: 'Open source' },
];

const HOME_SHOWCASE_CONFIG: {
  id: CategoryId;
  featured: string[];
  rest: string[];
  extraRow?: string[];
  alsoHeading?: string;
  gridClass: string;
  featuredGridClass: string;
  horizontalRow?: boolean;
  useH3ForRest?: boolean;
}[] = [
  {
    id: 'images',
    featured: ['photo-editor', 'screenshot-studio', 'image-compress'],
    rest: ['image-convert', 'image-resize', 'image-crop', 'image-rotate', 'image-metadata', 'remove-metadata', 'image-optimizer', 'batch-resize'],
    gridClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    featuredGridClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    useH3ForRest: true,
  },
  {
    id: 'pdf',
    featured: ['pdf-editor', 'pdf-studio', 'pdf-compress'],
    rest: ['images-to-pdf', 'pdf-viewer', 'pdf-split', 'pdf-extract', 'pdf-delete-pages', 'pdf-reorder', 'pdf-rotate', 'pdf-duplicate'],
    gridClass: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-4',
    featuredGridClass: 'grid-cols-1 md:grid-cols-3',
    useH3ForRest: false,
  },
  {
    id: 'data',
    featured: ['csv-studio', 'json-studio'],
    rest: ['csv-analyzer', 'csv-cleaner', 'csv-chart', 'csv-duplicates', 'csv-missing', 'csv-split-column'],
    alsoHeading: 'Also in Data',
    gridClass: 'grid-cols-1 lg:grid-cols-3',
    featuredGridClass: 'grid-cols-1 lg:grid-cols-2',
    useH3ForRest: false,
  },
  {
    id: 'developer',
    featured: ['regex-tester'],
    rest: [
      'diff-checker', 'jwt-decoder', 'regex-library', 'base64', 'base64-decode',
      'url-encoder', 'url-decoder', 'html-entities', 'html-decode', 'hash-generator',
      'uuid-generator', 'nanoid-generator', 'timestamp-converter', 'sql-formatter',
      'sql-minifier', 'yaml-formatter', 'yaml-json',
    ],
    gridClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    featuredGridClass: 'grid-cols-1 max-w-xl',
    useH3ForRest: false,
  },
  {
    id: 'text',
    featured: ['markdown-editor', 'latex-editor', 'text-cleaner'],
    rest: [
      'markdown-preview', 'text-analyzer', 'word-counter', 'character-counter', 'reading-time',
      'remove-duplicate-lines', 'sort-lines', 'reverse-lines', 'remove-empty-lines', 'extract-urls',
    ],
    extraRow: ['extract-emails', 'extract-hashtags'],
    gridClass: '',
    featuredGridClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    horizontalRow: true,
    useH3ForRest: true,
  },
  {
    id: 'design',
    featured: ['color-tools', 'gradient-generator'],
    rest: ['palette-generator', 'css-shadow', 'border-radius', 'contrast-checker', 'type-scale', 'font-pairing'],
    alsoHeading: 'Also in Design',
    gridClass: 'grid-cols-1 lg:grid-cols-3',
    featuredGridClass: 'grid-cols-1 lg:grid-cols-2',
    useH3ForRest: false,
  },
  {
    id: 'files',
    featured: [],
    rest: ['file-inspector', 'zip-tool', 'batch-images', 'zip-create', 'file-type-detector'],
    gridClass: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    featuredGridClass: 'grid-cols-1',
    useH3ForRest: true,
  },
  {
    id: 'utilities',
    featured: [],
    rest: [
      'scientific-calculator-pro', 'unit-converter', 'compound-interest', 'qr-generator',
      'unix-timestamp', 'aspect-ratio', 'length-converter', 'weight-converter',
      'temperature-converter', 'speed-converter', 'area-converter',
    ],
    gridClass: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    featuredGridClass: 'grid-cols-1',
    useH3ForRest: false,
  },
  {
    id: 'business',
    featured: ['invoice-generator', 'receipt-generator'],
    rest: ['bill-generator', 'expense-report', 'packing-slip', 'profit-margin', 'markup-calculator', 'break-even-calculator'],
    alsoHeading: 'Also in Business',
    gridClass: 'grid-cols-1 lg:grid-cols-3',
    featuredGridClass: 'grid-cols-1 lg:grid-cols-2',
    useH3ForRest: false,
  },
  {
    id: 'social',
    featured: ['social-image-maker', 'social-character-counter', 'caption-formatter'],
    rest: [
      'social-image-resizer', 'instagram-post-image', 'instagram-story-image',
      'x-post-image', 'x-header-image', 'linkedin-post-image', 'linkedin-banner-image',
      'youtube-thumbnail-image', 'youtube-banner-image', 'og-image-maker',
    ],
    extraRow: ['profile-picture-maker', 'line-break-formatter'],
    gridClass: '',
    featuredGridClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    horizontalRow: true,
    useH3ForRest: true,
  },
  {
    id: 'media',
    featured: ['audio-inspector', 'audio-trimmer', 'video-frames'],
    rest: [
      'audio-waveform', 'video-inspector', 'video-thumbnails', 'video-to-gif',
      'gif-frames', 'audio-spectrogram', 'extract-audio', 'audio-volume',
      'audio-fade', 'video-trim',
    ],
    extraRow: ['video-crop', 'video-compress'],
    gridClass: '',
    featuredGridClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    horizontalRow: true,
    useH3ForRest: true,
  },
];

export default function HomePage() {
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const load = () => {
      setRecent(getRecent());
      setFavorites(getFavorites());
    };
    load();
    window.addEventListener('sentinelstudio-storage-change', load);
    return () => window.removeEventListener('sentinelstudio-storage-change', load);
  }, []);

  const browseCategories = CATEGORIES.filter((c) => !c.isCareer);

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 md:px-10 md:py-10 space-y-24">
      {/* HERO SECTION */}
      <section
        aria-label="SentinelTools overview"
        className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10"
      >
        {/* Left Hero Column */}
        <div className="min-w-0">
          <div className="max-w-[544px]">
            <p className="flex flex-wrap items-center gap-2.5 text-[12px] font-semibold text-[#3a372f]">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[var(--mint)] border border-[var(--success)]" />
                SentinelTools &middot; runs in your browser
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--edge)] bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-[#3a372f] shadow-[var(--sh-sm)]">
                <Users className="size-3.5" />
                3,000,000+ runs
              </span>
            </p>

            <h1 className="mt-4 text-[42px] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-[56px] lg:text-[63px]">
              Everything
              <br />
              you need.
              <br />
              <span className="text-[0.6em] font-bold tracking-[-0.03em]">
                Right in your{' '}
                <span className="mark mt-2 bg-[var(--yellow)] px-2">browser.</span>
              </span>
            </h1>

            <p className="mt-5 text-[15.5px] leading-relaxed text-[var(--ink-2)]">
              Images. PDFs. Data. Code. Files.{' '}
              <strong className="font-bold text-[var(--ink)]">
                All processed directly inside your browser
              </strong>
              , your files never leave this device.
            </p>

            <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-3)]">
              {TOOLS.length} free tools to edit photos, compress images, merge and sign PDFs,
              clean up data, format code and convert files. No sign-up, no install.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                prefetch={false}
                href="/contact/"
                className="press inline-flex h-10 items-center gap-2 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--yellow)] px-4 text-[13.5px] font-extrabold text-[#111] shadow-[var(--sh-sm)]"
              >
                <Coffee className="size-4" strokeWidth={2.3} />
                Buy me a coffee
              </Link>
              <Link
                prefetch={false}
                href="/contact/"
                className="press inline-flex h-10 items-center gap-2 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-4 text-[13.5px] font-bold text-[var(--ink)] shadow-[var(--sh-sm)]"
              >
                <Mail className="size-4" strokeWidth={2.1} />
                Contact
              </Link>
            </div>
          </div>

          <UniversalDropzone />
        </div>

        {/* Right Showcase Panel (visible below dropzone on mobile/tablet too, matching original) */}
        <div className="flex flex-col">
          <div className="card overflow-hidden flex flex-col h-full">
            <Link prefetch={false}
              href="/data/"
              className="flex items-center gap-3 border-b border-[var(--edge)] bg-[var(--surface)] px-4 py-3.5 hover:bg-[var(--hover)]"
            >
              <img
                src="/partners/engine.svg"
                alt=""
                width={28}
                height={28}
                className="size-7 shrink-0 rounded-[6px]"
              />
              <span className="text-[12.5px] font-bold text-[var(--ink)]">
                Powered by Local Engine
              </span>
              <span className="truncate text-[12px] text-[var(--ink-3)]">
                &middot; Zero-upload browser toolkit
              </span>
              <ArrowRight className="ms-auto size-3.5 text-[var(--ink-3)]" />
            </Link>

            <div className="border-b border-[var(--edge)] bg-[var(--paper)]/60 px-4 py-2 text-[11.5px] font-semibold text-[var(--ink-3)]">
              Featured modules
            </div>

            <ul className="grid flex-1 grid-cols-1 sm:grid-cols-2 divide-y sm:divide-x divide-[var(--line-soft)]">
              {PARTNER_SLOTS.map((slot) => (
                <li key={slot.name}>
                  <Link prefetch={false}
                    href="/developer/"
                    className="group flex h-full items-start gap-3 p-3.5 transition-colors hover:bg-[var(--hover)]"
                  >
                    <img
                      src={slot.img}
                      alt=""
                      width={36}
                      height={36}
                      className="size-9 shrink-0 rounded-[8px] border border-[var(--edge)] shadow-[var(--sh-sm)]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[13px] font-extrabold text-[var(--ink)]">
                          {slot.name}
                        </span>
                        {slot.badge && (
                          <span className="rounded bg-[var(--acid)] px-1.5 py-0.5 text-[10px] font-extrabold text-[#111] border border-[var(--edge)]">
                            {slot.badge}
                          </span>
                        )}
                        {slot.tag && (
                          <span className="rounded-full border border-[var(--edge)] bg-[var(--paper)] px-1.5 py-0.5 text-[9.5px] font-semibold text-[var(--ink-3)]">
                            {slot.tag}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--ink-3)]">
                        {slot.desc}
                      </p>
                    </div>
                    <ArrowRight className="mt-1 size-3.5 shrink-0 text-[var(--ink-4)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
                  </Link>
                </li>
              ))}
            </ul>

            <Link prefetch={false}
              href="/contact/"
              className="flex items-center gap-3 border-t border-[var(--edge)] bg-[var(--paper-2)]/70 px-4 py-3 hover:bg-[var(--hover)]"
            >
              <img
                src="/partners/avatar.svg"
                alt=""
                width={36}
                height={36}
                className="size-9 shrink-0 rounded-full border border-[var(--edge)]"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-extrabold text-[var(--ink)]">
                  Want to suggest a tool?
                </div>
                <div className="text-[11.5px] font-semibold text-[var(--ink-3)]">
                  Get in touch &rarr;
                </div>
              </div>
              <Mail className="size-4 text-[var(--ink-3)]" />
            </Link>
          </div>
        </div>
      </section>

      {/* MOBILE HORIZONTAL CATEGORY PILLS */}
      <nav
        aria-label="Categories"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden"
      >
        {CATEGORIES.map((cat) => (
          <Link prefetch={false}
            key={cat.id}
            href={`/${cat.id}/`}
            data-cat={cat.id}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-[12.5px] font-bold text-[var(--ink)] shadow-[var(--sh-sm)]"
          >
            <CategoryIcon category={cat.id} className="size-3.5" />
            <span>{cat.label}</span>
          </Link>
        ))}
      </nav>

      {/* QUICK ACTIONS: 12 horizontal on mobile, 4 per row at 768px, 6 per row at 1440px */}
      <section aria-labelledby="quick-h">
        <div className="mb-4 flex items-center gap-3">
          <h2 id="quick-h" className="text-[21px] font-extrabold tracking-[-0.025em]">
            Quick actions
          </h2>
          <div className="h-px flex-1 bg-[var(--edge)]" />
        </div>
        <ul className="flex gap-2.5 overflow-x-auto pb-1 md:grid md:grid-cols-4 md:overflow-visible lg:grid-cols-6">
          {QUICK_ACTIONS.map((slug) => {
            const tool = TOOL_BY_SLUG[slug];
            if (!tool) return null;
            return (
              <li key={slug} className="shrink-0 md:shrink">
                <Link prefetch={false}
                  href={`/tools/${slug}/`}
                  data-cat={tool.primaryCategory}
                  className="card card-interactive flex items-center gap-2.5 px-3 py-2.5"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                    <ToolIcon slug={slug} category={tool.primaryCategory} className="size-3.5" />
                  </span>
                  <span className="whitespace-nowrap md:truncate text-[12.5px] font-bold text-[var(--ink)]">
                    {tool.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* YOUR WORKSPACE: RECENT FILES + FAVORITES */}
      <section
        aria-label="Your workspace"
        className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
      >
        <div>
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <h2 className="text-[21px] font-extrabold tracking-[-0.025em]">Recent files</h2>
            <Link prefetch={false}
              href="/recent/"
              className="text-[12.5px] font-bold text-[var(--ink-3)] hover:text-[var(--ink)]"
            >
              All &rarr;
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="card-flat stripes flex flex-col items-start gap-2.5 p-6">
              <span className="flex size-10 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--yellow)] text-[#111] shadow-[var(--sh-sm)]">
                <Clock className="size-5" />
              </span>
              <h3 className="text-[16px] font-extrabold">Nothing here yet</h3>
              <p className="max-w-[448px] text-[13px] leading-relaxed text-[var(--ink-3)]">
                Files you open show up here so you can pick up where you left off. Only
                names and thumbnails are kept, in this browser.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {recent.slice(0, 4).map((item) => (
                <li key={item.id}>
                  <Link prefetch={false}
                    href={`/tools/${item.toolSlug}/`}
                    data-cat={item.category}
                    className="card card-interactive flex items-center gap-3 p-3.5"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[6px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                      <CategoryIcon category={item.category} className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-bold text-[var(--ink)]">
                        {item.fileName || item.toolName}
                      </div>
                      <div className="truncate text-[11.5px] text-[var(--ink-3)]">
                        {item.toolName}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <h2 className="text-[21px] font-extrabold tracking-[-0.025em]">Your tools</h2>
            <Link prefetch={false}
              href="/favorites/"
              className="text-[12.5px] font-bold text-[var(--ink-3)] hover:text-[var(--ink)]"
            >
              Favorites &rarr;
            </Link>
          </div>

          {favorites.length === 0 ? (
            <div className="card-flat stripes flex flex-col items-start gap-2.5 p-6">
              <span className="flex size-10 items-center justify-center rounded-[8px] border border-[var(--edge)] bg-[var(--yellow)] text-[#111] shadow-[var(--sh-sm)]">
                <Star className="size-5" />
              </span>
              <h3 className="text-[16px] font-extrabold">Pin your favorites</h3>
              <p className="text-[13px] leading-relaxed text-[var(--ink-3)]">
                Tap the star on any tool to keep it here. Favorites are stored in this browser.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {favorites.slice(0, 4).map((slug) => {
                const tool = TOOL_BY_SLUG[slug];
                if (!tool) return null;
                return (
                  <li key={slug}>
                    <Link prefetch={false}
                      href={`/tools/${slug}/`}
                      data-cat={tool.primaryCategory}
                      className="card card-interactive flex items-center gap-2.5 px-3 py-2.5"
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                        <ToolIcon slug={slug} category={tool.primaryCategory} className="size-3.5" />
                      </span>
                      <span className="truncate text-[13px] font-bold">{tool.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* MOST USED: 1 per row on 390px, 2 per row at 768px & 1440px */}
      <section
        aria-labelledby="most-h"
        className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_minmax(0,1fr)]"
      >
        <div className="max-w-[320px]">
          <span className="inline-block rounded-[4px] border border-[var(--edge)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-3)]">
            Curated
          </span>
          <h2 id="most-h" className="mt-2.5 text-[24px] font-extrabold tracking-[-0.03em]">
            Most used
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-3)]">
            The tools people reach for every day. Hand-picked, we don&rsquo;t track usage.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {MOST_USED.map((item) => {
            const tool = TOOL_BY_SLUG[item.slug];
            if (!tool) return null;
            return (
              <li key={item.slug}>
                <Link prefetch={false}
                  href={`/tools/${item.slug}/`}
                  data-cat={tool.primaryCategory}
                  className="card card-interactive flex items-center gap-3 px-3.5 py-2.5"
                >
                  <span className="font-mono text-[11.5px] font-bold text-[var(--ink-3)] tabular-nums">
                    {item.num}
                  </span>
                  <span className="size-2.5 shrink-0 rounded-full border border-[var(--edge)] bg-[var(--cat)]" />
                  <span className="truncate text-[13.5px] font-bold text-[var(--ink)]">
                    {tool.name}
                  </span>
                  <span className="ms-auto shrink-0 text-[11.5px] font-semibold text-[var(--ink-3)]">
                    {item.catLabel}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* BROWSE 548 TOOLS: 2 per row at 390px, 3 per row at 768px, 6 per row at 1440px */}
      <section aria-labelledby="cats-h">
        <div className="mb-4 flex items-center gap-3">
          <h2 id="cats-h" className="text-[24px] font-extrabold tracking-[-0.03em]">
            Browse {TOOLS.length} tools
          </h2>
          <div className="h-px flex-1 bg-[var(--edge)]" />
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {browseCategories.map((cat) => (
            <li key={cat.id}>
              <Link prefetch={false}
                href={`/${cat.id}/`}
                data-cat={cat.id}
                className="card card-interactive flex flex-col justify-between p-4"
                style={{
                  background: 'color-mix(in srgb, var(--cat) 24%, var(--surface))',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-8 items-center justify-center rounded-[6px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                    <CategoryIcon category={cat.id} className="size-4" />
                  </span>
                  <span className="font-mono text-[12px] font-bold text-[var(--ink-2)] tabular-nums">
                    {cat.count}
                  </span>
                </div>
                <div className="mt-4 text-[14.5px] font-extrabold text-[var(--ink)]">
                  {cat.label}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* CATEGORY SHOWCASE SECTIONS */}
      {HOME_SHOWCASE_CONFIG.map((cfg) => {
        const cat = CATEGORY_BY_ID[cfg.id];
        if (!cat) return null;
        const featured = cfg.featured.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
        const rest = cfg.rest.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);

        return (
          <section
            key={cat.id}
            id={`sec-${cat.id}`}
            aria-labelledby={`heading-${cat.id}`}
            data-cat={cat.id}
            className="scroll-mt-6 space-y-5"
          >
            <header className="flex flex-wrap items-end justify-between gap-8 p-0">
              <div className="max-w-[576px]">
                <div className="flex items-center gap-2 text-[12px] font-bold text-[var(--ink-3)]">
                  <span className="rounded border border-[var(--edge)] bg-[var(--cat)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#111]">
                    {cat.index}
                  </span>
                  <span>{cat.label}</span>
                </div>
                <h2
                  id={`heading-${cat.id}`}
                  className="mt-2 text-[24px] font-extrabold tracking-[-0.03em]"
                >
                  {cat.heading}
                </h2>
                <p className="mt-1 text-[14px] text-[var(--ink-3)]">{cat.description}</p>
              </div>
              <Link prefetch={false}
                href={`/${cat.id}/`}
                className="press inline-flex h-9 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-3.5 text-[12.5px] font-bold text-[var(--ink)] shadow-[var(--sh-sm)]"
              >
                All {cat.count} {cat.label} tools &rarr;
              </Link>
            </header>

            <div className="h-px bg-[var(--edge)]" />

            {featured.length > 0 && (
              <div className={`grid gap-4 ${cfg.featuredGridClass}`}>
                {featured.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}/`}
                    prefetch={false}
                    className="card card-interactive flex flex-col overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-4 py-2.5 text-[11.5px] font-semibold text-[var(--ink-3)]">
                      <span>{cat.label}</span>
                      <span>Featured</span>
                    </div>
                    <div
                      className="stripes h-[132px] border-y border-[var(--line-soft)]"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--cat) 18%, var(--surface))',
                      }}
                    >
                      <FeaturedIllustration slug={tool.slug} />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-[6px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                          <ToolIcon slug={tool.slug} category={cat.id} className="size-3.5" />
                        </span>
                        <h3 className="text-[21px] font-extrabold tracking-[-0.02em] text-[var(--ink)]">
                          {tool.name}
                        </h3>
                      </div>
                      <p className="mt-2 text-[13px] leading-snug text-[var(--ink-3)]">
                        {tool.desc}
                      </p>
                      <div className="mt-4 flex justify-end text-[12.5px] font-bold text-[var(--ink)]">
                        Open &rarr;
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {cfg.alsoHeading && (
              <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                {cfg.alsoHeading}
              </p>
            )}

            <ul
              className={
                cfg.horizontalRow
                  ? 'flex gap-3 overflow-x-auto pb-2'
                  : `grid gap-3 ${cfg.gridClass}`
              }
            >
              {rest.map((tool) => (
                <li
                  key={tool.slug}
                  className={cfg.horizontalRow ? 'w-[220px] shrink-0' : undefined}
                >
                  <Link
                    href={`/tools/${tool.slug}/`}
                    prefetch={false}
                    className="card card-interactive flex h-full flex-col justify-between p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                          <ToolIcon slug={tool.slug} category={cat.id} className="size-3" />
                        </span>
                        {cfg.useH3ForRest ? (
                          <h3 className="truncate text-[14px] font-extrabold text-[var(--ink)]">
                            {tool.name}
                          </h3>
                        ) : (
                          <div className="truncate text-[14px] font-extrabold text-[var(--ink)]">
                            {tool.name}
                          </div>
                        )}
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-[var(--ink-3)]">
                        {tool.desc}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {cfg.extraRow && cfg.extraRow.length > 0 && (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-xl">
                {cfg.extraRow
                  .map((s) => TOOL_BY_SLUG[s])
                  .filter(Boolean)
                  .map((tool) => (
                    <li key={tool.slug}>
                      <Link
                        href={`/tools/${tool.slug}/`}
                        prefetch={false}
                        className="card card-interactive flex h-full flex-col justify-between p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-[5px] border border-[var(--edge)] bg-[var(--cat)] text-[#111]">
                              <ToolIcon slug={tool.slug} category={cat.id} className="size-3" />
                            </span>
                            <h3 className="truncate text-[14px] font-extrabold text-[var(--ink)]">
                              {tool.name}
                            </h3>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-[var(--ink-3)]">
                            {tool.desc}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </section>
        );
      })}

      {/* 12 PRIVACY & SECURITY SECTION */}
      <section aria-labelledby="sec-privacy" data-cat="security" className="p-0">
        <div
          className="card-flat overflow-hidden p-6 md:p-8"
          style={{
            background: 'color-mix(in srgb, var(--cyan) 16%, var(--surface))',
          }}
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[576px]">
              <div className="flex items-center gap-2 text-[12px] font-bold text-[var(--ink-3)]">
                <span className="rounded border border-[var(--edge)] bg-[var(--cyan)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#111]">
                  12
                </span>
                <span>Privacy</span>
              </div>
              <h2
                id="sec-privacy"
                className="mt-2 text-[24px] font-extrabold tracking-[-0.03em]"
              >
                Your files are processed locally.
              </h2>
            </div>
            <Link
              href="/privacy/"
              prefetch={false}
              className="border-b-2 border-[var(--ink)] pb-0.5 text-[13px] font-bold text-[var(--ink)] hover:opacity-75"
            >
              How it works &rarr;
            </Link>
          </div>

          <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              { icon: Shield, title: 'No uploads', desc: 'Files are read by this tab and processed with browser APIs.' },
              { icon: UserX, title: 'No account', desc: 'Nothing to sign in to. No tracking of your files.' },
              { icon: CloudOff, title: 'No cloud AI', desc: 'No external processing services, ever.' },
              { icon: WifiOff, title: 'Works offline', desc: 'Once loaded, the tools keep working without a connection.' },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <li key={p.title} className="card p-4">
                  <Icon className="size-5 text-[var(--ink)]" strokeWidth={2.2} />
                  <div className="mt-2.5 text-[14.5px] font-extrabold">{p.title}</div>
                  <p className="mt-1 text-[12.5px] leading-snug text-[var(--ink-3)]">{p.desc}</p>
                </li>
              );
            })}
          </ul>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[14px] font-extrabold">Privacy tools &middot; 36</div>
              <Link href="/security/" prefetch={false} className="text-[12.5px] font-bold text-[var(--ink)] hover:underline">
                All 36 &rarr;
              </Link>
            </div>
            <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {[
                'password-generator',
                'text-redactor',
                'passphrase-generator',
                'random-string',
                'secret-generator',
                'exif-viewer',
                'exif-remover',
                'jwt-inspect',
              ].map((slug) => {
                const tool = TOOL_BY_SLUG[slug];
                if (!tool) return null;
                return (
                  <li key={slug}>
                    <Link
                      href={`/tools/${slug}/`}
                      prefetch={false}
                      className="card card-interactive block p-3.5"
                    >
                      <div className="text-[13.5px] font-extrabold text-[var(--ink)]">{tool.name}</div>
                      <p className="mt-1 line-clamp-2 text-[12px] text-[var(--ink-3)]">{tool.desc}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="flex flex-wrap items-center gap-4 border-t border-[var(--edge)] pt-6 pb-0">
        <p className="text-[28px] leading-none font-extrabold tracking-[-0.04em]">
          SentinelTools.
        </p>
        <p className="text-[14px] font-medium text-[var(--ink-2)]">
          Nothing leaves your device.
        </p>
        <Link prefetch={false}
          href="/contact/"
          className="press inline-flex h-9 items-center gap-2 rounded-md border border-[var(--edge)] bg-[var(--yellow)] px-3 text-[13px] font-black text-[#111] shadow-[var(--sh-sm)]"
        >
          <Coffee className="size-4" strokeWidth={2.5} />
          Buy me a coffee
        </Link>
        <nav
          aria-label="Footer categories"
          className="ms-auto flex flex-wrap gap-3.5 text-[12px] font-semibold text-[var(--ink-3)]"
        >
          {browseCategories.map((c) => (
            <Link prefetch={false} key={c.id} href={`/${c.id}/`} className="hover:text-[var(--ink)]">
              {c.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
