# CHANGELOG.md — SentinelTools

Toutes les versions notables. Format : [SemVer](https://semver.org/), dates UTC.

## [1.2.0] — 2026-12-24 — Consolidation de GenSentinel et networking-toolbox

686 → **703 outils** : 25 ajoutés, 8 doublons fusionnés (anciennes adresses redirigées, favoris conservés).

### Ajouté
- **Réseau** : alignement et désagrégation CIDR, aide-mémoire des masques, calculateur MTU/MSS, recherche ASN et préfixe BGP (par DNS), générateur de commandes pour les sondes impossibles en navigateur.
- **DNS** : délégation/NS/SOA/colle, aplatissement SPF, SSHFP, TLSA, CDS/CDNSKEY, planificateur RRSIG, couverture PTR.
- **DHCP** : décodeur d'options, option 43 par constructeur, profils PXE, empreintes, options DHCPv6 (23, 24, 25, 39).
- **Analyse locale** : en-têtes HTTP collés, certificats et chaînes PEM.
- **Références bilingues** : ports, plages spéciales, ICMP, multicast, 12 notions réseau.
- Mode hors ligne des pages visitées ; redirections de 191 adresses de networking-toolbox.

### Corrigé
- Résultats faux : nœud sollicité IPv6, adresse et port Teredo, lien local EUI-64, DS et key tag DNSSEC, NSEC3, nom PTR IPv4, port SRV, NAT64 avec `/96`, DUID-LLT, plage ISC dhcpd.
- **DKIM** : la clé privée n'était jamais affichée, l'enregistrement publié était donc inutilisable.
- `cidr-allocator` ignorait la taille demandée ; `supernet-calculator` ne calculait pas de sur-réseau.
- Les outils DNS envoyaient une requête à chaque frappe ; ils attendent maintenant « Exécuter ».

### Amélioré
- Calculs CIDR en IPv4 **et** IPv6 ; SPF récursif avec compteur de requêtes ; DMARC et CAA hérités ; correspondance DS/DNSKEY vérifiée localement.
- Mots de passe : chaque classe garantie, 128 caractères, quatre propositions ; clés en hexadécimal, Base64 ou Base64URL.
- Champs, résultats et messages réseau traduits en français.
- Attribution de Networking Toolbox à son autrice, Alicia Sykes.

## [1.1.0] — 2026-12-13 — Finalisation V1, audit comportemental, durcissement, CI & publication

Cette version corrige des écarts entre le catalogue (« 686 outils ») et la réalité observée par un audit navigateur de chaque outil, finalise l'expérience bilingue FR/EN et prépare la publication en production.

### Corrigé (fonctionnel & UX/UI)
- **5 outils sans vrai moteur** : `subnet-calculator`, `cidr-splitter`, `ip-range-to-cidr`, `ip-converter`, `ipv6-calculator` (l'un affichait « registered but has no engine yet », quatre partageaient un faux bloc IPv4 générique). Moteurs dédiés dans `NetworkEngine`, testés.
- **ULA Generator** : préfixe `253…` (décimal) au lieu de `fd…` → erreur BigInt.
- **DMARC / DKIM** : les noms avec `_` (`_dmarc.…`) étaient rejetés par la validation DoH.
- **SemVer Parser/Calculator, Conventional Commit Builder, Gitignore Generator** : implémentations réelles (SemVer 2.0.0 complet avec tri, 11 types de commit + scope + `!`, 20 modèles) au lieu de sorties statiques.
- **Word/PowerPoint → PDF (texte)** : réécrit (`lib/office.ts`) avec paragraphes, titres, tabulations, tri numérique des diapositives, 1 diapositive = 1 page (paysage). Mention explicite « texte uniquement » dans le catalogue (FR/EN) et bandeau d'avertissement avant import dans `PdfEngine`.
- `json-diff` affichait `undefined` ; `csv-swap-columns` plantait hors limites ; `SimpleEngine` affichait une erreur transitoire au premier rendu.
- **i18n FR/EN étendu** : popovers et repères d'accessibilité du shell, pages `Confidentialité`, `Réglages`, `Contact`, `Favoris`, `Récents`, page `404`, et contrôles communs des moteurs (`SimpleEngine`, `NetworkEngine`, `PdfSimpleEngine`, `PdfEngine`) traduits avec test de parité 100 % EN/FR.
- **Page 404 personnalisée** bilingue (`not-found.tsx`), couleur dédiée pour la catégorie Réseau (`[data-cat="network"]`), métadonnées SEO / OpenGraph / `manifest.webmanifest`.
- **Mode sombre & mobile** : barre de recherche et bannières corrigées, lignes de résultats empilées à 390 px (y compris `PdfSimpleEngine`), révocation propre des `ObjectURL` (`SimpleEngine`, `PdfSimpleEngine`).
- **Accessibilité** (axe-core, 0 violation A/AA sur 15 pages × 2 thèmes) : nom accessible garanti pour tous les champs/boutons des outils (`lib/a11yNames.ts`), contrastes, boutons icône, interrupteur des réglages.
- Exemples de marque résiduels (`LocalKit`, `sentinelstudio`) remplacés.

### Sécurité
- **Aperçu Markdown assaini** (DOMPurify) — le HTML brut était injecté tel quel ; aperçu SVG inerte (`<img>`).
- **Plus aucune évaluation dynamique** : calculatrice scientifique réécrite (descente récursive, tests d'injection), playground JS exécuté dans une iframe `sandbox`.
- **CSP stricte** servie par nginx (`connect-src` = résolveurs DoH uniquement, pas de `unsafe-eval`) ; en-têtes présents sur toutes les `location` (nginx n'héritait pas des `add_header`).
- `npm audit` : 3 vulnérabilités (dont 1 haute, postcss de Next) → **0** (override `postcss`, `katex` 0.19.1).

### Déploiement & Release
- **Dockerfile réparé & durci** : `node:22-alpine` → `nginx:1.29-alpine`, `nginx-main.conf` (tout dans `/tmp`), `/healthz`, contexte Docker optimisé (`.dockerignore`), image démarrée et testée `--read-only --cap-drop ALL` (uid≠0, ≈2.7 Mo RAM).
- **CI GitHub Actions** (`ci.yml`) : audit npm, types, tests, build, smoke, E2E/journeys/audits navigateur, build + démarrage durci de l'image.
- **Publication GHCR** (`release.yml`) : publication automatique de l'image Docker versionnée sur `ghcr.io/neosoda/sentineltools` sur tag `v*.*.*`.

### Tests
- 36 → **189 tests** vitest (dont 133 specs d'outils exécutées et parité UI FR/EN) ; scripts `journeys`, `behavior-audit`, `file-audit`, `a11y-audit` (15 pages × 2 thèmes) ; E2E complet exécuté à travers nginx + CSP.

## [1.0.0] — 2025 — Version initiale

### Ajouté
- **686 outils** répartis en **14 catégories** (images, PDF, données, développeur, texte, design, carrière, fichiers, utilitaires, business, réseaux sociaux, sécurité, média, **réseau & système**).
- Application **Next.js 15 statique** (`output: "export"`), ≈709 pages pré-rendues, lazy loading par outil, ≈103 kB JS au premier chargement.
- **Catalogue global** avec recherche instantanée (FR + EN), **palette Ctrl+K**, favoris, outils récents, navigation par catégories, URLs directes `/tools/<slug>/`.
- **i18n complet** : interface et 686 descriptions d'outils en **français et anglais** ; thèmes **clair/sombre**.
- **75 outils réseau & système** : IPv4/IPv6, CIDR, sous-réseaux, DNS (DoH allowlist : dns.google, cloudflare-dns.com, dns.quad9.net), DHCP, DNSSEC, EUI-64, zones reverse.
- **11 outils PDF** côté client (fusion, scission, rotation, compression, métadonnées, extraction…), dans l'esprit BentoPDF.
- **Générateurs** (UUID, mots de passe, clés, wordlists — réutilisation GenSentinel, MIT), **hash & crypto** (SHA-*, HMAC via WebCrypto), **encodages** (base64/32/58/URL), **convertisseurs** de données.
- **Privacy by design** : aucun upload, aucune télémétrie, stockage local uniquement.
- **Tests** : 36 tests vitest (logique + intégrité catalogue anti-placeholder + couverture FR 686/686), `tsc --noEmit`, smoke test 13 checks sur l'export.
- **Déploiement** : `Dockerfile` multi-stage (node → nginx 1.27-alpine, non-root, healthcheck :8080), `nginx.conf` (en-têtes de sécurité, cache immuable), `docker-compose.yml` durci, prêt pour **Coolify**.
- **Matrice de couverture** : 510 fonctionnalités des 5 projets sources — 444 intégrées, 66 exclusions justifiées (voir FEATURE_MATRIX.md).
- Documentation : README, AGENTS.md, ARCHITECTURE.md, ACTION_PLAN.md, SECURITY.md, TESTING.md, TOOL_CATALOG.md, THIRD_PARTY_NOTICES.md.
- **Licence AGPL-3.0** (dérivé de browserytools, AGPL-3.0) ; notices des composants MIT / Apache-2.0.

### Fusionné
- Doublons entre les 5 sources résolus en gardant la meilleure implémentation (voir FEATURE_MATRIX.md, colonne « dédup »).

### Exclus
- Voir FEATURE_MATRIX.md : 66 fonctionnalités exclues avec justification (sockets raw, ML cloud, codecs propriétaires, comptes multi-utilisateurs…).

### Corrigé
- **Hydration React (#418)** sur les pages affichant des valeurs dépendant du runtime (navigateur, horloge, locales implicites) : locales explicites `en-US` partout, état initial déterministe + initialisation au montage (`browser-info`, `world-clock`, `timezone-converter`, calculateurs, documents PDF). Vérifié par E2E Playwright : 701/701 pages, 0 erreur.
- Cohérence de marque : remplacement des derniers libellés « LOCALKIT » par « SentinelTools » ; compteurs d'outils corrigés (686).
- E2E Playwright automatisé (`app/scripts/e2e-check.mjs`) : 701 pages + 4 interactions, intégré à la doc de test.
