# SECURITY.md — SentinelTools

## Modèle de menace et posture

SentinelTools est une **application 100 % statique et 100 % client-side**. Il n'y a pas de backend applicatif, pas de base de données, pas de compte utilisateur. La surface d'attaque est donc volontairement minimale.

### Principes (Privacy by Design)

- **Aucun upload** : PDF, images, documents, secrets, clés, données personnelles sont traités dans le navigateur (WebCrypto, canvas, Web Workers, pdf-lib, WASM). Rien n'est transmis.
- **Trafic réseau sortant unique et borné** : les seuls appels autorisés sont des requêtes **DNS-over-HTTPS** vers une allowlist figée en dur dans `app/src/lib/network.ts` :
  - `https://dns.google/resolve`
  - `https://cloudflare-dns.com/dns-query`
  - `https://dns.quad9.net/dns-query`
  Ces appels ne transportent que des noms de domaine demandés par l'utilisateur dans les outils de diagnostic DNS. Aucun contenu de fichier, aucune donnée personnelle.
- **Pas de télémétrie** : aucun analytics, aucun beacon, aucun log serveur de données utilisateur.
- **Stockage local uniquement** : préférences, favoris, récents, langue et thème dans `localStorage`.

### En-têtes de sécurité (nginx.conf)

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` restrictif (caméra/micro/GPS/USB interdits)
- CSP servie en mode `default-src 'self'` (les pages statiques n'utilisent ni script inline ni ressource externe)

### Conteneur (Dockerfile)

- Build multi-stage : `node:20-alpine` (build) → `nginx:1.27-alpine` (runtime).
- Utilisateur **non-root** dédié (`sentinel`, UID fixe), `read_only` possible via compose.
- `HEALTHCHECK` sur `/` (port 8080). `cap_drop: ALL`, `no-new-privileges`, limites RAM/CPU dans `docker-compose.yml`.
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
