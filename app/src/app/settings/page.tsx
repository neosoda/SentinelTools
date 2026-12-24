'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sun, Moon, Monitor, Trash2, Check } from 'lucide-react';
import {
  clearAllData,
  getSettings,
  updateSettings,
  type AppSettings,
  type ThemePref,
} from '@/lib/storage';
import { useLang } from '@/lib/LangContext';

export default function SettingsPage() {
  const { t } = useLang();
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'light',
    rememberRecent: true,
    keepFiles: false,
    language: 'system',
  });
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const setTheme = (theme: ThemePref) => {
    setSettings(updateSettings({ theme }));
  };

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 py-8 sm:px-6 md:px-10 md:py-10 space-y-8">
      <header className="max-w-[672px] border-b border-[var(--edge)] pb-6">
        <h1 className="text-[48px] leading-[0.95] font-extrabold tracking-[-0.04em] md:text-[72px]">
          {t('settings')}
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-2)]">
          {t('settingsIntro')}
        </p>
      </header>

      <section className="card p-6 space-y-4">
        <div>
          <h2 className="text-[18px] font-extrabold">{t('theme')}</h2>
          <p className="mt-1 text-[13.5px] text-[var(--ink-3)]">
            {t('themeDesc')}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5 max-w-md">
          {(
            [
              { id: 'light', label: t('light'), icon: Sun },
              { id: 'dark', label: t('dark'), icon: Moon },
              { id: 'system', label: t('system'), icon: Monitor },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = settings.theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex items-center justify-center gap-2 rounded-[var(--r-sm)] border px-3 py-2.5 text-[13px] font-bold transition-colors ${
                  active
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                    : 'border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--hover)]'
                }`}
              >
                <Icon className="size-4" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="card p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[18px] font-extrabold">{t('recentFilesTitle')}</h2>
            <p className="mt-1 text-[13.5px] text-[var(--ink-3)]">
              {t('recentFilesDesc')}{' '}
              <Link prefetch={false} href="/recent/" className="underline">
                {t('recent')}
              </Link>
              .
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label={t('recentFilesTitle')}
            aria-checked={settings.rememberRecent}
            onClick={() =>
              setSettings(updateSettings({ rememberRecent: !settings.rememberRecent }))
            }
            className={`relative h-7 w-12 shrink-0 rounded-full border border-[var(--edge-strong)] transition-colors ${
              settings.rememberRecent ? 'bg-[var(--mint)]' : 'bg-[var(--surface-2)]'
            }`}
          >
            <span
              className={`block size-5 rounded-full bg-[var(--ink)] transition-transform ${
                settings.rememberRecent ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      <section className="card p-6 space-y-4">
        <div>
          <h2 className="text-[18px] font-extrabold">{t('browserStorageTitle')}</h2>
          <p className="mt-1 text-[13.5px] text-[var(--ink-3)]">
            {t('browserStorageDesc')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              clearAllData();
              setSettings(getSettings());
              setCleared(true);
              setTimeout(() => setCleared(false), 2500);
            }}
            className="jk-btn border-[var(--danger)] text-[var(--danger)]"
          >
            <Trash2 className="size-4" />
            {t('clearAllData')}
          </button>
          {cleared && (
            <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[var(--success)]">
              <Check className="size-4" /> {t('cleared')}
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
