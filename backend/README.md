# Backend Jotaay / AUREA (Django REST Framework)

API REST complète (`/api/v1/*` + `/api/v1/admin/*`) construite avec **Django 5**, **Django REST Framework**, **SimpleJWT**, **drf-spectacular (Swagger UI)** et support **SQLite (démarrage rapide)** ou **MySQL 8 (`PyMySQL`)**.

---

## 1. Démarrage rapide Windows (< 5 minutes, avec SQLite)

Depuis le dossier `backend/` dans **PowerShell** :

```powershell
# 1. Créer et activer l'environnement virtuel
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Installer les dépendances
pip install -r requirements.txt

# 3. Configurer l'environnement (SQLite pour démarrer immédiatement)
Copy-Item .env.example .env
$env:DB_ENGINE = "sqlite"

# 4. Appliquer les migrations et charger le catalogue + comptes de test
python manage.py migrate
python manage.py seed_jotaay

# 5. Lancer le serveur API
python manage.py runserver 8000
```

> Pour utiliser **SQLite par défaut** sans retaper `$env:DB_ENGINE = "sqlite"`, mets simplement `DB_ENGINE=sqlite` dans `backend/.env`.

---

## 2. Démarrage avec MySQL 8

1. Crée la base de données MySQL :
   ```sql
   CREATE DATABASE jotaay_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
   *(Alternative Docker : lance `docker compose up -d` dans `backend/`, mot de passe `root`.)*
2. Dans `backend/.env`, renseigne :
   ```env
   DB_ENGINE=mysql
   DB_NAME=jotaay_db
   DB_USER=root
   DB_PASSWORD=ton_mot_de_passe
   DB_HOST=127.0.0.1
   DB_PORT=3306
   ```
3. Lance `python manage.py migrate`, `python manage.py seed_jotaay`, puis `python manage.py runserver 8000`.

---

## 3. URLs utiles

| Service | URL |
| --- | --- |
| **API v1 (client)** | `http://localhost:8000/api/v1/` |
| **API v1 (admin)** | `http://localhost:8000/api/v1/admin/` |
| **Swagger UI (doc interactive)** | `http://localhost:8000/api/docs/` |
| **ReDoc** | `http://localhost:8000/api/redoc/` |
| **Schéma OpenAPI YAML** | `http://localhost:8000/api/schema/` |
| **Admin Django** | `http://localhost:8000/admin/` |

---

## 4. Comptes de test (créés par `seed_jotaay`)

| Rôle | Email | Mot de passe | Détails |
| --- | --- | --- | --- |
| **Utilisateur démo** | `aissatou.kone@jotaay.sn` | `Jotaay2025!` | 20 crédits de bienvenue, non-staff |
| **Administrateur (staff)** | `admin@jotaay.sn` | `AdminJotaay2025!` | Accès `/api/v1/admin/*` et `/admin/` |

---

## 5. Paiements sandbox & idempotence

En mode développement (`PAYMENT_SANDBOX_MODE=True`), `POST /api/v1/payments/checkout` confirme immédiatement les paiements **Wave** et **Orange Money** :
- Envoyez le header `Idempotency-Key: <uuid>` (ou `idempotencyKey` dans le JSON) : un retry renvoie `200 OK` avec `idempotentReplay: true` sans double crédit.
- Même sans clé explicite, un double clic identique dans la fenêtre de `10` secondes (`PAYMENT_DEDUP_WINDOW_SECONDS`) est automatiquement dédupliqué (`1` seule transaction).

---

## 6. Lancer les tests automatisés

```powershell
$env:DB_ENGINE = "sqlite"
python manage.py test -v 2
```
