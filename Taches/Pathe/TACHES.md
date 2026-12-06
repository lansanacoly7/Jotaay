# Tâches — Pathe Fall (Back-end)

## T1 — Contrat API /api/v1 (source de vérité)
- Verrouiller les réponses/erreurs des endpoints utilisés par le front et l'admin : auth, catalogue (home/dramas/stories/detail), wallet/unlock/checkout, library/progress, admin CRUD.
- Aligner docs/api/openapi.yaml (et Swagger) sur le comportement réel.
- DoD : front + admin consomment sans adapter côté client, erreurs claires (401/402/404/409/validation).

## T2 — Paiement simulé robuste + règles d'accès
- Paiement sandbox (Wave/Orange) : idempotent, pas de double crédit sur double clic / retry.
- Vérifier les règles d'accès contenu : gratuit / payant / débloqué / pass actif.
- DoD : 2 clics = 1 seule transaction ; accès contenu cohérent.

## T3 — Endpoints admin + setup dev
- Compléter/fiabiliser les endpoints /api/v1/admin/* (CRUD séries/histoires/épisodes/chapitres, champs cohérents avec le modèle, médias URL).
- Mettre à jour ackend/README.md (lancement Windows/sqlite, seed, comptes de test).
- DoD : CRUD admin fonctionne sur le vrai backend ; un dev démarre le back en < 10 min.
