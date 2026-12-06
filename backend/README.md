# Backend Jotaay / JOTAAY (Django + MySQL)

API REST complète construite avec **Django 5**, **Django REST Framework**, **SimpleJWT**, **drf-spectacular (Swagger UI)** et **MySQL** (`PyMySQL`).

## 1. Prérequis
- Python 3.11+
- Serveur **MySQL 8** (via XAMPP, WAMP, Laragon, MySQL Installer ou `docker compose up -d`)

## 2. Configuration MySQL
1. Crée la base de données MySQL :
   ```sql
   CREATE DATABASE jotaay_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Copie `.env.example` vers `.env` et renseigne tes identifiants MySQL (`DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`).

*(Si tu utilises Docker : lance `docker compose up -d` dans `backend/`, puis mets `DB_PASSWORD=root` dans `.env`.)*

## 3. Installation & lancement
Depuis le dossier `backend/` (PowerShell) :

```powershell
.\.venv\Scripts\Activate.ps1
python manage.py makemigrations api
python manage.py migrate
python manage.py seed_jotaay
python manage.py runserver 8000
```

## 4. URLs utiles
- **API v1 :** `http://localhost:8000/api/v1/`
- **Swagger UI (doc interactive pour le front) :** `http://localhost:8000/api/docs/`
- **ReDoc :** `http://localhost:8000/api/redoc/`
- **Admin Django :** `http://localhost:8000/admin/`

## 5. Compte démo créé par `seed_jotaay`
- **Email :** `aissatou.kone@jotaay.sn`
- **Mot de passe :** `Jotaay2025!`

## 6. Lancer les tests automatisés
```powershell
python manage.py test
```
*(Sans serveur MySQL démarré en local, tu peux lancer les tests sur SQLite avec `$env:DB_ENGINE="sqlite"; python manage.py test`.)*
