# Waste Management Database Portal

National waste management database portal for the **Solomon Islands** — Environment and Conservation Division (ECD).

## Services & Ports

| Service | Local URL | Port |
|---------|-----------|------|
| **Public / Staff Portal** | http://localhost:5000 | 5000 |
| **Django API** | http://localhost:5001/api/ | 5001 |
| **Django Admin** | http://localhost:5001/admin/ | 5001 |
| **Nginx (Docker)** | http://localhost | 80 |

## Navigation

**Before login (public):** Home · About ECD · Public Information · Request Resources · Contact ECD · Staff Login

**After staff login:** Dashboard · Provinces · Waste Management · GIS Mapping · Projects & Programs · Complaints & Enforcement · Reports · Resources · Administration · Logout

**Provincial officers** see only their **Provincial Portal** (province-scoped forms) plus Logout.

## Quick Start (Local)

```powershell
# 1. Setup environment
.\scripts\setup.ps1

# 2. Configure .env (USE_SQLITE=true for local dev without MySQL)

# 3. Backend — port 5001
cd backend
..\venv\Scripts\python manage.py migrate
..\venv\Scripts\python manage.py seed_data
..\venv\Scripts\python manage.py seed_staff
..\venv\Scripts\python manage.py runserver 0.0.0.0:5001

# 4. Frontend — port 5000 (separate terminal)
cd frontend
npm install
npm run dev
```

Or use the helper script:

```powershell
.\scripts\start-dev.ps1
```

Open **http://localhost:5000**

## Demo Staff Logins

| Username | Password | Role |
|----------|----------|------|
| `ecd.admin` | `admin123` | National Administrator (all provinces) |
| `staff.mal` | `staff123` | Malaita Provincial Officer |
| `staff.<code>` | `staff123` | Other provincial officers |

## Docker

```powershell
docker-compose up --build
```

| Service | URL |
|---------|-----|
| Portal (via nginx) | http://localhost |
| Portal (direct Vite) | http://localhost:5000 |
| API | http://localhost:5001/api/ |

Docker uses **MySQL** (`USE_SQLITE=false`) and runs `seed_data` + `seed_staff` on startup.

## Provincial Portal

- **Provincial staff** — auto-scoped to assigned province; ordinances, programs, categories, activities, facilities
- **National admin** — view any province: `GET /api/auth/provincial-portal/?province=<id>`

## Database

- **Name:** `wastemanagementdatabase`
- **Local SQLite:** `backend/db.sqlite3` when `USE_SQLITE=true`
- **MySQL schema:** `data/mysql_workbench_schema.sql`

## API Security

- **GET** endpoints — public read access
- **POST/PUT/PATCH/DELETE** — requires staff login (token auth)
- **Administration & audit** — staff + role permissions
