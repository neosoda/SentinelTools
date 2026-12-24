# AGENTS.md — SentinelTools

Instructions pour tout agent (humain ou IA) travaillant sur ce dépôt.

## Mission

SentinelTools est une plateforme statique unifiée de 703 outils 100 % locaux (privacy-first). Objectif : aucun placeholder, aucune fonctionnalité simulée, aucune régression.

## Règles d'or

1. **Un outil = une entrée `catalog.ts` + un moteur réel + une traduction FR.** Le test `tests/catalog.test.ts` échoue sinon. Ne jamais commiter un outil sans implémentation.
2. **Logique pure dans `app/src/lib/`**, testée avec vitest. Les composants React ne contiennent pas d'algorithme non trivial.
3. **Jamais de trafic réseau sortant** hors allowlist DoH (`app/src/lib/network.ts` : dns.google, cloudflare-dns.com, dns.quad9.net). Pas de télémétrie, pas d'analytics, pas de CDN externe.
4. **Traitement sensible côté client uniquement** (WebCrypto, canvas, pdf-lib, WASM). Pas d'upload de fichiers utilisateur.
5. **i18n obligatoire** : EN dans `catalog.ts`, FR dans `app/src/lib/fr-*.ts`. Le test vérifie 703/703.
6. **Pas d'AI slop UI** : pas de gradients décoratifs, pas de cartes géantes, pas de marketing creux, pas d'animations excessives. Design dense, cohérent, accessible (contraste, clavier, focus).
7. **Locale/FR** : l'app cible público FR + EN. Textes d'interface via dictionnaires uniquement.

## Ajouter un outil (procédure)

1. `ToolDef` dans `app/src/data/catalog.ts` (slug kebab-case unique, `name`, `desc` EN, catégorie existante, icône).
2. Traduction FR dans le `fr-*.ts` concerné (résultat : `FR_TOOLS[slug]`).
3. Moteur : spec dans `SimpleEngine`/`simpleSpecsExtra.ts`, `PdfSimpleEngine`, `networkSpecsExtra.ts` (réseau ; `network: true` pour toute requête DoH), ou composant dédié dans `engines/` enregistré dans `ToolWorkspace.tsx`.
4. `cd app && npx vitest run && npx tsc --noEmit` doivent passer.
5. Lancer `npm run gen` (`TOOL_CATALOG.md` et redirections) et `FEATURE_MATRIX.md` si l'outil couvre une feature source.

## Commandes

```bash
cd app
npm run dev        # dev
npm test           # vitest
npm run typecheck  # tsc --noEmit
npm run build      # export statique → app/out
node scripts/smoke.mjs   # vérifie l'export (13 checks)
```

## Style de code

- TypeScript strict, composants fonctionnels, hooks standards.
- Pas de `any` sans justification en commentaire. Pas de `console.log` en prod.
- Tailwind 4 (classes utilitaires) ; design tokens via variables CSS dans le shell.
- Commits atomiques, messages en français ou anglais descriptifs (pas de "fix", "wip").

## Interdictions

- Ne pas introduire de dépendance réseau au runtime (fetch/axios vers l'extérieur).
- Ne pas supprimer un slug sans l'ajouter à `aliases` dans `app/src/data/legacy-routes.json`.
- Ne pas ajouter de compte utilisateur, de base de données, de file d'attente.
- Ne pas supprimer/archiver les dépôts sources d'origine (neosoda/Tools, networking-toolbox, browserytools, GenSentinel, bentopdf).
- Ne pas changer la licence (AGPL-3.0) ni retirer les notices (THIRD_PARTY_NOTICES.md).

## Boucle de travail (Loop Engineering)

Analyser → Planifier → Implémenter → Tester → Corriger → Valider → Committer → Mettre à jour la matrice → lot suivant. Ne pas demander de validation intermédiaire pour les décisions techniques courantes.

<!-- local-first:start -->
## Mode Local First (sur demande uniquement)
Si l'opérateur demande explicitement « Local First » ou « Local First complet », lire [LOCAL-FIRST.md](LOCAL-FIRST.md) et appliquer ce mode de validation, sans déroger aux règles de sécurité et aux gates du projet. Sinon, conserver le fonctionnement habituel.
<!-- local-first:end -->
