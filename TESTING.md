# TESTING.md — SentinelTools

## Niveaux de test

| Niveau | Outil | Commande | Couverture |
|---|---|---|---|
| Unitaires | vitest | `cd app && npm test` | `src/lib/*` : réseau (CIDR/IPv6/DNS/DHCP), moteurs simples, tables, PDF ops |
| Intégrité catalogue | vitest | `npm test` | 686 outils = slugs uniques, catégorie valide, **aucun placeholder**, traduction FR 686/686, moteur enregistré |
| Types | tsc | `npm run typecheck` | `tsc --noEmit` sur tout `app/` |
| Build | Next.js | `npm run build` | export statique complet (≈709 pages) sans erreur |
| Smoke (export) | node | `node scripts/smoke.mjs` | 13 vérifications sur `app/out/` : pages présentes, assets, tailles, présence des 686 routes, tailles de bundles |
| Vérification pages | node | `node scripts/check-pages.mjs` | 686/686 pages SSG contiennent le nom de leur outil ; aucune page manquante/orpheline |
| Specs exécutées | vitest | `npm test` (`tests/spec-exec.test.ts`) | **chaque spec réseau (75) et simple (58) est exécutée avec ses valeurs par défaut** : aucune erreur interne (`undefined`, BigInt, `is not a function`…) |
| E2E navigateur | Playwright | `npm run test:e2e` | 701/701 pages, 0 erreur console/pageerror, 0 HTTP≥400 + 15 interactions : Ctrl+K, FR, base64, IPv4, calculatrice (+ rejet d'injection), XSS Markdown/SVG neutralisés, bac à sable JS, thème, favoris, responsive 390 px |
| Parcours fonctionnels | Playwright | `npm run test:journeys` | 18 assertions sur les outils à sortie non textuelle : PDF générés valides (pdf-lib), DOCX/PPTX → PDF (1 diapositive = 1 page), QR régénérés, aller-retour AES-GCM, générateurs mock, playgrounds, canvas |
| Audit comportemental | Playwright | `npm run audit:behavior` | **686 outils** : aucun message d'erreur interne à l'état initial ni après saisie, la sortie réagit à l'entrée, aucune sortie identique à l'entrée (détecte les outils factices) |
| Audit fichiers réels | Playwright | `npm run audit:files` | 213 outils à entrée fichier alimentés avec de vrais PNG/JPEG/PDF/WAV/WebM/ZIP ; les téléchargements sont **validés** (PDF rechargé avec pdf-lib, signatures PNG/JPEG/ZIP) |
| Accessibilité | Playwright + axe-core | `npm run audit:a11y` | 15 pages représentatives, thèmes clair et sombre, règles WCAG 2.0/2.1 A+AA : **0 violation** (corrigées en v1.1.0 : champs sans nom, contrastes, mode sombre illisible) |
| Conteneur | Docker | voir « Docker » ci-dessous | image runtime démarrée `--read-only --cap-drop ALL`, uid≠0, `/healthz`, CSP, puis E2E complet **à travers nginx + CSP** |

## Lancer tout d'un coup

```bash
cd app
npm run verify                       # tsc + vitest + build + smoke + check-pages
(cd out && python3 -m http.server 8899 &)   # puis, navigateur :
npm run test:e2e && npm run test:journeys && npm run audit:behavior && npm run audit:a11y && npm run audit:files
# Chromium système au lieu de celui de Playwright : PW_CHROMIUM=/chemin/chromium
```

La CI (`.github/workflows/ci.yml`) exécute exactement cette chaîne, plus `npm audit --audit-level=high` et la construction/démarrage durci de l'image Docker.

## Docker

```bash
docker build -t sentineltools .
docker run -d -p 8080:8080 --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges sentineltools
curl -fs localhost:8080/healthz && curl -sI localhost:8080/ | grep -i content-security-policy
cd app
# Extraire l'export de la même image pour que les scripts connaissent ses routes.
# Remplacer <container> par l'identifiant du conteneur de recette.
docker cp <container>:/usr/share/nginx/html out
BASE_URL=http://localhost:8080 npm run test:e2e
BASE_URL=http://localhost:8080 npm run test:journeys
```

## Règles de qualité bloquantes

- **Aucun placeholder** : le test d'intégrité vérifie qu'aucun outil n'a `desc` vide, `TODO`, ou moteur manquant.
- **Couverture FR** : chaque slug des 686 outils doit exister dans `FR_TOOLS` (test `fr coverage`).
- **Pas de régression** : avant chaque commit, `vitest` + `tsc` doivent être verts.
- **Perf** : le smoke test rapporte la taille du premier chargement (objectif < ~150 kB JS initial ; réalisé ≈103 kB) et vérifie le code-splitting (chaque outil = chunk séparé).

## Tests Playwright / visuels

`app/scripts/e2e-check.mjs` (Playwright, Chromium headless) valide automatiquement : les **701 pages** (accueil, 14 catégories, 686 outils) sans aucune erreur console/pageerror ni HTTP≥400, plus des interactions réelles (Ctrl+K, recherche, changement de langue FR, encodage base64, calculateur de sous-réseau). Lancer : `npm run build`, servir `app/out/` (ex. `python -m http.server 8899` dans `out/`), puis `node scripts/e2e-check.mjs`. Les parcours restants à couvrir manuellement : favoris persistés, thèmes clair/sombre, responsive 390 px, glisser-déposer de fichiers.

## Cas limites testés (sélection)

- IPv4 : masque → préfixe, plages → CIDR (plage non alignée), zone reverse, DHCP (options, bail, classes), EUI-64 → link-local.
- IPv6 : compression/décompression, CIDR, /64 host count, zone reverse nibble.
- Encodage : base64/base32/base58/URL avec entrées invalides (caractères hors alphabet).
- Hash : SHA-1/256/384/512, HMAC, comparaisons de digest, entrées vides.
- Générateurs : UUID v4, mots de passe (longueur min/max, jeux de caractères), wordlists (taille demandée).
- Catalogue : unicité des slugs, catégories référencées existantes, comptage par catégorie cohérent.
