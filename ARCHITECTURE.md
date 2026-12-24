# ARCHITECTURE — SentinelTools

## Vue d'ensemble

SentinelTools est une **application statique unique** (pas de microservices, pas de backend applicatif) construite avec **Next.js 15 en `output: "export"`** + **Tailwind CSS 4**, servie en production par **nginx** dans un conteneur Docker non-root.

```
Navigateur ──► nginx (Docker, :8080) ──► fichiers statiques app/out/
                  │                         ├── index.html            (catalogue, recherche Ctrl+K)
                  │                         ├── tools/<slug>/index.html  (703 pages d'outils, lazy-loadées)
                  │                         └── _next/static/...        (bundles splittés, cache immuable)
                  └── Appels réseau autorisés : UNIQUEMENT DoH (dns.google, cloudflare-dns.com, dns.quad9.net)
                                          pour les outils de diagnostic DNS. Aucun autre trafic sortant.
```

## Arborescence

```
SentinelTools/
├── Dockerfile / docker-compose.yml / nginx*.conf / security-headers.inc   # déploiement
├── .github/workflows/ci.yml      # CI : verify + audits navigateur + build/run Docker
├── app/                          # application Next.js
│   ├── src/
│   │   ├── data/catalog.ts       # REGISTRE CENTRAL : 14 catégories, 703 ToolDef, index de recherche
│   │   ├── lib/                  # logique pure, testée unitairement (aucun DOM)
│   │   │   ├── devtools.ts       #   SemVer, Conventional Commits, .gitignore, bac à sable JS
│   │   │   ├── safemath.ts       #   évaluateur d'expressions sans eval
│   │   │   ├── sanitize.ts       #   DOMPurify (Markdown) + aperçu SVG inerte
│   │   │   ├── network.ts        #   analyse IPv4/IPv6, enregistrements DNS, transport DoH (allowlist)
│   │   │   ├── ipset.ts          #   ensembles d'adresses IPv4+IPv6 (agrégation, différence, zones inverses)
│   │   │   ├── dhcp.ts / dnssec.ts / x509.ts / httpaudit.ts / dnsdiag.ts   # un domaine par fichier
│   │   │   ├── zoneParser.ts / dhcpFingerprints.ts   # repris de networking-toolbox (MIT)
│   │   │   ├── netref.ts / netLabels.ts   # références bilingues, traduction des libellés réseau
│   │   │   ├── generators.ts     #   secrets (fusion GenSentinel, MIT)
│   │   │   ├── simple.ts         #   moteurs génériques (texte, encodage, hash WebCrypto, générateurs…)
│   │   │   ├── pdfops.ts         #   opérations PDF côté client (pdf-lib, chargée à la demande)
│   │   │   ├── tables.ts         #   tables de données (118 éléments, devises, fuseaux…)
│   │   │   ├── wordlist.ts / words5.ts  # wordlists (réutilisation GenSentinel, MIT — voir THIRD_PARTY_NOTICES)
│   │   │   ├── i18n.ts + i18n.fr.ts + fr-1..7.ts  # dictionnaires EN/FR (703/703 outils traduits)
│   │   │   └── LangContext.tsx   # provider de langue (localStorage, <html lang>)
│   │   ├── components/
│   │   │   ├── AppShell.tsx      # shell : sidebar, recherche Ctrl+K, favoris, récents, thème, langue
│   │   │   └── tools/
│   │   │       ├── engineRouting.ts    # routage pur slug → clé de moteur (testable sans React)
│   │   │       ├── ToolWorkspace.tsx   # clé de moteur → composant (lazy par page)
│   │   │       └── engines/            # moteurs par domaine + moteurs pilotés par specs
│   │   │           ├── SimpleEngine.tsx + simpleSpecsExtra.ts   # outils "spec-driven"
│   │   │           ├── PdfSimpleEngine.tsx                     # outils PDF génériques
│   │   │           └── NetworkEngine.tsx + networkSpecsExtra.ts  # 95 outils réseau
│   │   └── app/                    # App Router (pages statiques, trailingSlash)
│   ├── tests/                    # vitest : logique, intégrité catalogue, exécution réelle de toutes les specs
│   └── scripts/                  # smoke, check-pages, e2e-check, journeys, behavior-audit, file-audit (Playwright)
├── FEATURE_MATRIX.md             # 540 fonctionnalités sources : 464 intégrées / 25 partielles / 51 exclusions justifiées
├── TOOL_CATALOG.md               # catalogue généré (703 outils)
└── docs : README, AGENTS, SECURITY, TESTING, ACTION_PLAN, CHANGELOG, THIRD_PARTY_NOTICES, LICENSE
```

## Principes

1. **Un registre, un routage** : chaque outil est une entrée `ToolDef` de `catalog.ts` ; `ToolWorkspace` fait correspondre le slug à un moteur. Pas de page orpheline, pas d'outil sans implémentation (test d'intégrité).
2. **Moteurs réutilisables** : beaucoup d'outils partagent un moteur piloté par une **spec déclarative** (Simple/PdfSimple/Network) — ajouter un outil = déclarer une spec + traductions, pas réécrire un composant.
3. **Logique pure hors des composants** : tout ce qui calcule vit dans `src/lib/` et est couvert par vitest ; les composants ne font que lier UI ↔ lib.
4. **Lazy loading systématique** : chaque page d'outil est sa propre route statique ; les bibliothèques lourdes (pdf-lib, etc.) sont en `dynamic import()` ; les traitements intensifs passent par Web Worker quand pertinent.
5. **Privacy by design** : traitements sensibles 100 % client (WebCrypto pour hash/HMAC, canvas pour images, pdf-lib pour PDF). Le seul trafic réseau autorisé est le DoH vers une allowlist fixe (voir SECURITY.md).
6. **i18n dès la conception** : tout texte UI passe par les dictionnaires ; les 703 descriptions d'outils ont une traduction FR (`fr-*.ts`), vérifiée par test.

## Flux de données

- **Entrée utilisateur** → validation dans le moteur → `lib/*` (pur) → rendu résultat + actions (copier/télécharger/réinitialiser).
- **Fichiers déposés** (glisser-déposer) → lus en `ArrayBuffer`/`FileReader` localement → jamais transmis.
- **Préférences** (langue, thème, favoris, récents) → `localStorage` uniquement.

## Pourquoi pas de backend ?

Aucun outil intégré n'a besoin d'un serveur : les cas qui en auraient (sockets raw, modèles ML cloud) sont **exclus explicitement** dans FEATURE_MATRIX.md. Un backend ajouterait de la surface d'attaque et des coûts sans bénéfice fonctionnel.

## Anciennes adresses

`app/src/data/legacy-routes.json` est la source unique des outils fusionnés et des routes de networking-toolbox. `npm run gen` en tire `legacy-redirects.conf` (nginx) et met à jour `TOOL_CATALOG.md` ; la CI échoue si ces fichiers sont périmés. Les favoris et l'historique suivent les identifiants fusionnés (`lib/storage.ts`). Si `nettools.techsentinel.fr` ou `gen.techsentinel.fr` pointent vers ce conteneur, nginx renvoie chaque ancienne page vers son équivalent sur `tools.techsentinel.fr`.

## Hors ligne

`public/sw.js` : fichiers hachés en cache d'abord, pages en réseau d'abord. Une page déjà visitée reste utilisable sans réseau. Les requêtes DoH ne sont jamais mises en cache.
