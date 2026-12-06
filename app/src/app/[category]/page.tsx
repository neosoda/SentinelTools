import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  TOOL_BY_SLUG,
  type CategoryId,
} from '@/data/catalog';
import { CategoryView } from '@/components/CategoryView';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = CATEGORY_BY_ID[category as CategoryId];
  if (!meta) return { title: 'Category | SentinelTools' };
  return {
    title: `${meta.label} Tools | Free, No Upload | SentinelTools`,
    description: `${meta.count} free ${meta.label.toLowerCase()} tools. ${meta.description} Everything runs in your browser.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = CATEGORY_BY_ID[category as CategoryId];
  if (!meta) notFound();

  const featured = meta.featuredSlugs.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  const popular = meta.popularSlugs.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  const all = meta.toolSlugs.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);

  if (meta.isCareer) {
    return (
      <div className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 md:px-10 md:py-10 space-y-8" data-cat="career">
        <header
          className="relative overflow-hidden rounded-[var(--r-lg)] border border-[var(--edge)] p-6 md:p-10 shadow-[var(--sh)]"
          style={{ backgroundColor: meta.bannerBg }}
        >
          <div className="max-w-[672px]">
            <div className="flex items-center gap-2 text-[12px] font-bold text-[#4d4943]">
              <span className="rounded border border-[var(--edge)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#111]">
                00
              </span>
              <span>Category</span>
            </div>
            <h1 className="mt-3 text-[48px] leading-[0.95] font-extrabold tracking-[-0.04em] text-[#111] md:text-[80px]">
              Career
            </h1>
            <p className="mt-3 text-[16px] text-[#3a372f]">
              Opportunities and browser utilities to grow your career.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="card p-6 space-y-3">
            <span className="inline-block rounded border border-[var(--edge)] bg-[var(--paper-2)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-3)]">
              Featured Resource
            </span>
            <h2 className="text-[22px] font-extrabold">Founder &amp; Builder Network</h2>
            <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
              Build your builder profile in minutes and connect directly with startups and engineering teams without endless cover letters.
            </p>
            <div className="pt-2">
              <Link prefetch={false} href="/business/" className="jk-btn jk-btn-primary">
                Explore Business &amp; Freelance Tools &rarr;
              </Link>
            </div>
          </div>

          <div className="card p-6 space-y-3">
            <span className="inline-block rounded border border-[var(--edge)] bg-[var(--paper-2)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-3)]">
              Local Tool
            </span>
            <h2 className="text-[22px] font-extrabold">Freelance Rate &amp; Salary Suite</h2>
            <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
              Calculate hourly vs annual salary, target freelance rates, invoices, and PDF portfolios right inside your browser.
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <Link prefetch={false} href="/tools/salary-calculator/" className="jk-btn">
                Salary Calculator
              </Link>
              <Link prefetch={false} href="/tools/freelance-rate-calculator/" className="jk-btn">
                Freelance Rate
              </Link>
              <Link prefetch={false} href="/tools/invoice-generator/" className="jk-btn">
                Invoice Generator
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <CategoryView
      meta={meta}
      featured={featured}
      popular={popular}
      all={all}
    />
  );
}
