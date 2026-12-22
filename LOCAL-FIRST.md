# Local First — mode à la demande

- Sans demande explicite « Local First », conserver le fonctionnement habituel et les règles du projet.
- « Local First » : valider le projet courant avant push, avec les contrôles natifs pertinents (tests, lint/typecheck, build).
- « Local First complet » : ajouter la recette intégrée, E2E et Docker lorsqu'ils existent et sont autorisés.
- Vérifier le SHA et l'état Git ; ne jamais considérer un dry-run ou un autre SHA comme une validation. Les changements non commités ne sont pas inclus dans le bundle de validation distante. Ne pas commiter ni pousser sans autorisation.
- Réutiliser les scripts existants et les preuves pertinentes du même SHA ; corriger les blocages réels et arrêter en cas d'échec persistant.
- Utiliser le lanceur mutualisé de validation de l'opérateur si le dépôt et le workflow sont autorisés. SentinelTools est le projet pilote autorisé ; confirmer l'état courant avant exécution. Si indisponible, utiliser les contrôles natifs non privilégiés ou signaler le blocage.
- Le runner Act actuel utilise un Docker privilégié : exécution manuelle par l'opérateur uniquement. Ne pas lancer ce chemin en autonomie, utiliser sudo, accéder au socket Docker, modifier l'allowlist ou contourner un refus. Demander à l'opérateur la recette nécessaire ; aucun secret, code non fiable, release ou déploiement.
- Conserver les gates, protections, workflows et règles métier du projet. GitHub Actions reste le contrôle indépendant lorsqu'il est requis. Aucun push/merge/déploiement sans autorisation.
- Restituer SHA, commandes, résultats, tests non exécutés et verdict.

Référence opérationnelle : documentation Local First fournie par le propriétaire dans son environnement privé.
