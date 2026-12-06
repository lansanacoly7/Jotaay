# Compte-rendu — Préparation du contrat d'API Backend (Jotaay / JOTAAY)

## 1. Objectif
Définir un contrat d'API clair entre le **backend** et le **frontend** avant de démarrer le développement serveur, afin que toute l'équipe travaille sur la même base sans malentendus.

> **Important :** Aucun fichier du frontend (`src/`) n'a été modifié.

---

## 2. Ce qui a été fait

1. **Analyse complète du frontend existant** (`src/types.ts`, `src/data.ts`, `src/App.tsx`, pages et modales) pour identifier :
   - Tous les modèles de données attendus (`Drama`, `Episode`, `Story`, `Chapter`, `WatchProgress`, `ReadProgress`, `CoinPack`, `SubscriptionPlan`, `Transaction`, `UserPreferences`).
   - Tous les parcours utilisateurs (catalogue, recherche, lecture vidéo, liseuse, favoris, déblocage par crédits, abonnement, paiements Wave / Orange Money).

2. **Création des fichiers de contrat dans `docs/api/` :**
   - **`docs/api/openapi.yaml`** : Spécification technique complète au format **OpenAPI 3.0.3** (schémas JSON, paramètres, réponses, codes HTTP, sécurité JWT). Importable dans Swagger UI, Postman, Insomnia ou Bruno.
   - **`docs/api/API.md`** : Documentation synthétique en français à destination du groupe (conventions, tableau récapitulatif des routes, format d'erreur et points de discussion).

3. **Domaines fonctionnels couverts par le contrat :**
   - **Authentification (`/auth/*`)** : inscription, connexion, refresh token, déconnexion.
   - **Profil & Préférences (`/me`, `/me/preferences`)** : informations utilisateur, qualité vidéo par défaut, auto-play, thème/taille/interlignage de la liseuse.
   - **Découverte & Catalogue (`/home`, `/search`, `/dramas/*`, `/stories/*`)** : page d'accueil, recherche globale, filtres, protection des épisodes/chapitres premium (`streamUrl` protégé, aperçu gratuit `isPreviewOnly`).
   - **Bibliothèque & Progression (`/me/library/*`, `/me/progress/watch`, `/me/progress/read`)** : favoris, contenus débloqués, reprise de visionnage et de lecture.
   - **Monétisation & Paiements (`/monetization/*`, `/wallet/*`, `/payments/*`)** : abonnements, packs de crédits, déblocage à l'unité, paiements **Wave** et **Orange Money**.

---

## 3. Backend Django + MySQL implémenté (`backend/`)

Le backend complet a été initialisé dans un dossier séparé `backend/` (sans toucher au frontend `src/`) :
- **Stack :** Django 5.2, Django REST Framework, SimpleJWT (rotation + blacklist), `django-cors-headers`, `drf-spectacular` (Swagger UI & ReDoc), `PyMySQL` (MySQL 8).
- **Modèles & migrations :** `backend/api/models.py` et `backend/api/migrations/0001_initial.py` (15 tables MySQL).
- **Seed du catalogue :** `python manage.py seed_jotaay` charge les 8 séries, 33 épisodes, 6 histoires, 26 chapitres, 4 packs de crédits, 2 plans d'abonnement et le compte démo (`aissatou.kone@jotaay.sn` / `Jotaay2025!`).
- **Documentation interactive :** Swagger UI sur `http://localhost:8000/api/docs/` et ReDoc sur `http://localhost:8000/api/redoc/`.
- **Tests automatisés :** 5 suites de tests (`backend/api/tests.py`) validant auth, profil, préférences, catalogue, paywall, bibliothèque, progression, déblocage et paiements Wave / Orange Money.

---

## 4. Ce qui reste à faire
1. Renseigner le mot de passe MySQL dans `backend/.env` et créer la base `jotaay_db`.
2. Lancer `python manage.py migrate`, `python manage.py seed_jotaay`, puis `python manage.py runserver 8000`.
3. Faire tester Swagger UI (`http://localhost:8000/api/docs/`) par l'équipe frontend pour validation finale et ajuster si besoin.
4. Connecter le frontend à l'API (`http://localhost:8000/api/v1/`).
