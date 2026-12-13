'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, WifiOff, Cpu, Trash2 } from 'lucide-react';
import { useLang } from '@/lib/LangContext';

export default function PrivacyPage() {
  const { t } = useLang();

  const cards = [
    { icon: Cpu, title: t('privCard1Title'), body: t('privCard1Body') },
    { icon: Lock, title: t('privCard2Title'), body: t('privCard2Body') },
    { icon: WifiOff, title: t('privCard3Title'), body: t('privCard3Body') },
    { icon: Trash2, title: t('privCard4Title'), body: t('privCard4Body') },
  ];

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 py-8 sm:px-6 md:px-10 md:py-10 space-y-8">
      <header className="max-w-[672px] border-b border-[var(--edge)] pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--edge)] bg-[var(--mint)] px-3 py-1 text-[12px] font-bold text-[#111]">
          <ShieldCheck className="size-4" />
          {t('privacyCenter')}
        </div>
        <h1 className="mt-4 text-[48px] leading-[0.95] font-extrabold tracking-[-0.04em] md:text-[72px]">
          {t('privacyHero')}
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-2)]">
          {t('privacyIntro')}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {cards.map((card) => {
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
          {t('openSettings')}
        </Link>
        <Link prefetch={false} href="/" className="jk-btn">
          {t('backToDashboard')}
        </Link>
      </div>
    </div>
  );
}
