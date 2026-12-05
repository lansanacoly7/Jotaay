# JOTAAY — Back-office (Django)

## Installation (PowerShell, depuis `backend/`)

    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    $env:DJANGO_DEBUG = "1"
    python manage.py migrate
    python manage.py setup_roles
    python manage.py import_demo
    python manage.py createsuperuser
    python manage.py runserver

Administration : http://127.0.0.1:8000/admin/

## Ajouter un membre de l'équipe

Avec un compte super admin : **Utilisateurs → Ajouter**, cocher **Statut équipe**,
puis choisir un groupe : Éditeur, Support ou Finance.

## Tests

    python manage.py test

## Avant une mise en production

- Définir `DJANGO_SECRET_KEY` et `DJANGO_ALLOWED_HOSTS`, ne pas activer `DJANGO_DEBUG`.
- Passer à PostgreSQL.
- Héberger les vidéos sur un service protégé (les épisodes payants ne doivent pas avoir d'adresse publique).
- Limiter les tentatives de connexion et ajouter une double authentification.
- Servir les fichiers statiques (`collectstatic`).

## Lancer le site avec le backend

Deux terminaux : `python manage.py runserver` dans `backend/`, puis `npm run dev` à la racine.
Le site lit `/api/catalog/`, qui ne contient que le contenu en ligne. Le texte et la vidéo des
contenus payants n'y figurent pas.

Si le port 8000 est déjà pris : `python manage.py runserver 8010`, puis dans le terminal du site
`$env:JOTAAY_API = "http://127.0.0.1:8010"` avant `npm run dev`.

## Administration intégrée au site

Adresse : http://localhost:5173/#/admin (lien « Administration » en bas du site). Mêmes comptes et
mêmes rôles que l'administration Django, qui reste nécessaire pour gérer les utilisateurs et lire le journal.

## Données et médias de démonstration

    python manage.py seed_demo            # abonnés et paiements FICTIFS (affichés comme tels)
    python manage.py seed_demo --clear    # les supprimer avant la mise en ligne
    python manage.py make_demo_videos     # courtes vidéos d'illustration pour les épisodes gratuits
