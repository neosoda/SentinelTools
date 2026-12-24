// SentinelTools — i18n core (en/fr). Tool catalog translations live in i18n.fr.ts.
import { getSettings } from './storage';
import type { ToolDef } from '@/data/catalog';
import { FR_TOOLS } from './i18n.fr';

import { browserLanguages, resolveLanguage, type Lang } from './locale';

export type { Lang } from './locale';

export function getLang(): Lang {
  return resolveLanguage(getSettings().language, browserLanguages());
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
    searchPlaceholder: 'Search 703 tools…', openSearch: 'Search', toolsLabel: 'Tools', close: 'Close', menu: 'Menu', allCategories: 'Browse categories',
    hero1: 'Everything', hero2: 'you need.', hero3: 'Right in your', hero4: 'browser.', heroLead: 'Images. PDFs. Data. Code. Files.', heroStrong: 'All processed directly inside your browser', heroTail: ', your files never leave this device.', footerLine: 'Nothing leaves your device.',
    privacyTitle: 'Privacy first', privacyBody: 'SentinelTools processes files and data directly in your browser. Nothing is uploaded unless a tool explicitly says so (DNS-over-HTTPS lookups only).',
    // Shell & navigation
    skipToContent: 'Skip to content', mainNav: 'Main navigation',
    processingLocally: 'Processing locally',
    processingLocallyBody: 'This operation runs inside your browser. Your file is not uploaded.',
    processingLocallySub: 'No account. Recent files and saved preferences stay in this browser’s storage until you clear them.',
    howItWorks: 'How it works →',
    // Engines common
    working: 'Working…', processing: 'Processing…', again: 'Again', generateNew: 'Generate new',
    chooseFiles: 'Choose file(s)…', choosePdf: 'Choose a PDF…', pdfFile: 'PDF file',
    filesSelected: 'file(s) selected', resultsAppearHere: 'Results appear here.', networkRunHint: 'Press Run to send the DNS query (DoH). Nothing is sent while you type.', choosePdfToStart: 'Choose a PDF to start.',
    localPdfHint: 'Processed locally using pdf-lib & PDF.js — nothing leaves your device',
    textOnlyNoticeDocx: 'Text-only conversion: paragraphs and headings are extracted into a clean PDF locally. Images, tables, and rich Word layout are not rendered.',
    textOnlyNoticePptx: 'Text-only conversion: slide text is extracted (one slide per landscape page) locally. Slide layouts, images, charts, and animations are not rendered.',
    docxConvertedStatus: 'Converted to PDF locally (text only: images, tables, and rich formatting are not rendered).',
    // Privacy page
    privacyCenter: 'Privacy Center', privacyHero: 'Your files stay here.',
    privacyIntro: 'Your files are processed inside this browser. Nothing is uploaded for processing. No account is required. What is stored stays in this browser, and you can erase it at any time.',
    privCard1Title: 'What happens to your files', privCard1Body: 'When you open a file, the browser gives this page read access to it in memory. Canvas, Web Audio, Web Crypto, PDF.js, and JSZip process every byte right on your device.',
    privCard2Title: 'Zero server uploads', privCard2Body: 'This entire application is a static bundle. There is no file upload endpoint, no cloud queue, and no external processing API. Only DNS diagnostic tools query a strict DNS-over-HTTPS allowlist (Google, Cloudflare, Quad9).',
    privCard3Title: 'Offline capable', privCard3Body: 'Once the page is loaded, tools continue to process images, PDFs, audio, code, and text even if you disconnect from the network.',
    privCard4Title: 'Full control over browser storage', privCard4Body: 'Only your pinned favorites, recent tool names, and theme/language preferences are saved in localStorage. You can wipe everything in one click inside Settings.',
    openSettings: 'Open Settings', backToDashboard: 'Back to Dashboard',
    // Settings page
    settingsIntro: 'Everything here is stored in this browser only. Nothing is synced or sent anywhere.',
    themeDesc: 'Light is the default. Dark keeps the same crisp borders and colors. System follows your device.',
    recentFilesTitle: 'Recent files', recentFilesDesc: 'Remember the names, sizes, and small thumbnails of files you opened in',
    browserStorageTitle: 'Browser storage', browserStorageDesc: 'Erase all favorites, recent history, and preferences stored locally in this browser.',
    clearAllData: 'Clear all local data', cleared: 'Cleared',
    // Contact page
    contactIntro: 'Report a bug, suggest a new browser tool, or send feedback. Please never attach private files — describe the issue or share a harmless sample instead.',
    contactBugTitle: 'Report a bug', contactBugDesc: 'Tell us which tool, what you tried, and what happened.',
    contactReqTitle: 'Request a tool', contactReqDesc: 'Need a converter, calculator, or workflow? Suggest it.',
    contactSupTitle: 'Support local tools', contactSupDesc: 'Every tool is free, fast, and runs directly in your browser.',
    sendNote: 'Send a note', topic: 'Topic', topicToolReq: 'Tool request', topicBug: 'Bug report', topicFeedback: 'General feedback',
    messageLabel: 'Message', messagePlaceholder: 'Describe the tool or bug…', saveDraftLocally: 'Save draft locally', readPrivacyCenter: 'Read Privacy Center',
    draftSaved: 'Recorded locally — this static build does not transmit network data.',
    // Favorites & Recent pages
    yourTools: 'Your tools', favoritesIntro: 'Star any tool to pin it here and to the top of search. Favorites are stored in this browser.',
    noFavoritesYet: 'No favorites yet', favoritesEmptyHint: 'Open a tool and tap the ☆ next to its name. Some good places to start:',
    clearHistory: 'Clear history', recentIntro: 'Files you opened and tools you used, remembered in this browser only. Names and small thumbnails are kept; the files themselves are not.',
    nothingYet: 'Nothing yet', recentEmptyHint: 'Open a file in any tool and it will appear here.', dropDashboard: 'Drop something on the dashboard →',
    // 404 page
    notFoundTitle: 'Page not found', notFoundBody: 'This page or tool URL does not exist. Try searching the 703 local tools or return to the dashboard.',
    notFoundHome: 'Return to Dashboard',
    // Home showcase
    heroSub: '703 free tools to edit photos, compress images, merge and sign PDFs, inspect networks, format code, and convert files. No sign-up, no install.',
    popularTools: 'Quick access — Popular tools',
    poweredByTechSentinel: 'Local Engine',
    zeroUploadToolkit: 'Zero-upload browser toolkit',
    suggestToolTitle: 'Want to suggest a tool?',
    getInTouch: 'Get in touch →',
    localBadgeStats: '14 categories · AGPL-3.0',
  },
  fr: {
    home: 'Accueil', recent: 'Récents', favorites: 'Favoris', search: 'Rechercher un outil…', searchHint: '⌘K pour rechercher', settings: 'Réglages',
    dark: 'Sombre', light: 'Clair', system: 'Système', language: 'Langue', theme: 'Thème', privacy: 'Confidentialité', contact: 'Contact',
    allTools: 'Tous les outils', categories: 'Catégories', noResults: 'Aucun outil trouvé', results: 'résultats',
    addFav: 'Ajouter aux favoris', removeFav: 'Retirer des favoris', back: 'Retour', related: 'Voir aussi', runsLocally: 'Traitement local dans votre navigateur',
    copy: 'Copier', copied: 'Copié', download: 'Télécharger', reset: 'Réinitialiser', run: 'Exécuter', input: 'Entrée', output: 'Sortie', result: 'Résultat',
    clear: 'Effacer', examples: 'Exemple', recentTools: 'Utilisés récemment', favoriteTools: 'Vos favoris', emptyRecent: 'Les outils utilisés apparaîtront ici.',
    emptyFav: 'Épinglez un outil pour le retrouver ici.', overview: 'Vue d’ensemble', toolsCount: 'outils gratuits dans le navigateur', tagline: 'Chaque outil s’exécute localement — aucun envoi, aucun compte, aucun pistage.',
    searchPlaceholder: 'Rechercher parmi 703 outils…', openSearch: 'Rechercher', toolsLabel: 'Outils', close: 'Fermer', menu: 'Menu', allCategories: 'Parcourir les catégories',
    hero1: 'Tout ce', hero2: 'dont vous avez besoin.', hero3: 'Directement dans votre', hero4: 'navigateur.', heroLead: 'Images. PDF. Données. Code. Fichiers.', heroStrong: 'Tout est traité directement dans votre navigateur', heroTail: ', vos fichiers ne quittent jamais cet appareil.', footerLine: 'Rien ne quitte votre appareil.',
    privacyTitle: 'Confidentialité dès la conception', privacyBody: 'SentinelTools traite fichiers et données directement dans votre navigateur. Rien n’est envoyé, sauf si un outil l’indique explicitement (requêtes DNS-over-HTTPS uniquement).',
    // Shell & navigation
    skipToContent: 'Aller au contenu', mainNav: 'Navigation principale',
    processingLocally: 'Traitement local',
    processingLocallyBody: 'Cette opération s’exécute dans votre navigateur. Votre fichier n’est jamais envoyé.',
    processingLocallySub: 'Aucun compte. Les fichiers récents et préférences restent dans le stockage de ce navigateur jusqu’à ce que vous les effaciez.',
    howItWorks: 'Comment ça fonctionne →',
    // Engines common
    working: 'Calcul en cours…', processing: 'Traitement…', again: 'Relancer', generateNew: 'Générer à nouveau',
    chooseFiles: 'Choisir un ou plusieurs fichiers…', choosePdf: 'Choisir un PDF…', pdfFile: 'Fichier PDF',
    filesSelected: 'fichier(s) sélectionné(s)', resultsAppearHere: 'Les résultats apparaissent ici.', networkRunHint: 'Appuyez sur Exécuter pour envoyer la requête DNS (DoH). Rien n’est envoyé pendant la saisie.', choosePdfToStart: 'Choisissez un PDF pour commencer.',
    localPdfHint: 'Traité localement via pdf-lib et PDF.js — rien ne quitte votre appareil',
    textOnlyNoticeDocx: 'Conversion texte uniquement : les paragraphes et titres sont extraits dans un PDF localement. Les images, tableaux et la mise en page Word ne sont pas reproduits.',
    textOnlyNoticePptx: 'Conversion texte uniquement : le texte de chaque diapositive est extrait (une diapositive par page paysage) localement. Les mises en page, images et graphiques ne sont pas reproduits.',
    docxConvertedStatus: 'Converti en PDF localement (texte uniquement : images, tableaux et mise en forme riche non reproduits).',
    // Privacy page
    privacyCenter: 'Centre de confidentialité', privacyHero: 'Vos fichiers restent ici.',
    privacyIntro: 'Vos fichiers sont traités directement dans ce navigateur. Rien n’est envoyé sur un serveur. Aucun compte requis. Ce qui est enregistré reste dans ce navigateur et peut être effacé à tout moment.',
    privCard1Title: 'Ce qu’il advient de vos fichiers', privCard1Body: 'Lorsque vous ouvrez un fichier, le navigateur donne un accès lecture en mémoire à cette page. Canvas, Web Audio, Web Crypto, PDF.js et JSZip traitent chaque octet sur votre appareil.',
    privCard2Title: 'Zéro envoi serveur', privCard2Body: 'Cette application est un bundle statique. Aucun endpoint d’upload, aucune file cloud, aucune API externe. Seuls les outils de diagnostic DNS interrogent une liste blanche DNS-over-HTTPS (Google, Cloudflare, Quad9).',
    privCard3Title: 'Utilisable hors ligne', privCard3Body: 'Une fois la page chargée, les outils continuent de traiter images, PDF, audio, code et texte même sans connexion réseau.',
    privCard4Title: 'Contrôle total du stockage local', privCard4Body: 'Seuls vos favoris, outils récents et préférences de thème/langue sont enregistrés dans localStorage. Vous pouvez tout effacer en un clic dans les Réglages.',
    openSettings: 'Ouvrir les réglages', backToDashboard: 'Retour à l’accueil',
    // Settings page
    settingsIntro: 'Tout est stocké uniquement dans ce navigateur. Rien n’est synchronisé ni envoyé.',
    themeDesc: 'Le mode clair est actif par défaut. Le mode sombre conserve des contrastes nets. Système suit votre appareil.',
    recentFilesTitle: 'Fichiers récents', recentFilesDesc: 'Mémoriser les noms, tailles et miniatures des fichiers ouverts dans',
    browserStorageTitle: 'Stockage du navigateur', browserStorageDesc: 'Effacer tous les favoris, l’historique récent et les préférences enregistrées dans ce navigateur.',
    clearAllData: 'Effacer toutes les données locales', cleared: 'Effacé',
    // Contact page
    contactIntro: 'Signaler un bug, proposer un nouvel outil ou envoyer un retour. Ne joignez jamais de fichiers privés — décrivez le problème ou partagez un exemple anodins.',
    contactBugTitle: 'Signaler un bug', contactBugDesc: 'Indiquez l’outil, ce que vous avez essayé et le résultat obtenu.',
    contactReqTitle: 'Proposer un outil', contactReqDesc: 'Besoin d’un convertisseur, calculateur ou utilitaire ? Proposez-le.',
    contactSupTitle: 'Soutenir les outils locaux', contactSupDesc: 'Chaque outil est gratuit, rapide et s’exécute directement dans votre navigateur.',
    sendNote: 'Envoyer une note', topic: 'Sujet', topicToolReq: 'Demande d’outil', topicBug: 'Signalement de bug', topicFeedback: 'Retour général',
    messageLabel: 'Message', messagePlaceholder: 'Décrivez l’outil ou le bug…', saveDraftLocally: 'Enregistrer le brouillon localement', readPrivacyCenter: 'Lire le centre de confidentialité',
    draftSaved: 'Enregistré localement — cette application statique ne transmet aucune donnée réseau.',
    // Favorites & Recent pages
    yourTools: 'Vos outils', favoritesIntro: 'Ajoutez une étoile à n’importe quel outil pour l’épingler ici et en tête de recherche. Les favoris sont stockés dans ce navigateur.',
    noFavoritesYet: 'Aucun favori pour l’instant', favoritesEmptyHint: 'Ouvrez un outil et cliquez sur ☆ à côté de son nom. Quelques suggestions pour commencer :',
    clearHistory: 'Effacer l’historique', recentIntro: 'Fichiers ouverts et outils utilisés, mémorisés dans ce navigateur uniquement. Seuls les noms et métadonnées sont conservés, jamais les fichiers eux-mêmes.',
    nothingYet: 'Rien pour l’instant', recentEmptyHint: 'Ouvrez un fichier ou utilisez un outil pour le voir apparaître ici.', dropDashboard: 'Déposer un fichier sur l’accueil →',
    // 404 page
    notFoundTitle: 'Page introuvable', notFoundBody: 'Cette page ou cet outil n’existe pas. Essayez la recherche parmi les 703 outils locaux ou retournez à l’accueil.',
    notFoundHome: 'Retour à l’accueil',
    // Home showcase
    heroSub: '703 outils gratuits pour retoucher vos photos, compresser vos images, fusionner et signer vos PDF, diagnostiquer vos réseaux, formater du code et convertir des fichiers. Sans inscription ni installation.',
    popularTools: 'Accès rapide — Outils populaires',
    poweredByTechSentinel: 'Moteur local',
    zeroUploadToolkit: 'Boîte à outils 100 % navigateur',
    suggestToolTitle: 'Suggérer un outil ?',
    getInTouch: 'Nous contacter →',
    localBadgeStats: '14 catégories · AGPL-3.0',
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
