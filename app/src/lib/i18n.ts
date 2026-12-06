// SentinelTools — i18n core (en/fr). Tool catalog translations live in i18n.fr.ts.
import { getSettings } from './storage';
import type { ToolDef } from '@/data/catalog';
import { FR_TOOLS } from './i18n.fr';

export type Lang = 'en' | 'fr';

export function getLang(): Lang {
  const s = getSettings();
  return s.language === 'fr' ? 'fr' : 'en';
}

export const UI: Record<Lang, Record<string, string>> = {
  en: {
    home: 'Home', recent: 'Recent', favorites: 'Favorites', search: 'Search tools…', searchHint: 'Press ⌘K to search', settings: 'Settings',
    dark: 'Dark', light: 'Light', system: 'System', language: 'Language', theme: 'Theme', privacy: 'Privacy', contact: 'Contact',
    allTools: 'All tools', categories: 'Categories', noResults: 'No tools found', results: 'results',
    addFav: 'Add to favorites', removeFav: 'Remove from favorites', back: 'Back', related: 'More in', runsLocally: 'Runs locally in your browser',
    copy: 'Copy', copied: 'Copied', download: 'Download', reset: 'Reset', run: 'Run', input: 'Input', output: 'Output', result: 'Result',
    clear: 'Clear', examples: 'Example', recentTools: 'Recently used', favoriteTools: 'Your favorites', emptyRecent: 'Tools you use will appear here.',
    emptyFav: 'Star a tool to pin it here.', overview: 'Overview', toolsCount: 'free browser tools', tagline: 'Every tool runs locally — no upload, no account, no tracking.',
    searchPlaceholder: 'Search 600+ tools…', openSearch: 'Search', close: 'Close', menu: 'Menu', allCategories: 'Browse categories',
    hero1: 'Everything', hero2: 'you need.', hero3: 'Right in your', hero4: 'browser.', heroLead: 'Images. PDFs. Data. Code. Files.', heroStrong: 'All processed directly inside your browser', heroTail: ', your files never leave this device.', footerLine: 'Nothing leaves your device.',
    privacyTitle: 'Privacy first', privacyBody: 'SentinelTools processes files and data directly in your browser. Nothing is uploaded unless a tool explicitly says so (DNS-over-HTTPS lookups only).',
  },
  fr: {
    home: 'Accueil', recent: 'Récents', favorites: 'Favoris', search: 'Rechercher un outil…', searchHint: '⌘K pour rechercher', settings: 'Réglages',
    dark: 'Sombre', light: 'Clair', system: 'Système', language: 'Langue', theme: 'Thème', privacy: 'Confidentialité', contact: 'Contact',
    allTools: 'Tous les outils', categories: 'Catégories', noResults: 'Aucun outil trouvé', results: 'résultats',
    addFav: 'Ajouter aux favoris', removeFav: 'Retirer des favoris', back: 'Retour', related: 'Voir aussi', runsLocally: 'Traitement local dans votre navigateur',
    copy: 'Copier', copied: 'Copié', download: 'Télécharger', reset: 'Réinitialiser', run: 'Exécuter', input: 'Entrée', output: 'Sortie', result: 'Résultat',
    clear: 'Effacer', examples: 'Exemple', recentTools: 'Utilisés récemment', favoriteTools: 'Vos favoris', emptyRecent: 'Les outils utilisés apparaîtront ici.',
    emptyFav: 'Épinglez un outil pour le retrouver ici.', overview: 'Vue d’ensemble', toolsCount: 'outils gratuits dans le navigateur', tagline: 'Chaque outil s’exécute localement — aucun envoi, aucun compte, aucun pistage.',
    searchPlaceholder: 'Rechercher parmi 600+ outils…', openSearch: 'Rechercher', close: 'Fermer', menu: 'Menu', allCategories: 'Parcourir les catégories',
    hero1: 'Tout ce', hero2: 'dont vous avez besoin.', hero3: 'Directement dans votre', hero4: 'navigateur.', heroLead: 'Images. PDF. Données. Code. Fichiers.', heroStrong: 'Tout est traité directement dans votre navigateur', heroTail: ', vos fichiers ne quittent jamais cet appareil.', footerLine: 'Rien ne quitte votre appareil.',
    privacyTitle: 'Confidentialité dès la conception', privacyBody: 'SentinelTools traite fichiers et données directement dans votre navigateur. Rien n’est envoyé, sauf si un outil l’indique explicitement (requêtes DNS-over-HTTPS uniquement).',
  },
};

export const CAT_META_I18N: Record<Lang, Record<string, { label: string; heading: string; description: string }>> = {
  en: {
    images: { label: 'Images', heading: 'Image tools', description: 'Edit, convert, optimize and transform images locally.' },
    pdf: { label: 'PDF', heading: 'PDF tools', description: 'Merge, split, compress, convert and edit PDFs in your browser.' },
    data: { label: 'Data', heading: 'Data tools', description: 'JSON, CSV, YAML, XML and structured-data utilities.' },
    developer: { label: 'Developer', heading: 'Developer tools', description: 'Formatters, diff, regex, encoders and code utilities.' },
    text: { label: 'Text', heading: 'Text tools', description: 'Case, formatting, analysis and transformation of text.' },
    design: { label: 'Design', heading: 'Design tools', description: 'Colors, gradients, shadows, CSS generators and palettes.' },
    career: { label: 'Career', heading: 'Career tools', description: 'CV, letters and professional document helpers.' },
    files: { label: 'Files', heading: 'File tools', description: 'Inspect, hash, rename, zip and convert files locally.' },
    utilities: { label: 'Utilities', heading: 'Utilities', description: 'Calculators, converters, timers and everyday helpers.' },
    business: { label: 'Business', heading: 'Business tools', description: 'Invoices, calculators, trackers and pro documents.' },
    social: { label: 'Social', heading: 'Social tools', description: 'Captions, counters and social-media helpers.' },
    security: { label: 'Security', heading: 'Security tools', description: 'Passwords, keys, hashes, encryption — all local.' },
    media: { label: 'Media', heading: 'Audio & video tools', description: 'Trim, convert, record and analyze audio and video.' },
    network: { label: 'Network', heading: 'Network & system tools', description: 'IP, CIDR, DNS, DHCP and subnet tools — offline calculators plus DNS-over-HTTPS diagnostics.' },
  },
  fr: {
    images: { label: 'Images', heading: 'Outils image', description: 'Retoucher, convertir, compresser et transformer des images localement.' },
    pdf: { label: 'PDF', heading: 'Outils PDF', description: 'Fusionner, découper, compresser, convertir et éditer des PDF dans le navigateur.' },
    data: { label: 'Données', heading: 'Outils de données', description: 'JSON, CSV, YAML, XML et utilitaires de données structurées.' },
    developer: { label: 'Développeur', heading: 'Outils développeur', description: 'Formateurs, diff, regex, encodeurs et utilitaires de code.' },
    text: { label: 'Texte', heading: 'Outils texte', description: 'Casse, mise en forme, analyse et transformation de texte.' },
    design: { label: 'Design', heading: 'Outils design', description: 'Couleurs, dégradés, ombres, générateurs CSS et palettes.' },
    career: { label: 'Carrière', heading: 'Outils carrière', description: 'CV, lettres et documents professionnels.' },
    files: { label: 'Fichiers', heading: 'Outils fichiers', description: 'Inspecter, hacher, renommer, zipper et convertir des fichiers localement.' },
    utilities: { label: 'Utilitaires', heading: 'Utilitaires', description: 'Calculatrices, convertisseurs, minuteurs et aides du quotidien.' },
    business: { label: 'Business', heading: 'Outils business', description: 'Factures, calculateurs, suivis et documents pro.' },
    social: { label: 'Réseaux sociaux', heading: 'Outils réseaux sociaux', description: 'Légendes, compteurs et aides pour les réseaux sociaux.' },
    security: { label: 'Sécurité', heading: 'Outils sécurité', description: 'Mots de passe, clés, hachages, chiffrement — tout en local.' },
    media: { label: 'Média', heading: 'Outils audio & vidéo', description: 'Couper, convertir, enregistrer et analyser audio et vidéo.' },
    network: { label: 'Réseau', heading: 'Outils réseau & système', description: 'IP, CIDR, DNS, DHCP et sous-réseaux — calculateurs hors-ligne et diagnostics DNS-over-HTTPS.' },
  },
};

export function localizeTool(tool: ToolDef, lang: Lang): ToolDef {
  if (lang === 'en') return tool;
  const fr = FR_TOOLS[tool.slug];
  if (!fr) return tool;
  return { ...tool, name: fr.name, desc: fr.desc };
}

export function localizeCategory(meta: { id: string; label: string; heading: string; description: string }, lang: Lang) {
  const m = CAT_META_I18N[lang][meta.id];
  if (!m) return meta;
  return { ...meta, ...m };
}
