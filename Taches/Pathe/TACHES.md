# Tâches — Pathe Fall (Back-end)

> Statut mis à jour le 2026-12-09 (validation Lansana / smoke E2E local).

## T1 — Contrat API /api/v1 (source de vérité) — ✅ TERMINÉ
- Verrouiller les réponses/erreurs des endpoints utilisés par le front et l'admin : auth, catalogue (home/dramas/stories/detail), wallet/unlock/checkout, library/progress, admin CRUD.
- Aligner docs/api/openapi.yaml (et Swagger) sur le comportement réel.
- DoD : front + admin consomment sans adapter côté client, erreurs claires (401/402/404/409/validation).
- Validation : front+admin branchés sur `/api/v1`, build front OK, tests backend 9/9 OK, smoke E2E 44/44 OK.

## T2 — Paiement simulé robuste + règles d'accès — ✅ TERMINÉ
- Paiement sandbox (Wave/Orange) : idempotent, pas de double crédit sur double clic / retry.
- Vérifier les règles d'accès contenu : gratuit / payant / débloqué / pass actif.
- DoD : 2 clics = 1 seule transaction ; accès contenu cohérent.
- Validation : checkout pack sandbox OK + replay `idempotencyKey` = 1 seule transaction (pas de double crédit) ; unlock épisode payant OK, double-unlock rejeté (409), accès pass/abonnement vérifié.

## T3 — Endpoints admin + setup dev — ✅ TERMINÉ
- Compléter/fiabiliser les endpoints /api/v1/admin/* (CRUD séries/histoires/épisodes/chapitres, champs cohérents avec le modèle, médias URL).
- Mettre à jour backend/README.md (lancement Windows/sqlite, seed, comptes de test).
- DoD : CRUD admin fonctionne sur le vrai backend ; un dev démarre le back en < 10 min.
- Validation : CRUD admin drama/episode/story/chapter vérifié en E2E (create/update/delete) + stats/members/payments OK. README présent.
