# Tâches — Pape Alioune Sène (Admin)

> Statut mis à jour le 2026-12-09 (validation technique Lansana / smoke E2E local).

## T4 — Flux admin réel — ✅ VALIDÉ (technique)
- Tester sur le backend /api/v1 : login staff, créer/modifier/supprimer série, histoire, épisode, chapitre.
- Corriger les champs qui ne sauvegardent pas ou qui ne correspondent pas au modèle.
- DoD : CRUD complet OK depuis l'admin (http://localhost:5173/#/admin).
- Validation : login admin staff OK, `GET /admin/stats|members|payments|dramas` OK, CRUD create/update/delete drama+episode+story+chapter OK via `/api/v1/admin/*` (smoke E2E). Reste : confirmation visuelle manuelle dans l'UI admin.

## T5 — Workflow contenu aligné front — ✅ VALIDÉ (technique)
- Aligner publication / prix (crédits) / gratuit-payant / image-bannière-vidéo avec ce que le front affiche.
- Vérifier : un contenu publié en admin apparaît côté site, un contenu payant se débloque correctement.
- DoD : admin pilote le contenu réellement visible sur JOTAAY.
- Validation : contenu publié servi par `/api/v1` (catalogue), prix/crédits cohérents (unlock 402/200), checkout sandbox + transaction visible côté admin. Reste : confirmation visuelle manuelle bout-en-bout (publier en admin -> voir sur le site).
