export type Lang = 'en' | 'fr';
export type LanguagePreference = Lang | 'system';

export function normalizeLanguagePreference(value: unknown): LanguagePreference {
  return value === 'en' || value === 'fr' ? value : 'system';
}

export function browserLanguages(): readonly string[] {
  if (typeof window === 'undefined') return [];
  const { languages, language } = window.navigator;
  return languages?.length ? languages : language ? [language] : [];
}

export function resolveLanguage(preference: unknown, languages: readonly string[]): Lang {
  const normalized = normalizeLanguagePreference(preference);
  if (normalized !== 'system') return normalized;

  for (const locale of languages) {
    const primary = locale.trim().toLowerCase().split(/[-_]/)[0];
    if (primary === 'fr' || primary === 'en') return primary;
  }
  return 'en';
}
