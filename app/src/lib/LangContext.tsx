'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSettings, updateSettings } from './storage';
import { UI } from './i18n';
import { browserLanguages, normalizeLanguagePreference, resolveLanguage, type Lang, type LanguagePreference } from './locale';

interface LangCtx {
  lang: Lang;
  preference: LanguagePreference;
  setLang: (l: LanguagePreference) => void;
  t: (key: string) => string;
}

const Ctx = createContext<LangCtx>({ lang: 'en', preference: 'system', setLang: () => {}, t: (k) => k });

export function useLang(): LangCtx {
  return useContext(Ctx);
}

function languageState(value: unknown) {
  const preference = normalizeLanguagePreference(value);
  return { preference, lang: resolveLanguage(preference, browserLanguages()) };
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  // Match the static HTML on the first render, then resolve the browser locale.
  const [{ lang, preference }, setLanguageState] = useState<{ lang: Lang; preference: LanguagePreference }>({ lang: 'en', preference: 'system' });

  useEffect(() => {
    const sync = () => setLanguageState(languageState(getSettings().language));
    sync();
    const events = ['storage', 'sentinelstudio-settings', 'sentinelstudio-storage-change', 'languagechange'];
    for (const event of events) window.addEventListener(event, sync);
    return () => {
      for (const event of events) window.removeEventListener(event, sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: LanguagePreference) => {
    updateSettings({ language: l });
    window.dispatchEvent(new Event('sentinelstudio-settings'));
    setLanguageState(languageState(l));
  };

  const t = (key: string) => UI[lang][key] ?? UI.en[key] ?? key;

  return <Ctx.Provider value={{ lang, preference, setLang, t }}>{children}</Ctx.Provider>;
}
