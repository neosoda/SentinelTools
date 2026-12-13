# CHANGELOG.md — SentinelTools

Toutes les versions notables. Format : [SemVer](https://semver.org/), dates UTC.

## [1.1.0] — 2026-12-12 — Audit comportemental, durcissement, CI

Cette version corrige des écarts entre le catalogue (« 686 outils ») et la réalité observée par un audit navigateur de chaque outil.

### Corrigé (fonctionnel)
- **5 outils sans vrai moteur** : `subnet-calculator`, `cidr-splitter`, `ip-range-to-cidr`, `ip-converter`, `ipv6-calculator` (l'un affichait « registered but has no engine yet », quatre partageaient un faux bloc IPv4 générique). Moteurs dédiés dans `NetworkEngine`, testés.
- **ULA Generator** : préfixe `253…` (décimal) au lieu de `fd…` → erreur BigInt.
- **DMARC / DKIM** : les noms avec `_` (`_dmarc.…`) étaient rejetés par la validation DoH.
- **SemVer Parser/Calculator, Conventional Commit Builder, Gitignore Generator** : implémentations réelles (SemVer 2.0.0 complet avec tri, 11 types de commit + scope + `!`, 20 modèles) au lieu de sorties statiques.
- **Word/PowerPoint → PDF** : tous les paragraphes étaient fusionnés en un bloc, entités XML (`&amp;`) non décodées, plantage sur les caractères hors WinAnsi, PPTX sur une seule page malgré « une diapositive par page ». Réécrit (`lib/office.ts`) : paragraphes, titres, tabulations, tri numérique des diapositives, 1 diapositive = 1 page (paysage). Texte uniquement (images/tableaux non rendus, indiqué à l'utilisateur).
- `json-diff` affichait `undefined` ; `csv-swap-columns` plantait hors limites ; `SimpleEngine` affichait une erreur transitoire au premier rendu.
- Sélecteurs de **langue, thème et réglages** désormais disponibles sur **toutes** les pages (ils n'existaient que sur l'accueil) ; `aria-label` de la recherche (littéral `{t(…)}`).
- **Mode sombre** : barre de recherche blanche à texte invisible (`bg-white` en dur), bannières de catégorie claires illisibles → tokens de thème ; résultats réseau/simples illisibles à 390 px (colonne de 180 px fixe) → empilés.
- **Accessibilité** (axe-core, 0 violation A/AA sur 11 pages × 2 thèmes) : nom accessible garanti pour tous les champs/boutons des outils (`lib/a11yNames.ts`), contrastes, boutons icône, interrupteur des réglages.
- Exemples de marque résiduels (`LocalKit`, `sentinelstudio`) remplacés.

### Sécurité
- **Aperçu Markdown assaini** (DOMPurify) — le HTML brut était injecté tel quel ; aperçu SVG inerte (`<img>`).
- **Plus aucune évaluation dynamique** : calculatrice scientifique réécrite (descente récursive, tests d'injection), playground JS exécuté dans une iframe `sandbox`.
- **CSP stricte** servie par nginx (`connect-src` = résolveurs DoH uniquement, pas de `unsafe-eval`) ; en-têtes présents sur toutes les `location` (nginx n'héritait pas des `add_header`).
- `npm audit` : 3 vulnérabilités (dont 1 haute, postcss de Next) → **0** (override `postcss`, `katex` 0.19.1).

### Déploiement
- **Le build Docker échouait** (`nginx.conf` exclu par `.dockerignore`) ; le `tmpfs /var/cache/nginx` du compose rendait nginx non-root inopérant. Corrigé : `nginx-main.conf` (tout dans `/tmp`), `/healthz`, image démarrée et testée `--read-only --cap-drop ALL` (≈3 Mo RAM).
- **CI GitHub Actions** : audit npm, types, tests, build, smoke, E2E/journeys/audits navigateur, build + démarrage durci de l'image.

### Tests
- 36 → **188 tests** vitest, dont l'exécution réelle de 133 specs d'outils ; scripts `journeys`, `behavior-audit`, `file-audit` (Playwright) ; E2E étendu (15 interactions) ; 18 parcours fonctionnels.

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
