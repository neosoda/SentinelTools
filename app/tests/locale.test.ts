import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserLanguages, resolveLanguage } from '../src/lib/locale';
import { getSettings } from '../src/lib/storage';

afterEach(() => vi.unstubAllGlobals());

describe('system language', () => {
  it.each([
    [['fr-FR'], 'fr'],
    [['fr-CA', 'en-US'], 'fr'],
    [['en-GB', 'fr-FR'], 'en'],
    [['de-DE', 'fr-BE'], 'fr'],
    [['es-ES', 'de-DE'], 'en'],
    [[], 'en'],
  ] as const)('resolves %j to %s', (languages, expected) => {
    expect(resolveLanguage('system', languages)).toBe(expected);
  });

  it('respects explicit choices and handles unknown preferences', () => {
    expect(resolveLanguage('en', ['fr-FR'])).toBe('en');
    expect(resolveLanguage('fr', ['en-US'])).toBe('fr');
    expect(resolveLanguage(undefined, ['fr-FR'])).toBe('fr');
    expect(resolveLanguage('invalid', ['fr-FR'])).toBe('fr');
  });

  it('uses the browser language list, with a single-language fallback', () => {
    vi.stubGlobal('window', { navigator: { languages: ['de-DE', 'fr-CA'], language: 'de-DE' } });
    expect(browserLanguages()).toEqual(['de-DE', 'fr-CA']);
    vi.stubGlobal('window', { navigator: { languages: [], language: 'fr-FR' } });
    expect(browserLanguages()).toEqual(['fr-FR']);
  });

  it('defaults to system without a stored preference and retains existing choices', () => {
    const getItem = vi.fn<() => string | null>().mockReturnValue(null);
    vi.stubGlobal('window', { localStorage: { getItem } });
    expect(getSettings().language).toBe('system');
    getItem.mockReturnValue(JSON.stringify({ theme: 'dark' }));
    expect(getSettings().language).toBe('system');
    getItem.mockReturnValue(JSON.stringify({ language: 'en' }));
    expect(getSettings().language).toBe('en');
  });
});
