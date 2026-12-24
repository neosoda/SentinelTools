# SECURITY.md — SentinelTools

## Modèle de menace et posture

SentinelTools est une **application 100 % statique et 100 % client-side**. Il n'y a pas de backend applicatif, pas de base de données, pas de compte utilisateur. La surface d'attaque est donc volontairement minimale.

### Principes (Privacy by Design)

- **Aucun upload** : PDF, images, documents, secrets, clés, données personnelles sont traités dans le navigateur (WebCrypto, canvas, Web Workers, pdf-lib, WASM). Rien n'est transmis.
- **Trafic réseau sortant unique et borné** : les seuls appels autorisés sont des requêtes **DNS-over-HTTPS** vers une allowlist figée en dur dans `app/src/lib/network.ts` :
  - `https://dns.google/resolve`
  - `https://cloudflare-dns.com/dns-query`
  - `https://dns.quad9.net:5053/dns-query`
  Ces appels ne transportent que des noms de domaine (ou des adresses IP inversées, pour le DNS inverse, les listes noires et la recherche d'ASN dans les zones DNS de Team Cymru) demandés par l'utilisateur. **Ils partent uniquement au clic sur « Exécuter », jamais pendant la saisie.** Aucun contenu de fichier, aucune donnée personnelle.
- **Pas de télémétrie** : aucun analytics, aucun beacon, aucun log serveur de données utilisateur.
- **Stockage local uniquement** : préférences, favoris, récents, langue et thème dans `localStorage`.

### En-têtes de sécurité (`nginx.conf` + `security-headers.inc`, inclus dans chaque `location`)

- `Content-Security-Policy` : `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'self'`, **`connect-src 'self'` + les 3 résolveurs DoH uniquement** → le navigateur lui-même bloque tout autre trafic sortant. `script-src` autorise `'unsafe-inline'` (hydratation de l'export statique Next.js) et `'wasm-unsafe-eval'`, **mais pas `'unsafe-eval'`** : aucune évaluation dynamique de code dans l'application.
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy: same-origin`
- `Permissions-Policy` restrictif (caméra/micro limités à l'origine ; GPS, paiement, USB interdits)

### Surfaces d'injection traitées (v1.1.0)

| Surface | Risque | Mesure |
|---|---|---|
| Aperçu Markdown | HTML brut (`<img onerror>`, `<script>`, `javascript:`) injecté via `dangerouslySetInnerHTML` | assaini par DOMPurify (`lib/sanitize.ts`) ; vérifié par E2E |
| Aperçu SVG | script/événements dans le SVG saisi | rendu via `<img src="data:…">` (inerte) ; vérifié par E2E |
| Calculatrice scientifique | `Function()` sur la saisie | évaluateur par descente récursive (`lib/safemath.ts`), sans `eval`, tests anti-injection (`constructor`, `__proto__`…) |
| Playground JavaScript | `new Function` dans l'origine de l'app | exécution dans une iframe `sandbox="allow-scripts"` (origine opaque), console relayée par `postMessage` |
| Playground HTML/CSS | scripts de l'utilisateur | iframe `sandbox="allow-scripts"` sans `allow-same-origin` |

Dépendances : `npm audit` = 0 vulnérabilité (override `postcss ≥ 8.5.23` pour le postcss imbriqué de Next 15 ; `katex ≥ 0.19.1`) ; contrôlé en CI (`npm audit --audit-level=high`).

### Conteneur (Dockerfile)

- Build multi-stage : `node:22-alpine` (build) → `nginx:1.29-alpine` (runtime).
- Utilisateur **non-root** dédié (`sentinel`) ; nginx n'écrit que dans `/tmp` → `read_only: true` + `tmpfs: /tmp` (vérifié : conteneur démarré en lecture seule, uid≠0, ≈3 Mo RAM).
- `HEALTHCHECK` sur `/healthz` (port 8080). `cap_drop: ALL`, `no-new-privileges`, limites RAM/CPU dans `docker-compose.yml`.
- Image alpine à jour, aucune dépendance runtime exotique.

### Validation des entrées

- Tous les formulaires d'outils valident leurs entrées côté client (types, tailles, formats) avant traitement.
- Les parsers (CIDR, JSON, PEM, certificats…) rejettent les entrées invalides sans exception non gérée (gestion d'erreurs centralisée dans `ToolWorkspace`).
- Limite de taille implicite : les fichiers sont traités en mémoire navigateur ; les PDF volumineux utilisent des workers et des traitements paresseux.

### Ce qui est volontairement EXCLU (voir FEATURE_MATRIX.md)

- Sockets raw / ping ICMP / scan de ports (impossible en navigateur, dangereux en backend) → remplacés par des outils 100 % DoH/HTTP.
- Modèles ML cloud, OCR cloud, conversion HEIC/TIFF propriétaire → exclus (privacy + licence).
- Exécution de commandes, évaluation de code arbitraire côté serveur → interdit par conception.

### Signalement de vulnérabilité

Ouvrez une issue GitHub sur `neosoda/SentinelTools` (ou contactez le mainteneur) avec « SECURITY » dans le titre. Ne divulguez pas publiquement une vulnérabilité avant correctif.
