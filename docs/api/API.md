# Contrat d'API — Jotaay (JOTAAY Streaming)

Ce document résume le contrat d'API conçu à partir des écrans et types du frontend (`src/types.ts`, `src/data.ts`, `src/App.tsx`).  
La spécification complète au format standard **OpenAPI 3.0.3** se trouve dans [`openapi.yaml`](./openapi.yaml) (importable directement dans **Swagger UI**, **Postman**, **Insomnia** ou **Bruno**).

---

## 1. Conventions générales

- **Base URL (dev) :** `http://localhost:8000/api/v1`
- **Format :** JSON (`Content-Type: application/json`)
- **Authentification :** JWT dans le header `Authorization: Bearer <accessToken>`
- **Dates :** ISO 8601 (`2026-05-12T18:30:00Z`) ou timestamps en ms pour `WatchProgress.updatedAt` / `ReadProgress.updatedAt`
- **Devise :** `XOF` (FCFA) en entiers (ex. `3000` pour `3 000 FCFA`)
- **Format d'erreur standard :**
  ```json
  {
    "code": "INSUFFICIENT_COINS",
    "message": "Solde de crédits insuffisant pour débloquer cet épisode.",
    "details": { "required": 10, "current": 5 }
  }
  ```

---

## 2. Vue d'ensemble des endpoints

### Authentification (`/auth`)
| Méthode | Route | Auth | Rôle |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Non | Créer un compte (crédite le bonus de bienvenue) |
| `POST` | `/auth/login` | Non | Connexion, retourne `accessToken`, `refreshToken`, `user` |
| `POST` | `/auth/refresh` | Non | Renouveler l'`accessToken` |
| `POST` | `/auth/logout` | Oui | Révoquer le `refreshToken` |

### Profil & Préférences (`/me`)
| Méthode | Route | Auth | Rôle |
| --- | --- | --- | --- |
| `GET` | `/me` | Oui | Profil, solde `coins`, `hasPass`, `subscription`, `preferences` |
| `PATCH` | `/me` | Oui | Modifier `fullName`, `phone`, `city`, `avatarUrl` |
| `GET` | `/me/preferences` | Oui | Lire `defaultQuality`, `autoPlayNext`, `readerTheme`, `readerSpacing`, `readerSize` |
| `PATCH` | `/me/preferences` | Oui | Mise à jour partielle des préférences (page Profil & Liseuse) |

### Découverte & Catalogue (`/home`, `/search`, `/dramas`, `/stories`)
| Méthode | Route | Auth | Rôle |
| --- | --- | --- | --- |
| `GET` | `/home` | Optionnel | Hero trending, sélection rédaction, tendances vidéo, étagère histoires |
| `GET` | `/search?q=...&scope=all\|dramas\|stories` | Optionnel | Recherche globale (`SearchModal`) |
| `GET` | `/dramas?q=&category=&exclusive=&page=&limit=` | Optionnel | Catalogue des séries (`DramasPage`) |
| `GET` | `/dramas/{dramaId}` | Optionnel | Fiche série + liste des épisodes (`DramaDetailPage`) |
| `GET` | `/dramas/{dramaId}/episodes/{episodeId}` | Optionnel | Détail + `streamUrl` si autorisé, sinon `403 CONTENT_LOCKED` |
| `GET` | `/stories?q=&category=&page=&limit=` | Optionnel | Catalogue des histoires (`StoriesPage`) |
| `GET` | `/stories/{storyId}` | Optionnel | Fiche histoire + sommaire des chapitres (`StoryDetailPage`) |
| `GET` | `/stories/{storyId}/chapters/{chapterId}` | Optionnel | Contenu complet ou extrait (`isPreviewOnly: true`) si verrouillé (`ReaderPage`) |

### Bibliothèque & Progression (`/me/library`, `/me/progress`)
| Méthode | Route | Auth | Rôle |
| --- | --- | --- | --- |
| `GET` | `/me/library` | Oui | `savedDramaIds`, `savedStoryIds`, `unlockedIds`, `watchProgress`, `readProgress`, `episodeProgressMap` |
| `POST` / `DELETE` | `/me/library/dramas/{dramaId}` | Oui | Ajouter / retirer une série de *Ma liste* |
| `POST` / `DELETE` | `/me/library/stories/{storyId}` | Oui | Ajouter / retirer une histoire de *Ma liste* |
| `PUT` | `/me/progress/watch` | Oui | Sauvegarder la position vidéo (`dramaId`, `episodeId`, `percent`, `seconds`) |
| `PUT` | `/me/progress/read` | Oui | Sauvegarder la progression lecture (`storyId`, `chapterId`, `percent`, `bookmarked`) |

### Monétisation, Portefeuille & Paiements (`/monetization`, `/wallet`, `/payments`)
| Méthode | Route | Auth | Rôle |
| --- | --- | --- | --- |
| `GET` | `/monetization/plans` | Non | Abonnements (`monthly`, `annual`) |
| `GET` | `/monetization/coin-packs` | Non | Packs de crédits (`pack-starter`, `pack-popular`, etc.) |
| `GET` | `/wallet` | Oui | Solde `coins`, statut `hasPass` et historique `transactions` |
| `POST` | `/wallet/unlock` | Oui | Débloquer un `episode` ou `chapter` avec des crédits (`402` si solde insuffisant, `409` si déjà débloqué) |
| `POST` | `/payments/checkout` | Oui | Initier un paiement `wave` ou `orange` **idempotent** (`Idempotency-Key` + anti-double-clic 10 s ; renvoie `201` ou `200` si rejeu) |
| `GET` | `/payments/{paymentId}` | Oui | Vérifier le statut (`pending`, `succeeded`, `failed`) |

### Administration (`/admin/*` — JWT + rôle `isStaff`)
| Méthode | Route | Auth | Rôle |
| --- | --- | --- | --- |
| `POST` | `/admin/login` | Non | Connexion staff (`403 ADMIN_REQUIRED` si non-staff) |
| `GET` | `/admin/stats` | Admin | KPIs catalogue, membres et revenus FCFA |
| `GET` | `/admin/members` | Admin | Liste des membres et total dépensé |
| `GET` | `/admin/payments` | Admin | Historique des paiements |
| `GET` / `POST` | `/admin/dramas` | Admin | Lister (tous statuts) / créer une série |
| `GET` / `PATCH` / `DELETE` | `/admin/dramas/{dramaId}` | Admin | Lire / modifier / supprimer une série |
| `GET` / `POST` | `/admin/episodes` | Admin | Lister / créer un épisode |
| `GET` / `PATCH` / `DELETE` | `/admin/episodes/{episodeId}` | Admin | Lire / modifier / supprimer un épisode |
| `GET` / `POST` | `/admin/stories` | Admin | Lister (tous statuts) / créer une histoire |
| `GET` / `PATCH` / `DELETE` | `/admin/stories/{storyId}` | Admin | Lire / modifier / supprimer une histoire |
| `GET` / `POST` | `/admin/chapters` | Admin | Lister / créer un chapitre |
| `GET` / `PATCH` / `DELETE` | `/admin/chapters/{chapterId}` | Admin | Lire / modifier / supprimer un chapitre |

---

## 3. Points à valider avec l'équipe Frontend

1. **Authentification :** Est-ce que le catalogue reste accessible sans compte (mode invité) et la connexion n'est demandée qu'au moment de sauvegarder / payer / débloquer ? *(Recommandé — c'est ce que le contrat prévoit avec `Auth: Optionnel` sur le catalogue).*
2. **Fréquence de sauvegarde de progression (`PUT /me/progress/watch`) :** Le front actuel met à jour le `localStorage` toutes les 800 ms. Avec le backend, il faudra **throttler** cet appel (ex. toutes les 10–15 secondes + au clic sur pause / changement d'épisode) pour ne pas saturer le serveur.
3. **Prix du Pass Mensuel :** `src/data.ts` indique `3 000 FCFA` tandis que le bandeau de `HomePage.tsx` affiche `3 500 FCFA` — le backend fera foi via `GET /monetization/plans`.
4. **Paiement Wave / Orange Money en dev :** Prévoir un mode sandbox côté backend où `POST /payments/checkout` renvoie directement `status: "succeeded"` pour tester facilement avant l'intégration réelle des APIs Wave/OM.
