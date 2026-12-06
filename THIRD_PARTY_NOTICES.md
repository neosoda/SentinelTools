# THIRD_PARTY_NOTICES.md — SentinelTools

SentinelTools est un projet dérivé qui réutilise du code et des données des projets suivants. Le projet global est distribué sous **AGPL-3.0** (contrainte imposée par browserytools, AGPL-3.0). Les composants ci-dessous conservent leurs licences d'origine, compatibles avec l'AGPL-3.0.

| Source | Auteur / Dépôt | Licence | Réutilisation dans SentinelTools |
|---|---|---|---|
| TechSentinel Toolbox (pdf.techsentinel.fr) | neosoda/Tools | MIT | Code et outils fusionnés (images, PDF, données, dev, texte…) |
| Networking Toolbox | neosoda/networking-toolbox | MIT | Outils réseau (adressage IP, sous-réseaux, DNS, DHCP…) — logique réécrite/étendue dans `src/lib/network.ts` |
| GenSentinel | neosoda/GenSentinel | MIT | Générateurs + **wordlist** (`src/lib/wordlist.ts`, `words5.ts`) avec attribution ; générateurs de mots de passe/phrases |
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
