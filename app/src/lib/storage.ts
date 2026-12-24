import type { LanguagePreference } from './locale';
import legacy from '@/data/legacy-routes.json';

/** Outils fusionnés : les favoris et l'historique enregistrés suivent le nouvel identifiant. */
const ALIASES: Record<string, string> = legacy.aliases;
const currentSlug = (slug: string): string => ALIASES[slug] ?? slug;

export type ThemePref = 'light' | 'dark' | 'system';

export interface RecentItem {
  id: string;
  toolSlug: string;
  toolName: string;
  category: string;
  fileName?: string;
  fileSize?: number;
  thumbnail?: string;
  timestamp: number;
}

export interface AppSettings {
  theme: ThemePref;
  rememberRecent: boolean;
  keepFiles: boolean;
  language: LanguagePreference;
}

const KEYS = {
  favorites: 'sentinelstudio_favorites_v1',
  recent: 'sentinelstudio_recent_v1',
  settings: 'sentinelstudio_settings_v1',
  droppedFile: 'sentinelstudio_dropped_meta_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  rememberRecent: true,
  keepFiles: false,
  language: 'system',
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, val: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
    window.dispatchEvent(new CustomEvent('sentinelstudio-storage-change', { detail: { key } }));
  } catch {
    // ignore storage quota errors
  }
}

export function getFavorites(): string[] {
  return [...new Set(safeRead<string[]>(KEYS.favorites, []).map(currentSlug))];
}

export function toggleFavorite(slug: string): string[] {
  const cur = getFavorites();
  const next = cur.includes(slug) ? cur.filter((s) => s !== slug) : [slug, ...cur];
  safeWrite(KEYS.favorites, next);
  return next;
}

export function getRecent(): RecentItem[] {
  return safeRead<RecentItem[]>(KEYS.recent, []).map((r) => ({ ...r, toolSlug: currentSlug(r.toolSlug) }));
}

export function addRecent(item: Omit<RecentItem, 'id' | 'timestamp'>): void {
  const settings = getSettings();
  if (!settings.rememberRecent) return;
  const cur = getRecent().filter(
    (r) => !(r.toolSlug === item.toolSlug && r.fileName === item.fileName)
  );
  const next: RecentItem[] = [
    { ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, timestamp: Date.now() },
    ...cur,
  ].slice(0, 40);
  safeWrite(KEYS.recent, next);
}

export function clearRecent(): void {
  safeWrite(KEYS.recent, []);
}

export function getSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...safeRead<Partial<AppSettings>>(KEYS.settings, {}) };
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const next = { ...getSettings(), ...patch };
  safeWrite(KEYS.settings, next);
  applyTheme(next.theme);
  return next;
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  applyTheme('light');
  window.dispatchEvent(new CustomEvent('sentinelstudio-storage-change', { detail: { key: 'all' } }));
}

export function applyTheme(theme: ThemePref): void {
  if (typeof document === 'undefined') return;
  let resolved: 'light' | 'dark' = 'light';
  if (theme === 'dark') resolved = 'dark';
  else if (theme === 'system') {
    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', resolved);
}

// In-memory handoff for Universal Drop -> Tool page navigation
let pendingDroppedFile: File | null = null;
let pendingDroppedText: string | null = null;

export function setPendingDrop(file: File | null, text: string | null = null) {
  pendingDroppedFile = file;
  pendingDroppedText = text;
}

export function consumePendingDrop(): { file: File | null; text: string | null } {
  const res = { file: pendingDroppedFile, text: pendingDroppedText };
  pendingDroppedFile = null;
  pendingDroppedText = null;
  return res;
}

export function detectFileRoute(file: File): { slug: string; label: string; category: string } {
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  if (type.startsWith('image/svg') || name.endsWith('.svg')) return { slug: 'svg-tools', label: 'SVG Viewer', category: 'design' };
  if (type.startsWith('image/') || /\.(png|jpe?g|webp|avif|gif|bmp|ico)$/.test(name)) return { slug: 'photo-editor', label: 'Photo Editor', category: 'images' };
  if (type === 'application/pdf' || name.endsWith('.pdf')) return { slug: 'pdf-studio', label: 'PDF Studio', category: 'pdf' };
  if (name.endsWith('.csv') || name.endsWith('.tsv')) return { slug: 'csv-studio', label: 'CSV Studio', category: 'data' };
  if (name.endsWith('.json')) return { slug: 'json-studio', label: 'JSON Studio', category: 'data' };
  if (name.endsWith('.yaml') || name.endsWith('.yml')) return { slug: 'yaml-formatter', label: 'YAML Formatter', category: 'developer' };
  if (name.endsWith('.xml')) return { slug: 'xml-formatter', label: 'XML Formatter', category: 'developer' };
  if (name.endsWith('.zip')) return { slug: 'zip-tool', label: 'ZIP Extractor', category: 'files' };
  if (name.endsWith('.md') || name.endsWith('.markdown')) return { slug: 'markdown-editor', label: 'Markdown Editor', category: 'text' };
  if (name.endsWith('.tex')) return { slug: 'latex-editor', label: 'LaTeX Editor', category: 'text' };
  if (type.startsWith('audio/') || /\.(mp3|wav|ogg|flac|m4a|aac)$/.test(name)) return { slug: 'audio-inspector', label: 'Audio Inspector', category: 'media' };
  if (type.startsWith('video/') || /\.(mp4|webm|mov|mkv|avi)$/.test(name)) return { slug: 'video-frames', label: 'Video Frame Extractor', category: 'media' };
  if (/\.(woff2?|ttf|otf)$/.test(name)) return { slug: 'font-inspector', label: 'Font Preview', category: 'design' };
  if (type.startsWith('text/') || /\.(txt|log|sql|js|ts|css|html)$/.test(name)) return { slug: 'text-cleaner', label: 'Text Cleaner', category: 'text' };
  return { slug: 'file-inspector', label: 'File Inspector', category: 'files' };
}

export function detectPastedTextRoute(text: string): { slug: string; label: string; category: string } {
  const t = text.trim();
  if ((t.startsWith('{') && t.endsWith('}')) || (t.startsWith('[') && t.endsWith(']'))) {
    try { JSON.parse(t); return { slug: 'json-studio', label: 'JSON Studio', category: 'data' }; } catch {}
  }
  if (/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/.test(t)) return { slug: 'jwt-decoder', label: 'JWT Decoder', category: 'developer' };
  if (/^https?:\/\/\S+$/i.test(t)) return { slug: 'url-parser', label: 'URL Parser', category: 'developer' };
  if (t.includes(',') && t.includes('\n') && t.split('\n')[0].split(',').length >= 2) return { slug: 'csv-studio', label: 'CSV Studio', category: 'data' };
  if (/^#{1,6}\s/m.test(t) || /\*\*[^*]+\*\*/.test(t)) return { slug: 'markdown-editor', label: 'Markdown Editor', category: 'text' };
  if (/^\s*<svg[\s>]/i.test(t)) return { slug: 'svg-tools', label: 'SVG Viewer', category: 'design' };
  return { slug: 'text-cleaner', label: 'Text Cleaner', category: 'text' };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}
