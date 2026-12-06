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
| E2E navigateur | Playwright | `node scripts/e2e-check.mjs` (serveur statique sur `app/out/`) | **701/701 pages visitées, 0 erreur console/pageerror, 0 HTTP≥400** + interactions réelles : Ctrl+K (36 résultats pour « pdf »), switch FR (`<html lang="fr">`), encodage base64, calculateur IPv4 |
| E2E manuels | navigateur | parcours | favoris, récents, thèmes clair/sombre, responsive, glisser-déposer |

## Lancer tout d'un coup

```bash
cd app
npx tsc --noEmit && npx vitest run && npx next build && node scripts/smoke.mjs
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
