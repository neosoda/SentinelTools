# TESTING.md — SentinelTools

## Niveaux de test

| Niveau | Outil | Commande | Couverture |
|---|---|---|---|
| Unitaires | vitest | `cd app && npm test` | `src/lib/*` : réseau (CIDR/IPv6/DNS/DHCP), moteurs simples, tables, PDF ops |
| Intégrité catalogue | vitest | `npm test` | 686 outils = slugs uniques, catégorie valide, **aucun placeholder**, traduction FR 686/686, moteur enregistré |
| Types | tsc | `npm run typecheck` | `tsc --noEmit` sur tout `app/` |
| Build | Next.js | `npm run build` | export statique complet (≈709 pages) sans erreur |
| Smoke (export) | node | `node scripts/smoke.mjs` | 13 vérifications sur `app/out/` : pages présentes, assets, tailles, présence des 686 routes, tailles de bundles |
| E2E manuels | navigateur | parcours | Ctrl+K, recherche FR/EN, favoris, récents, thèmes clair/sombre, responsive, glisser-déposer |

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

Des parcours Playwright peuvent être ajoutés pour valider : recherche Ctrl+K, navigation par catégorie, favoris persistés, bascule thème/langue, rendu mobile (390 px) et desktop, et un parcours par catégorie reprezentative. En l'absence d'instance Playwright dans l'environnement CI actuel, ces parcours sont documentés et exécutables via le skill dédié ; les vérifications automatiques équivalentes (routes statiques, smoke, intégrité) tournent à chaque build.

## Cas limites testés (sélection)

- IPv4 : masque → préfixe, plages → CIDR (plage non alignée), zone reverse, DHCP (options, bail, classes), EUI-64 → link-local.
- IPv6 : compression/décompression, CIDR, /64 host count, zone reverse nibble.
- Encodage : base64/base32/base58/URL avec entrées invalides (caractères hors alphabet).
- Hash : SHA-1/256/384/512, HMAC, comparaisons de digest, entrées vides.
- Générateurs : UUID v4, mots de passe (longueur min/max, jeux de caractères), wordlists (taille demandée).
- Catalogue : unicité des slugs, catégories référencées existantes, comptage par catégorie cohérent.
