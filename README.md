# My Construction (Laravel + React)

A small construction management demo app:
- **Laravel 12 API** with Sanctum auth, role middleware, and seeded demo data
- **React + TypeScript + Tailwind** frontend for browsing projects and viewing a dashboard

## Quick start (local)

### 1) Backend (Laravel API)

From `backend/`:

PowerShell:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

CMD:

```bat
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

Database:
- By default `backend/.env.example` is set up for MySQL.
- If you prefer SQLite, set `DB_CONNECTION=sqlite` and create a `database/database.sqlite` file.

API base URL (default): `http://localhost:8000/api/v1`

Demo users:
- Admin: `admin@example.com` / `password`
- Manager: `manager@example.com` / `password`

### 2) Frontend (React)

From `frontend/`:

PowerShell:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

CMD:

```bat
npm install
copy .env.example .env
npm run dev
```

Frontend URL (default): `http://localhost:5173`

## What’s included

- Public project browsing: `GET /api/v1/public/projects`
- Public project details: `GET /api/v1/public/projects/{id}`
- Auth (token): `/api/v1/auth/*`
- Dashboard (auth required): `GET /api/v1/dashboard`

## Publish to GitHub

1. Initialize git:

```bash
git init
git add .
git commit -m "Initial commit"
```

2. Create a new repository on GitHub (empty), then add remote + push:

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

Notes:
- `backend/.env` and `frontend/.env` are ignored by git.
- Don’t commit `backend/vendor` or `node_modules` (already ignored).
