<div align="center">

<a href="https://tools.techsentinel.fr/">
  <img src=".github/assets/sentineltools-banner.svg" alt="SentinelTools — 703 browser tools, 14 categories, zero file uploads, English and French" width="100%">
</a>

# SentinelTools

**One toolbox. Hundreds of possibilities. Your data stays yours.**

Free, open-source tools for PDFs, images, development, data, networking and everyday work.<br>
No account. No file uploads. No tracking.

[**Launch SentinelTools ↗**](https://tools.techsentinel.fr/) · [All tools](TOOL_CATALOG.md) · [Self-host](#self-hosting) · [Français](#français)

[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-2a2723?style=flat-square)](LICENSE)
[![Tools](https://img.shields.io/badge/tools-703-aee3c6?style=flat-square)](TOOL_CATALOG.md)
[![CI](https://github.com/neosoda/SentinelTools/actions/workflows/ci.yml/badge.svg)](https://github.com/neosoda/SentinelTools/actions/workflows/ci.yml)
[![Docker](https://img.shields.io/badge/Docker-self--hosted-a9b5ef?style=flat-square)](#self-hosting)

</div>

---

## A better way to get things done

Need to merge a PDF, inspect a JWT, compress an image or calculate a subnet? SentinelTools brings these everyday tasks together in one place, without sending your files to a remote processing service.

Built for developers, sysadmins, creators and anyone who needs a useful tool without installing another application.

<table>
<tr>
<td width="50%" valign="top">

**Private by design**

Sensitive operations run inside your browser. Your files are not uploaded and there is no analytics or account system.

</td>
<td width="50%" valign="top">

**One consistent workspace**

Instant multilingual search, keyboard shortcuts, drag and drop, favorites, recent tools and light/dark themes.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Open source, self-hostable**

A static Next.js application. No application server, database or API key to manage. Deploy with Docker or any suitable static web server.

</td>
<td width="50%" valign="top">

**Made for everyday work**

English and French interface and catalog, automatic browser language detection, and the freedom to choose your language manually.

</td>
</tr>
</table>

## Explore the toolbox

14 categories cover everything from creative workflows to infrastructure diagnostics.

| Category | What you can do |
| :--- | :--- |
| [Images](https://tools.techsentinel.fr/images/) | Edit, resize, convert, compress, watermark and remove metadata |
| [PDF](https://tools.techsentinel.fr/pdf/) | Merge, split, compress, reorder and extract pages |
| [Data](https://tools.techsentinel.fr/data/) | Work with CSV and JSON, clean and analyze data |
| [Developer](https://tools.techsentinel.fr/developer/) | Format code, test regex, decode JWT, compare text, encode data |
| [Text](https://tools.techsentinel.fr/text/) | Edit Markdown, count words, clean text and extract links |
| [Design](https://tools.techsentinel.fr/design/) | Generate palettes, check contrast and create CSS styles |
| [Career](https://tools.techsentinel.fr/career/) | Career and document utilities |
| [Files](https://tools.techsentinel.fr/files/) | Inspect files, create and extract ZIP archives |
| [Utilities](https://tools.techsentinel.fr/utilities/) | Calculators, unit converters, QR codes and timestamps |
| [Business](https://tools.techsentinel.fr/business/) | Create invoices and receipts, calculate margins and costs |
| [Social](https://tools.techsentinel.fr/social/) | Resize social images, prepare captions and check text lengths |
| [Security](https://tools.techsentinel.fr/security/) | Password generation, cryptography and security utilities |
| [Media](https://tools.techsentinel.fr/media/) | Inspect audio and video, extract frames and work with media |
| [Network](https://tools.techsentinel.fr/network/) | IPv4/IPv6, CIDR, DNS, DNSSEC, DHCP, PXE, certificates, HTTP headers and network references |

**Popular tools:** [Merge PDF](https://tools.techsentinel.fr/tools/pdf-merge/) · [Image compressor](https://tools.techsentinel.fr/tools/image-compress/) · [Subnet calculator](https://tools.techsentinel.fr/tools/ipv4-subnet-calculator/) · [DNS lookup](https://tools.techsentinel.fr/tools/dns-lookup/) · [JSON formatter](https://tools.techsentinel.fr/tools/json-formatter/) · [Password generator](https://tools.techsentinel.fr/tools/password-generator/)

[Browse the complete catalog of 703 tools →](TOOL_CATALOG.md)

## Privacy without compromise

SentinelTools has no application backend or upload endpoint. File processing uses browser-native APIs and local libraries such as Web Crypto, Canvas, PDF.js, pdf-lib and JSZip.

Preferences, favorites and recent activity are stored in your browser. You can erase them from Settings at any time.

**Network exception:** DNS diagnostic tools send DNS-over-HTTPS queries to a strict allowlist (Google, Cloudflare and Quad9). They are sent only when you press Run. Pages you have already visited keep working offline.

See the [security documentation](SECURITY.md) for the threat model and security controls.

## Self-hosting

Run your own instance in minutes. No database or application secrets are required.

### Docker Compose

```bash
git clone https://github.com/neosoda/SentinelTools.git
cd SentinelTools
docker compose up -d --build
```

Open [http://localhost:8080](http://localhost:8080).

### Docker image

Build from source:

```bash
docker build -t sentineltools .
docker run -d --name sentineltools -p 8080:8080 \
  --read-only --tmpfs /tmp --cap-drop ALL \
  --security-opt no-new-privileges sentineltools
```

Tagged images are also published through the [GHCR release workflow](.github/workflows/release.yml). See [releases](https://github.com/neosoda/SentinelTools/releases) for available versions.

<details>
<summary><strong>Deploy with Coolify</strong></summary>

- Repository: `neosoda/SentinelTools`, branch `main`, root directory `/`.
- Build pack: Dockerfile (or Docker Image with an existing GHCR tag).
- Internal port: `8080`; health endpoint: `/healthz`.
- Environment variables: none required.
- Former addresses: point `nettools.techsentinel.fr` and `gen.techsentinel.fr` to this service to redirect every old page to its replacement.
- Rollback: redeploy the previous image tag or Git commit.

The supplied container runs nginx as a non-root user. Compose includes read-only filesystem, dropped capabilities, temporary storage and resource limits.

</details>

## Development

Built with Next.js, React, TypeScript, Tailwind CSS and nginx. Static export keeps production deployment simple.

```bash
git clone https://github.com/neosoda/SentinelTools.git
cd SentinelTools/app
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test           # Unit tests and catalog integrity
npm run typecheck  # TypeScript
npm run build      # Static export in app/out/
npm run verify     # Types, tests, build, smoke and page checks
```

Every tool is registered in the central catalog, linked to a real engine and provided with a French translation. See [AGENTS.md](AGENTS.md) for contribution guidelines.

## Project documentation

| Reference | Contents |
| :--- | :--- |
| [Architecture](ARCHITECTURE.md) | Static application, tool engines and data flow |
| [Security](SECURITY.md) | Privacy model, deployment controls and reporting |
| [Testing](TESTING.md) | Test strategy and verification scripts |
| [Tool catalog](TOOL_CATALOG.md) | Complete tool inventory |
| [Feature matrix](FEATURE_MATRIX.md) | Source projects, integration coverage and exclusions |
| [Changelog](CHANGELOG.md) | Project history |
| [Third-party notices](THIRD_PARTY_NOTICES.md) | Credits and dependency licenses |

## Contributing

Found a bug or missing a useful tool? [Open an issue](https://github.com/neosoda/SentinelTools/issues/new). Contributions are welcome; keep them focused, privacy-first and consistent with the existing architecture. For security reports, follow [SECURITY.md](SECURITY.md).

## Français

**La boîte à outils universelle, directement dans votre navigateur.**

SentinelTools rassemble 703 outils gratuits dans 14 catégories : PDF, images, développement, données, réseau, cybersécurité et bien plus encore.

Aucun compte, aucun envoi de fichiers, aucune télémétrie. Les traitements se font localement dans le navigateur ; seuls les outils de diagnostic DNS utilisent des requêtes DNS-over-HTTPS vers des résolveurs autorisés.

L'interface et le catalogue sont disponibles en français et en anglais, avec détection automatique de la langue du navigateur, recherche rapide (`Ctrl+K`), favoris et thèmes clair/sombre.

Vous pouvez utiliser le service directement ou héberger votre propre instance avec Docker, sans serveur applicatif ni base de données.

[**Accéder à SentinelTools ↗**](https://tools.techsentinel.fr/) · [Catalogue](TOOL_CATALOG.md) · [Installation](#self-hosting) · [Documentation](#project-documentation)

## Credits & license

SentinelTools consolidates the work of [TechSentinel Toolbox](https://github.com/neosoda/Tools), [networking-toolbox](https://github.com/neosoda/networking-toolbox), [browserytools](https://github.com/aghyad97/browserytools), [GenSentinel](https://github.com/neosoda/GenSentinel) and [BentoPDF](https://github.com/goodtab/bentopdf). See the [feature matrix](FEATURE_MATRIX.md) and [third-party notices](THIRD_PARTY_NOTICES.md) for details.

Distributed under the [GNU Affero General Public License v3.0](LICENSE).

---

<div align="center">

<img src="app/public/icon.svg" width="30" height="30" alt="">

**SentinelTools** · An open-source project by [neosoda](https://github.com/neosoda)

[Website](https://tools.techsentinel.fr/) · [Issues](https://github.com/neosoda/SentinelTools/issues) · [Source code](https://github.com/neosoda/SentinelTools)

</div>
