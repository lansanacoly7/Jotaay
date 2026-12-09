# Tâches — Maïmouna Sall (Front client)

> Statut mis à jour le 2026-12-09 (validation Lansana / smoke E2E local + validation visuelle).

## T6 — Parcours connecté bout-en-bout — ✅ TERMINÉ
- Valider sur le vrai backend : création de compte / login, achat pack (simulé), déblocage épisode/chapitre, favoris, progression lecture/vidéo.
- Corriger les cas d'erreur : session expirée (refresh/401), solde insuffisant, erreur réseau, états de chargement.
- DoD : parcours complet sans erreur (compte -> pack -> déblocage -> lecture/visionnage -> progression gardée après refresh).
- Validation : API client alignée sur `/api/v1` (auth/wallet/checkout/unlock/library/progress). E2E : register/login/refresh/me OK, checkout sandbox OK, unlock épisode OK, progression watch+read persistée après relecture, favoris OK. Design/UX validé visuellement par le lead.

## T7 — UX / textes — ✅ TERMINÉ
- Nettoyer les textes cassés (mojibake) restants sur le site.
- États vides/chargement/erreur propres sur compte, bibliothèque, lecture/vidéo.
- DoD : aucun texte cassé visible sur le parcours principal ; écrans vides gérés.
- Validation : mojibake corrigé (`Modals.tsx`, `App.tsx`, `data.ts`, `backend/README.md`) + rebranding AUREA→JOTAAY résiduel nettoyé. Build front OK.

## T8 — Amélioration design UX/UI — ✅ TERMINÉ
- Améliorer l'interface (design, UX/UI) : hiérarchie visuelle, cohérence des composants, espacements, typographie, couleurs, responsive mobile.
- Polir les écrans clés (accueil, catalogue, détail, lecteur, wallet/profil) pour un rendu plus propre et pro.
- DoD : interface plus claire, cohérente et agréable sur mobile + desktop.
- Validation : fusion `Dev_Maimouna_Sall` intégrée sur `test`, rendu validé visuellement par le lead (« je valide »).
