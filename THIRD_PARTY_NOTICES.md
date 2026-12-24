# THIRD_PARTY_NOTICES.md — SentinelTools

SentinelTools est un projet dérivé qui réutilise du code et des données des projets suivants. Le projet global est distribué sous **AGPL-3.0** (contrainte imposée par browserytools, AGPL-3.0). Les composants ci-dessous conservent leurs licences d'origine, compatibles avec l'AGPL-3.0.

| Source | Auteur / Dépôt | Licence | Réutilisation dans SentinelTools |
|---|---|---|---|
| TechSentinel Toolbox (pdf.techsentinel.fr) | neosoda/Tools | MIT | Code et outils fusionnés (images, PDF, données, dev, texte…) |
| Networking Toolbox | **Alicia Sykes** — [lissy93/networking-toolbox](https://github.com/lissy93/networking-toolbox), via le dérivé neosoda/networking-toolbox | MIT | Fichiers repris : `src/lib/zoneParser.ts` (inchangé), `src/lib/dhcpFingerprints.ts` (score modifié). Fonctions et organisation des références réseau réimplémentées dans `ipset.ts`, `dhcp.ts`, `dnssec.ts`, `netref.ts` |
| GenSentinel | neosoda/GenSentinel | MIT | Générateurs (`src/lib/generators.ts`) et **wordlist** (`src/lib/wordlist.ts`, `words5.ts`) |
| BentoPDF | goodtab/bentopdf | Apache-2.0 | Fonctionnalités PDF intégrées côté client (fusion, scission, rotation, métadonnées…) via `pdfops.ts` ; implémentation indépendante |
| browserytools | aghyad97/browserytools | **AGPL-3.0** | Outils navigateur (parité ~20 outils) ; impose la licence AGPL-3.0 au projet dérivé |

## Licences tierces

- **MIT** (Tools, networking-toolbox, GenSentinel) : autorisation d'utilisation, copie, modification, fusion, publication, distribution, sous-licence et vente, sous réserve de conserver la notice de copyright. Texte : https://opensource.org/licenses/MIT
- **Apache-2.0** (bentopdf) : idem + notice de changements explicites. Texte : https://www.apache.org/licenses/LICENSE-2.0
- **AGPL-3.0** (browserytools, et donc SentinelTools) : les utilisateurs doivent recevoir le code source complet, y compris via une offre écrite, lors de la distribution. Texte intégral : voir [LICENSE](LICENSE).

## Bibliothèques d'exécution (npm)

Les dépendances runtime (Next.js, React, Tailwind CSS, pdf-lib, etc.) sont listées dans `app/package.json` et `app/package-lock.json`, avec leurs licences respectives (MIT, Apache-2.0, BSD…). Voir `npm ls --all` ou le lockfile pour le détail. Aucune dépendance n'est embarquée sans son fichier de licence dans `node_modules`.

## Attribution

- Wordlist GenSentinel (MIT) — © neosoda, https://github.com/neosoda/GenSentinel
- BentoPDF (Apache-2.0) — © goodtab, https://github.com/goodtab/bentopdf
- browserytools (AGPL-3.0) — © aghyad97, https://github.com/aghyad97/browserytools
- Networking Toolbox (MIT) — © 2026 Alicia Sykes, https://github.com/lissy93/networking-toolbox

## Texte de la licence MIT (Networking Toolbox, GenSentinel)

Copyright (c) 2026 Alicia Sykes — Networking Toolbox
Copyright (c) 2026 GenSentinel

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
