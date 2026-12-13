# ACTION_PLAN.md — SentinelTools

## Statut global

Lots 1–10 livrés en v1.0.0 ; **v1.1.0 (2026-12-12)** : audit comportemental complet, corrections fonctionnelles/sécurité/déploiement, CI (voir CHANGELOG). La mention « 100 % vérifié » de la v1.0.0 était inexacte (build Docker cassé, 5 outils sans moteur) : elle est désormais **prouvée par des tests exécutables** (TESTING.md).

### Limites connues (v1.1.0)
- `font-inspector` : non couvert par l'audit fichiers automatisé (pas de fixture de police binaire).
- `docx-to-pdf` / `pptx-to-pdf` : conversion **texte uniquement** (paragraphes, titres, 1 diapositive par page ; images, tableaux et mise en page riche non reproduits — indiqué dans le catalogue FR/EN et avant import dans l'interface).
- Les libellés spécifiques à certains champs individuels de specs (ex. noms de colonnes/paramètres techniques) restent en anglais ; l'ensemble du shell, les pages principales (`Accueil`, `Favoris`, `Récents`, `Réglages`, `Confidentialité`, `Contact`, `404`), les contrôles communs des moteurs (`SimpleEngine`, `NetworkEngine`, `PdfSimpleEngine`, `PdfEngine`) et les 686 outils du catalogue sont traduits FR/EN (test de parité 100 %).
- Web Workers non généralisés : les traitements lourds (gros PDF/vidéos) s'exécutent sur le thread principal avec chargement paresseux des bibliothèques.
- Déploiement Coolify sur `tools.techsentinel.fr` : l'image durcie (`nginx:1.29-alpine`, non-root, lecture seule) et le workflow GHCR (`release.yml`) sont prêts et testés ; la bascule finale dans Coolify requiert les accès d'administration Coolify.

## Lots exécutés

| Lot | Contenu | Statut |
|---|---|---|
| 1 | Analyse des 5 dépôts sources, inventaire, matrice de couverture (510 features) | ✅ FEATURE_MATRIX.md |
| 2 | Architecture cible (Next.js 15 static export, Tailwind 4), rebrand LocalKit → SentinelTools | ✅ |
| 3 | Registre central `catalog.ts`, shell (Ctrl+K, favoris, récents, catégories), thème clair/sombre | ✅ |
| 4 | i18n EN/FR complet : UI + 686/686 descriptions d'outils | ✅ tests |
| 5 | Moteurs cœur : `network.ts` (75 outils réseau), `simple.ts` (+30 outils), `pdfops.ts` (+11 outils PDF type BentoPDF) | ✅ |
| 6 | Parité browserytools (+20 outils), générateurs GenSentinel (+8, wordlist MIT avec attribution) | ✅ |
| 7 | Tests : vitest (36 tests), intégrité catalogue anti-placeholder, couverture FR | ✅ |
| 8 | Build statique (≈709 pages), smoke test 13 checks, perf (≈103 kB JS initial, lazy par outil) | ✅ |
| 9 | Docs : README, AGENTS, ARCHITECTURE, SECURITY, TESTING, ACTION_PLAN, CHANGELOG, LICENSE AGPL-3.0, THIRD_PARTY_NOTICES | ✅ |
| 10 | Déploiement : Dockerfile (multi-stage, non-root, healthcheck), nginx.conf (en-têtes sécurité, cache), docker-compose.yml (durci) | ✅ (validation statique ; build Docker non exécutable dans le bac à sable) |

## Exclusions décidées (justifiées dans FEATURE_MATRIX.md, 66 features)

- Diagnostics raw (ping ICMP, traceroute, scan de ports, ARP) : impossibles en navigateur / dangereux en self-host → remplacés par DoH + outils applicatifs.
- Modèles ML cloud (résumé IA, OCR cloud, traduction neuronale) :_contraires au privacy-first.
- Codecs propriétaires (HEIC/HEIF, TIFF avancé, certains formats vidéo) : licences/brevets.
- Authentification multi-utilisateur, comptes, stockage serveur : hors scope (app statique).

## Prochaines étapes recommandées (maintenance)

1. Publier l'image Docker sur un registre et la déployer sur Coolify (ressource Dockerfile, port 8080).
2. ~~Tests E2E Playwright en CI~~ ✅ fait en v1.1.0 ; ajouter axe (accessibilité) et captures visuelles.
3. Étendre périodiquement le catalogue (nouveaux specs Simple/Network/PDF) en suivant AGENTS.md.
4. Surveiller les CVE des dépendances (`npm audit`) à chaque release.
