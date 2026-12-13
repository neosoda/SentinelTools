# SentinelTools

**La boîte à outils universelle, 100 % locale.** 686 outils en ligne — PDF, images, données, code, texte, réseau, sécurité, média, business — réunis dans une seule application statique, sans compte, sans upload, sans télémétrie.

🇬🇧 English below · 🇫🇷 Français en premier.

## Sommaire

- [Démarrage rapide](#démarrage-rapide)
- [Philosophie](#philosophie)
- [Fonctionnalités](#fonctionnalités)
- [Déploiement (Docker / Coolify)](#déploiement-docker--coolify)
- [Développement](#développement)
- [Sources fusionnées](#sources-fusionnées)
- [Licence](#licence)

## Démarrage rapide

```bash
# Développement
cd app
npm ci
npm run dev        # http://localhost:3000

# Tests
npm test           # vitest (unitaires + intégrité catalogue)
npm run typecheck  # tsc --noEmit

# Build statique (production)
npm run build      # génère app/out/

# Vérification complète (types, tests, build, smoke, pages)
npm run verify

# Production avec Docker
docker build -t sentineltools .
docker run -p 8080:8080 sentineltools
# ou: docker compose up -d
```

## Philosophie

- **Privacy by design** : PDF, images, secrets, clés et données personnelles sont traités **dans le navigateur** (WebCrypto, canvas, WASM, Web Workers). Aucun fichier n’est envoyé sur un serveur.
- **Un seul dépôt, une seule app** : un catalogue centralisé (`app/src/data/catalog.ts`), un registre d’outils, une recherche globale (Ctrl+K), des favoris et un historique récents en `localStorage`.
- **Statique** : l’app est exportée en HTML/JS pur (`output: "export"`), servie par nginx, déployable n’importe où (Coolify, NAS, CDN).
- **EN + FR** : toute l’interface et les 686 outils sont traduits (sélecteur de langue en haut de la barre latérale).

## Fonctionnalités

- **14 catégories, 686 outils** : images, PDF, données, développeur, texte, design, carrière, fichiers, utilitaires, business, réseaux sociaux, sécurité, média, **réseau & système** (CIDR, IPv6, DNS, DHCP, DNSSEC, diagnostics DNS-over-HTTPS).
- Recherche instantanée multilingue, palette de commandes **Ctrl+K**, favoris, outils récents, thèmes clair/sombre, URLs directes `/tools/<slug>/`.
- Boutons copier / télécharger / réinitialiser, exemples intégrés, glisser-déposer de fichiers directement sur une page d’outil.
- Les seuls appels réseau autorisés : **DNS-over-HTTPS** vers une allowlist stricte (dns.google, cloudflare-dns.com, dns.quad9.net) pour les outils de diagnostic DNS. Tout le reste est hors-ligne.

## Déploiement (Docker / GHCR / Coolify)

```bash
# Depuis l'image prébuildée (GHCR)
docker pull ghcr.io/neosoda/sentineltools:1.1.0
docker run -d --name sentineltools -p 8080:8080 \
  --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges \
  ghcr.io/neosoda/sentineltools:1.1.0

# Ou build local
docker build -t sentineltools .
docker run -p 8080:8080 sentineltools
```

Sur **Coolify** :
1. Créez (ou mettez à jour) une ressource **Dockerfile** (ou **Docker Image** `ghcr.io/neosoda/sentineltools:1.1.0`) pointant sur `neosoda/SentinelTools` (branche `main`, contexte `/`).
2. Domaine : `https://tools.techsentinel.fr` (port exposé **8080**, healthcheck HTTP sur `/healthz`).
3. Variables d’environnement : **aucune requise**. Ressources recommandées : 128 Mo RAM, 0.5 CPU (~3 Mo RAM au repos).
4. **Rollback** : redéployez le tag d'image précédent (`ghcr.io/neosoda/sentineltools:<tag>`) ou revenez au commit Git précédent dans Coolify (ou `docker compose up -d` avec le tag précédent).

- `Dockerfile` — build `app/` (`node:22-alpine`) puis image `nginx:1.29-alpine`, user non-root `sentinel`, `HEALTHCHECK` sur `/healthz`.
- `nginx-main.conf` — nginx non-root : pid et fichiers temporaires dans `/tmp`, pas de journal d'accès, 1 worker (≈3 Mo RAM au repos).
- `nginx.conf` + `security-headers.inc` — **CSP stricte** (`connect-src` limité aux 3 résolveurs DoH), `nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, cache immuable pour `/_next/`, `no-cache` pour les pages, `/healthz`, page `/404.html` dédiée.
- `docker-compose.yml` — service durci (`read_only` + `tmpfs /tmp`, `cap_drop: ALL`, `no-new-privileges`, limites mémoire/CPU).

## Développement

```
app/
  src/
    data/catalog.ts        # registre central : catégories + 686 ToolDef + recherche
    lib/                   # logique pure testable (network.ts, simple.ts, pdfops.ts, office.ts, sanitize.ts, i18n*.ts…)
    components/
      AppShell.tsx         # shell (sidebar, Ctrl+K, thème, langue)
      tools/ToolWorkspace.tsx  # routage slug → moteur
      tools/engines/       # moteurs par domaine + moteurs pilotés par specs (Simple/PdfSimple/Network)
  tests/                   # vitest : logique + intégrité du catalogue + parité EN/FR
  scripts/                 # smoke, check-pages, e2e-check, journeys, a11y-audit, behavior-audit, file-audit
```

**Ajouter un outil** : 1) entrée dans `catalog.ts` (slug, name, desc EN, catégorie) ; 2) traduction FR dans `lib/fr-*.ts` ; 3) spec dans le moteur adapté (`SimpleEngine`/`simpleSpecsExtra.ts`, `PdfSimpleEngine`, `NetworkEngine`) ou composant dédié ; 4) `npm test` vérifie que chaque outil a un moteur et une traduction.

## Sources fusionnées

SentinelTools unifie : **TechSentinel Toolbox** (neosoda/Tools, pdf.techsentinel.fr), **networking-toolbox** (neosoda/networking-toolbox), **browserytools** (aghyad97/browserytools), **GenSentinel** (neosoda/GenSentinel) et **BentoPDF** (goodtab/bentopdf). Voir `FEATURE_MATRIX.md` (510 fonctionnalités : 444 intégrées, 66 exclusions justifiées — modèles ML cloud, sockets raw, décodeurs propriétaires) et `THIRD_PARTY_NOTICES.md`.

## Licence

[AGPL-3.0](LICENSE) — choisie car le code dérivé de browserytools (AGPL-3.0) est réutilisé. Voir `THIRD_PARTY_NOTICES.md` pour les composants MIT/Apache-2.0.

---

# SentinelTools (English)

**The universal toolbox, 100 % local.** 686 browser tools across 14 categories — PDF, images, data, developer, text, design, career, files, utilities, business, social, security, media, and network/system — unified in a single static Next.js application.

- **Privacy by design**: all sensitive processing (WebCrypto, Canvas, PDF.js, pdf-lib, JSZip) happens locally in your browser. Zero file uploads, zero accounts, zero analytics. The only allowed outbound network calls are DNS-over-HTTPS queries to a strict allowlist (`dns.google`, `cloudflare-dns.com`, `dns.quad9.net:5053`), enforced by nginx CSP.
- **Bilingual EN / FR**: full UI chrome, core pages, 404 page, and all 686 tool titles/descriptions available in English and French, with light/dark themes and keyboard search (`Ctrl+K`).
- **Quick start**: `cd app && npm ci && npm run dev` · Verify: `npm run verify` · Production Docker: `docker build -t sentineltools . && docker run -p 8080:8080 --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges sentineltools` (or pull `ghcr.io/neosoda/sentineltools:1.1.0`).
- **Documentation**: see [ARCHITECTURE.md](ARCHITECTURE.md), [SECURITY.md](SECURITY.md), [TESTING.md](TESTING.md), [FEATURE_MATRIX.md](FEATURE_MATRIX.md), [CHANGELOG.md](CHANGELOG.md), and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **License**: [AGPL-3.0](LICENSE).
