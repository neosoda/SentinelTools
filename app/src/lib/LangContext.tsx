'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSettings, updateSettings } from './storage';
import { UI, type Lang } from './i18n';

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const Ctx = createContext<LangCtx>({ lang: 'en', setLang: () => {}, t: (k) => k });

export function useLang(): LangCtx {
  return useContext(Ctx);
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    setLangState(getSettings().language === 'fr' ? 'fr' : 'en');
    const onStorage = () => setLangState(getSettings().language === 'fr' ? 'fr' : 'en');
    window.addEventListener('storage', onStorage);
    window.addEventListener('sentinelstudio-settings', onStorage as EventListener);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('sentinelstudio-settings', onStorage as EventListener);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    updateSettings({ language: l });
    setLangState(l);
    window.dispatchEvent(new Event('sentinelstudio-settings'));
  };

  const t = (key: string) => UI[lang][key] ?? UI.en[key] ?? key;

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
