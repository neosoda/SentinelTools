# CHANGELOG.md — SentinelTools

Toutes les versions notables. Format : [SemVer](https://semver.org/), dates UTC.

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
