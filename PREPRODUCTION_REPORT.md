# SentinelTools — Rapport de recette préproduction

**Date : 2026-12-21 — Verdict : NO-GO production (recette incomplète).**

Aucun déploiement, tag, publication d'image, modification de Coolify ni merge dans main. Les corrections sont isolées dans `fix/preproduction-20261221`.

## Références et périmètre
- Référence origin/main consultée via GitHub : `3d1ad66c003437e10acc509f9ae5cb049122bc8e`.
- Commits applicatifs : `fc06c66713cae647a8800d405da6483684c61a53` et `7a46bc09cc791b9793530d5242bbd7a3a8f968c1`.
- Dernier commit de code : `7a46bc09cc791b9793530d5242bbd7a3a8f968c1`. Le commit documentaire contenant ce rapport est son successeur ; le SHA de la tête finale est disponible dans la PR (un fichier ne peut contenir le SHA de son propre commit sans auto-référence).
- Main vérifiée inchangée avant rédaction du rapport ; aucun checkout du poste de travail utilisateur et aucune modification locale de ce dernier.
- Documents examinés : AGENTS.md, TESTING.md, SECURITY.md, ARCHITECTURE.md, ACTION_PLAN.md ; CI, release, Dockerfile, Compose, nginx et CSP.

## Inventaire et niveau de preuve

| Indicateur | Résultat de cette session |
|---|---:|
| Entrées du catalogue analysées structurellement | 686 |
| Slugs uniques | 686 |
| Catégories déclarées | 14 |
| Traductions FR présentes (clés) | 686 |
| Slugs de catégorie orphelins / catégories principales inconnues | 0 / 0 |
| Outils entièrement validés de bout en bout sur l'application construite | 0 |
| Outils confirmés défaillants par inspection sur main | Au moins 2 (encrypt-file, decrypt-file) ; plusieurs outils réseau partageant les fonctions corrigées sont également affectés |
| Outils fonctionnels de bout en bout démontrés après correction | 0 |
| Outils non vérifiés de bout en bout sur la branche finale | 686 |

Les deux outils de fichiers étaient routés vers un formulaire de texte, sans import ni export binaire. Les 686 entrées et les 14 catégories sont comptées à partir des tableaux du code, les clés FR à partir des sept fichiers fr-*.ts. Ce n'est pas une exécution des moteurs, ni une validation des traductions à l'écran. La catégorie spéciale career annonce count=1 mais ne contient aucun toolSlug ; vérifier la sémantique de cet indicateur avec la page carrière (non corrigé faute de recette UI). Les autres compteurs de catégories correspondent à leur liste.

Les 686 slugs restent non vérifiés fonctionnellement au niveau application, y compris les outils dont la logique a été testée isolément. Ne pas additionner ces résultats comme une couverture fonctionnelle complète. Aucune conclusion de bon fonctionnement sur PDF, images/médias, conversions JSON/CSV/XML/YAML, développement, business, design, utilitaires, autres outils, ou DNS réel.

## Résultats techniques et fonctionnels

| Contrôle | Statut |
|---|---|
| Lecture du dépôt et du catalogue via GitHub | PASS structurel |
| Clone et synchronisation locale | BLOQUÉ : git ls-remote ne résout pas github.com |
| npm ci complet et audit des dépendances | NON EXÉCUTÉS : dépôt non clonable, cache npm vide |
| TypeScript strict (extraits réseau et deux nouveaux modules, TS 5.8.3, ES2022 + DOM) | PASS isolé, pas le typecheck de l'application |
| Tests Node 22.16.0 sur extraits TypeScript | 10/10 PASS, détaillés ci-dessous |
| Vitest / typecheck intégral / build / smoke / check:pages | NON EXÉCUTÉS dans cette session |
| Playwright E2E, comportement, parcours, fichiers, axe | NON EXÉCUTÉS |
| Antigravity / captures visuelles / responsive réel | NON EXÉCUTÉS : accès navigateur à une application construite indisponible |

Tests locaux indépendants : les nouveaux fichiers fileCrypto.ts et secureRandom.ts ont été recopiés dans un environnement isolé et leurs SHA Git blob correspondent aux fichiers de la branche (`859732c25567bc0ec62cfb36b81d2d19ee5a1d80` et `7e55a2d171da08b604a91bcbd9595656b3b99ce6`). Les fonctions réseau ont été recopiées sous forme d'extraits, sans prétendre avoir testé l'intégralité du module.

Commande utilisée pour la recette isolée : `node --experimental-strip-types --test check.mjs`, puis `tsc --strict --noEmit --target es2022 --lib es2022,dom network.ts secureRandom.ts fileCrypto.ts`. Exit 0 pour les deux.

Les 10 scénarios passent :
1. 33 masques IPv4 /0 à /32 et masque non contigu.
2. Préfixes CIDR IPv4/IPv6 malformés.
3. Plages IPv4 à la borne 255.255.255.255 et plage complète.
4. IPv6 ::, compression, IPv4 mappée et nombre exact d'adresses /0.
5. DoH : endpoint non autorisé, HTTP 503, SERVFAIL, NXDOMAIN, réponse malformée.
6. DNSBL : code de politique, CNAME seul et réponse de listing (fixtures simulées).
7. Tirage uniforme : rejet déterministe du reste du modulo.
8. Tirage aléatoire : taille, bornes et entrées invalides.
9. AES-GCM : binaire arbitraire, fichier vide, salt/IV différents, restitution exacte.
10. AES-GCM : mot de passe vide/incorrect, entrée trop courte, altération du chiffré.

Ces tests n'effectuent aucun appel DNS réel ; les fixtures sont injectées. Les tests Vitest correspondants et les parcours Playwright binaires sont ajoutés au dépôt mais leur exécution intégrée reste requise.

## Anomalies et corrections

| Constat | Correctif sur la branche |
|---|---|
| Conversion plage IPv4 vers CIDR peut boucler indéfiniment quand la borne supérieure vaut 255.255.255.255 | Suppression du wrap uint32 de la sentinelle 2^32 ; plage /0 couverte en un bloc |
| Masque 0.0.0.0 rejeté ; suffixes de préfixe invalides acceptés | Gestion /0 et validation stricte du format CIDR des deux familles |
| Compression IPv6 de :: vide ; compression illégale et IPv4 intégrée mal positionnée acceptées ; total approximatif peu précis | Compression correcte, contrôles et compte exact BigInt |
| HTTP/RCODE DNS en échec parfois interprété comme absence d'enregistrement | Exceptions explicites pour erreurs HTTP, RCODE non 0/3 et réponses malformées ; délai 10 s |
| Allowlist DoH contrôlée par origine et redirections autorisées | URL exacte autorisée, credentials omit, redirect error |
| DNSBL pouvait interpréter un code de politique ou un CNAME comme listing | Filtrage type A et codes d'erreur, résultat indéterminé signalé |
| Biais modulo dans les générateurs SecurityEngine et SimpleEngine (dont passphrases, PIN et tokens) | Échantillonnage uniforme par rejet WebCrypto ; passphrase GenSentinel par défaut 8 mots |
| encrypt-file et decrypt-file sans traitement de fichier | Nouveau moteur binaire AES-256-GCM : vrai import, .enc, téléchargement, refus d'un mot de passe erroné, limite 64 Mio, ObjectURL révoquée |
| Chiffrement texte avec mot de passe connu prérempli et résultat périmé possible après échec | Mot de passe vide à l'ouverture, obligatoire, sortie effacée avant traitement, taille minimale du chiffré |
| Documentation CI promettait un navigateur derrière nginx alors que job Docker ne faisait que des requêtes curl | E2E et parcours fonctionnels sur le conteneur construit, contrôle FS lecture seule et 404, healthcheck strict, consommation et nettoyage |

## Sécurité, confidentialité et performances

Inspection statique : export Next.js, nginx non-root, FS lecture seule, CSP existante avec allowlist DoH, aucune modification du workflow de release. Les nouveaux traitements de fichiers utilisent WebCrypto local et ne font aucun appel réseau ; leur interface utilise des URL blob révoquées. La limite choisie de 64 Mio borne l'allocation mais n'est pas une mesure de performance réelle. Le format binaire choisi est salt(16) || IV(12) || chiffré AES-GCM + tag(16), PBKDF2-SHA256 100 000 itérations alignées sur le chiffrement texte existant ; évaluer le durcissement et le versionnage du format avant production. Aucun nouvel accès réseau ou dépendance.

À vérifier : XSS/CSP et politique réseau dans un navigateur réel, isolation des iframes, comportement réel des trois résolveurs (en particulier compatibilité JSON Quad9 et politique DNSBL), ressources d'images/PDF/médias, fuites et workers, sécurité des fichiers malformés, licences effectives (AGPL et notices tierces conservées). Le build Docker utilise des tags de base non épinglés par digest ; reproductibilité bit-à-bit non démontrée. ToolWorkspace importe statiquement les moteurs ; le chargement effectif des bundles doit être mesuré, pas déduit des docs. Aucune mesure de performance, CPU, mémoire ou UX sur la branche ne peut être présentée comme acquise.

Limitations documentées préexistantes : font-inspector sans fixture dédiée, DOCX/PPTX vers PDF texte seulement, champs techniques encore en anglais, workers non généralisés. Aucun changement de design global.

## Recette Docker / CI

Docker absent dans l'environnement local (pas de commande docker ni socket). Aucun conteneur de production démarré. La CI historique main run 49098604913 est signalée verte (verify et docker), mais ses résultats ne sont pas ceux de cette recette. Son job Docker ne lançait pas Playwright. La branche réutilise la CI existante et ajoute E2E + journeys contre l'image locale du runner sur port 8080, extraction de l'export depuis le même conteneur, vérification 404 et FS lecture seule, collecte docker stats. Le workflow release.yml ne se déclenche que sur tags ou workflow_dispatch et n'a pas été modifié. Compatibilité Coolify non validée en exécution.

Les audits actuels ne permettent pas le verdict GO : behavior-audit accepte pour certains outils une simple variation de l'entrée ou des exceptions de couverture ; file-audit considère certains résultats textuels comme faibles et ignore certaines fixtures ; spec-exec accepte une erreur en résultat et utilise un DoH simulé. Les nouveaux tests ciblés ne remplacent pas une matrice d'oracles fonctionnels pour les 686 outils.

## Dépendances et PR

PR Dependabot ouvertes à la référence :
- #10 marked 15.0.12 → 18.2.0 ;
- #11 lucide-react 0.511.0 → 1.72.0 ;
- #12 next 15.5.29 → 16.4.6.

Montées majeures conservées séparées ; aucune fusion ni mise à jour aveugle. npm audit, audit d'image et recherche exhaustive de versions obsolètes non exécutés ; pas de garantie d'absence de CVE haute/critique.

## Blocages et décision

**NO-GO** : l'absence de preuve de fonctionnement de bout en bout pour 686 outils et l'absence de build/recette Docker intégrale sont bloquantes, indépendamment des dix tests isolés passants. Les anomalies corrigées doivent être confirmées avec la CI de la PR et les tests navigateur réels. Pas de passage en production avant :
- npm ci, audit haute/critique, typecheck, Vitest et build verts ;
- exécution des audits et parcours derrière nginx, analyse des résultats faibles/ignorés ;
- validation par outil de ses sorties attendues (cas valides, invalides, vides, limites, fichiers réels et contrôles d'intégrité) ; inventaire explicite de tout outil restant sans oracle ;
- contrôle visuel desktop/tablette/mobile, FR/EN, persistance, accessibilité et mesures de charge ;
- validation réseau réelle et vérification sécurité/licences ; aucune vulnérabilité haute/critique non résolue.

La PR reste en brouillon. Aucune fusion automatique.
