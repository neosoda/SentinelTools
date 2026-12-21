# SentinelTools — Rapport de recette préproduction

**Date : 2026-12-21 — Verdict : GO pour la recette locale. Réserves explicites avant tout déploiement en production (section « Limites »).**

Ce rapport remplace la version précédente du même jour, qui était **NO-GO faute d'exécution de bout en bout** (inspection statique uniquement). Toutes les validations ci-dessous sont des **exécutions réelles** sur l'application construite, avec leurs résultats consignés.

## Périmètre et méthode

- Exécution intégrale en local sur le poste Windows : Node v26.15.0, Playwright 1.65.2 (Chromium headless shell 1255), branche `main` locale à jour d'`origin/main` (`5d1c841`).
- **Aucun push, aucune GitHub Action déclenchée, aucun Docker, aucun sous-agent, aucune infrastructure supplémentaire.**
- Commande unique standardisée : `cd app && npm run verify:full` — enchaîne typecheck, vitest, build, smoke, check-pages, puis démarre le serveur de recette, vérifie `/healthz`, exécute e2e, journeys, behavior, files, a11y, arrête le serveur et affiche un résumé ; **code de sortie non nul si une seule étape échoue** (rien n'est masqué).

## Infrastructure de recette mise en place

| Élément | Rôle |
|---|---|
| `app/scripts/serve-out.mjs` (`npm run serve:out`) | Serveur statique **sans dépendance** sur `127.0.0.1:8899` servant `app/out`. Réplique `nginx.conf` à l'identique : `try_files $uri $uri/ $uri/index.html`, page 404, `/healthz`, en-têtes de `security-headers.inc` (dont la CSP avec allowlist DoH), cache immutable sur `/_next/`. Chaque fichier est lu en une opération bornée (ouverture/fermeture immédiate), sans stream persistant ni watcher. |
| `app/scripts/verify-full.mjs` (`npm run verify:full`) | Orchestrateur : démarrage du serveur, sonde `/healthz`, enchaînement des suites avec `BASE_URL` injectée, arrêt garanti du serveur (y compris sur interruption), résumé OK/FAIL par étape et code de sortie agrégé. Options `--skip-build` et `--only <étapes>`. |
| `app/scripts/e2e-check.mjs` (modifié) | Ajout d'un journal de progression toutes les 50 pages et du **recyclage de l'onglet toutes les 100 pages** (cause racine de saturation mémoire, voir ci-dessous). Couverture inchangée : les 701 pages restent visitées avec les mêmes contrôles. |
| `package.json` | Scripts ajoutés : `serve:out`, `audit:deps` (`npm audit`), `verify:full`. |

Vérifications unitaires du serveur : `/healthz` 200, `/` 200, `/tools/base64/` 200 avec et sans slash final, page inexistante 404 (corps `404.html`), traversée `/../package.json` 404, `/pdf.worker.min.mjs` 200, en-têtes CSP strictement identiques à la production, réponse ~2-3 ms par fichier.

## Résultats exécutés

| Contrôle | Résultat réel | Preuve |
|---|---|---|
| TypeScript strict (`tsc --noEmit`) | PASS | étape `typecheck` de `verify:full` |
| Tests unitaires Vitest | **198/198 PASS** (9 fichiers) | sortie vitest de `verify:full` |
| Build Next.js 16.4.6 (export statique) | PASS — **708/708 pages** générées, 686 outils + 14 catégories + pages utilitaires | sortie build de `verify:full` |
| Smoke (13 routes clés + 404 + worker) | 13/13 PASS | sortie smoke |
| check-pages | 686/686 pages outil avec nom EN, 0 manquante, 0 orpheline | sortie check-pages |
| **E2E Playwright** | **701/701 pages visitées, 0 HTTP ≥ 400, 0 pageerror, 0 console.error** ; **15/15 interactions OK** : recherche Ctrl+K (36 résultats « pdf »), bascule FR (`lang=fr` + « Favoris »), base64, IPv4 `192.168.1.0/24 → 255.255.255.0`, calculatrice `2^10+sqrt(144) → 1036` **et injection de code rejetée**, markdown XSS neutralisé (`onerror`/`<script>`/`javascript:`), playground JS dans iframe `sandbox="allow-scripts"` (console relayée), aperçu SVG inerte, cidr-splitter `10.0.0.0/16 ×4 → 10.0.64.0/18`, ULA `fdxx:`, thème clair/sombre, favoris persistants, responsive 390 px sans débordement | sortie e2e, exit 0 |
| **Parcours fonctionnels (journeys)** | **21/21 OK** : PDF valides (texte, markdown, HTML — relus avec pdf-lib), QR régénérés (qr/wifi/vCard), aller-retour AES-GCM texte, **aller-retour binaire encrypt-file/decrypt-file exact octet par octet avec rejet du mauvais mot de passe sans téléchargement**, lorem-ipsum et générateurs de mock à 7 lignes, random-picker, playgrounds HTML/CSS en iframe, code-to-image, **docx-to-pdf (2 pages) et pptx-to-pdf (3 diapositives = 3 pages)** sur fixtures réelles | sortie journeys, exit 0 |
| **Audit comportemental (686 outils)** | **0 constat** — chaque outil réagit à une entrée réelle sans erreur interne : 217 réactifs texte, 220 réactifs numérique, 197 à entrée fichier, 52 autonomes | sortie behavior, exit 0 |
| **Audit fichiers (entrées binaires réelles)** | **215 outils OK, 0 constat** — fixtures PNG/JPEG/WebP/PDF/WAV/WebM/ZIP réelles, téléchargements validés par octets magiques (PDF relus, pages comptées) ; 23 outils à sortie textuelle seule (analyseurs/inspecteurs, listés dans la sortie) ; 3 ignorés : docx-to-pdf et pptx-to-pdf (couverts par journeys avec fixtures réelles), font-inspector (pas de fixture, limitation préexistante documentée) | sortie files, exit 0 |
| **Accessibilité (axe-core, WCAG 2 A/AA)** | **0 violation** sur 15 pages représentatives × thèmes clair et sombre (accueil, catégories, outils, favoris, recent, settings, privacy, contact) | sortie a11y, exit 0 |
| **npm audit** | **0 vulnérabilité** (dépendances de production et de développement) | `npm audit` et `npm audit --omit=dev` |
| **verify:full complet** | **10/10 étapes OK, exit 0**, serveur démarré et arrêté automatiquement (port 8899 libéré, aucun processus résiduel) | résumé final de `verify:full` |

La chaîne complète `npm run verify:full` a été exécutée **une fois de bout en bout** dans cette session : c'est la preuve que la commande standardisée fonctionne, pas seulement ses étapes prises isolément.

## Anomalies rencontrées et corrections

1. **EMFILE du serveur `serve` sous Windows** (blocage de la session précédente). Cause : le paquet `serve` maintient des descripteurs/streams sous forte parallélisme de requêtes. Correction : `serve-out.mjs`, serveur Node sans dépendance à lectures bornées. Après correction : 701 pages + tous les audits exécutés sans aucune erreur descripteur.
2. **Saturation mémoire de Chromium** pendant l'e2e : 701 chargements Next.js dans un seul onglet accumulent le tas JS (constaté : mémoire libre du poste descendue à ~2,3 Go, premier run > 20 min sans aboutir). Correction : recyclage de l'onglet toutes les 100 pages dans `e2e-check.mjs` (écouteurs d'erreurs réattachés à chaque onglet, couverture strictement identique). Après correction : run e2e complet en ~25 min, mémoire bornée, 0 erreur.
3. **Aucune anomalie fonctionnelle, de sécurité ou d'accessibilité détectée** par les suites exécutées : il n'y a eu aucun échec à corriger ni à masquer. Les corrections fonctionnelles de la session précédente (IPv4/IPv6, DoH, DNSBL, biais modulo, encrypt-file/decrypt-file) sont **confirmées par l'exécution** : les parcours correspondants passent (cidr-splitter, ULA, aller-retour binaire, rejet de mot de passe erroné).

## Limites et réserves (honnêteté de preuve)

- **Pas de matrice d'oracles exhaustive par outil** : les 686 outils sont prouvés réactifs et sans erreur interne, et 215 outils fichier produisent des sorties validées structurellement, mais l'exactitude métier de chaque sortie n'est pas prouvée individuellement pour les 686. Les 23 outils à sortie textuelle seule reposent sur un oracle faible.
- **DoH réel non testé** : les tests réseau utilisent des fixtures injectées ; la compatibilté réelle des trois résolveurs (dont le JSON Quad9 et la politique DNSBL) reste à valider en conditions réelles. L'allowlist de sortie est vérifiée statiquement (`app/src/lib/network.ts`) et la CSP de production est reprise à l'identique dans le serveur de recette.
- **Infrastructure de déploiement non exécutée** : la recette a tourné contre `serve-out.mjs` (Node) répliquant `nginx.conf`, pas contre l'image Docker/nginx ni Coolify (Docker absent du poste, hors périmètre « local sans Docker » de cette recette).
- **Pas de mesure de charge/performance** ; contrôle visuel limité au débordement horizontal 390 px et à axe-core ; pas de revue visuelle humaine des captures d'écran.
- `font-inspector` reste sans fixture dédiée (limitation préexistante documentée) ; DOCX/PPTX vers PDF restent des conversions texte.
- `npm audit` ne couvre pas les images de base Docker (tags non épinglés par digest) : reproductibilité bit-à-bit non démontrée.

## Reproductibilité

```bash
cd app
npm run verify:full                  # chaîne complète (~45 min sur ce poste, dominée par l'e2e 701 pages)
npm run verify:full -- --skip-build  # sans typecheck/vitest/build (validations déjà acquises)
npm run verify:full -- --only e2e,a11y
npm run serve:out                    # serveur de recette seul sur http://127.0.0.1:8899
npm run audit:deps                   # npm audit
```

## Verdict

**GO pour la recette préproduction locale** : toutes les validations exécutables localement passent avec des preuves d'exécution réelles — 198/198 tests unitaires, build 708/708 pages, 686/686 outils exportés et réactifs, 701/701 pages sans erreur JavaScript sous la CSP de production, 21/21 parcours fonctionnels (dont le chiffrement binaire de bout en bout), 0 violation d'accessibilité WCAG A/AA sur l'échantillon, 0 vulnérabilité npm, et une commande unique `npm run verify:full` qui automatise serveur, tests et arrêt avec un code de sortie fidèle.

**Réserves avant tout déploiement en production** (hors périmètre local de cette recette) : exécuter la recette contre l'image Docker/nginx réelle (en-têtes, FS lecture seule, healthcheck), valider les résolveurs DoH en conditions réelles, compléter la matrice d'oracles par outil pour les sorties métier, effectuer une revue visuelle humaine desktop/mobile FR/EN et des mesures de charge. Aucune de ces réserves n'est un échec constaté : ce sont des validations non exécutées faute d'infrastructure sur ce poste, documentées ici plutôt que masquées.

Aucun push, aucun tag, aucun déploiement effectués. Les changements de cette session sont locaux (scripts de recette, `package.json`, `e2e-check.mjs`, `tsconfig.json`/`next-env.d.ts` régénérés par Next 16 au build, présent rapport).
