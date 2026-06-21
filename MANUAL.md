# Waste Management Database Portal — Full Workflow Manual

**Environment and Conservation Division (ECD)**  
**Solomon Islands — National Waste Management Database**  
**Project:** `wastemanagementdatabasedev`

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Installation & First-Time Setup](#2-installation--first-time-setup)
3. [Starting & Stopping the System](#3-starting--stopping-the-system)
4. [User Roles & Access](#4-user-roles--access)
5. [Public Portal Workflow](#5-public-portal-workflow)
6. [National Staff Workflow](#6-national-staff-workflow)
7. [Provincial Staff Workflow](#7-provincial-staff-workflow)
8. [Module Workflows](#8-module-workflows)
9. [Data Import & Export](#9-data-import--export)
10. [Reporting, Dashboard & Power BI](#10-reporting-dashboard--power-bi)
11. [Django Administration](#11-django-administration)
12. [Database & Seed Data](#12-database--seed-data)
13. [Backup, Restore & Version Control](#13-backup-restore--version-control)
14. [API Reference (Summary)](#14-api-reference-summary)
15. [Troubleshooting](#15-troubleshooting)
16. [Contact & Support](#16-contact--support)

---

## 1. System Overview

### 1.1 Purpose

The Waste Management Database Portal centralises national and provincial waste data for the Solomon Islands. It supports:

- Public information and complaint submission
- Provincial data entry (activities, facilities, programs)
- National monitoring, reporting, and J-JRISM 3 alignment
- ECD staff administration, audit, and document management
- Power BI trend analysis and provincial performance ranking

### 1.2 Architecture

| Layer | Technology | Port |
|-------|------------|------|
| **Frontend (Portal UI)** | React + Vite | **5000** |
| **Backend (REST API)** | Django + Django REST Framework | **5001** |
| **Django Admin** | Django built-in | **5001/admin/** |
| **Database (local dev)** | SQLite (`backend/db.sqlite3`) | — |
| **Database (Docker/prod)** | MySQL 8 | **3306** |
| **Reverse proxy (Docker)** | Nginx | **80** |

### 1.3 URLs (Local Development)

| Service | URL |
|---------|-----|
| Staff / Public Portal | http://localhost:5000 |
| API root | http://localhost:5001/ |
| API (proxied via portal) | http://localhost:5000/api/ |
| Django Admin | http://localhost:5001/admin/ |

### 1.4 Provinces (10)

| Province | Code | Staff login |
|----------|------|-------------|
| Malaita | MAL | `staff.mal` |
| Guadalcanal | GUA | `staff.gua` |
| Western | WES | `staff.wes` |
| Choiseul | CHO | `staff.cho` |
| Isabel | ISA | `staff.isa` |
| Makira-Ulawa | MKU | `staff.mku` |
| Temotu | TEM | `staff.tem` |
| Rennell & Bellona | RNB | `staff.rnb` |
| Central | CEN | `staff.cen` |
| Honiara City Council | HCC | `staff.hcc` |

---

## 2. Installation & First-Time Setup

### 2.1 Prerequisites

- **Windows 10/11** (PowerShell)
- **Python 3.11+**
- **Node.js 18+** and npm
- **Git** (optional, for version control)
- **MySQL 8** (only if `USE_SQLITE=false`)
- **Docker Desktop** (optional, for container deployment)

### 2.2 Automated Setup

```powershell
cd c:\wastemanagementdatabasedev
.\scripts\setup.ps1
```

This will:

1. Create Python virtual environment (`venv/`)
2. Install backend dependencies (`backend/requirements.txt`)
3. Copy `.env.example` → `.env` (if missing)
4. Install frontend dependencies (`frontend/node_modules/`)

### 2.3 Configure Environment (`.env`)

Key settings:

```env
USE_SQLITE=true          # true = local SQLite, false = MySQL
FRONTEND_PORT=5000
DJANGO_PORT=5001
VITE_API_BACKEND=http://127.0.0.1:5001
```

For **local development without MySQL**, keep `USE_SQLITE=true`.

### 2.4 Initialise Database

```powershell
cd backend
..\venv\Scripts\python manage.py migrate
..\venv\Scripts\python manage.py seed_data
..\venv\Scripts\python manage.py seed_staff
```

| Command | Purpose |
|---------|---------|
| `migrate` | Create/update database tables |
| `seed_data` | Provinces, wards, categories, sample activities, projects, GIS |
| `seed_staff` | Roles, permissions, national admin, provincial staff accounts |

---

## 3. Starting & Stopping the System

### 3.1 Quick Start (Recommended)

```powershell
cd c:\wastemanagementdatabasedev
.\scripts\start-dev.ps1
```

Opens two windows:

- **Django API** on port **5001**
- **Vite frontend** on port **5000**

Runs migrate + seed automatically.

### 3.2 Manual Start

**Terminal 1 — Backend:**

```powershell
cd c:\wastemanagementdatabasedev\backend
..\venv\Scripts\python manage.py runserver 0.0.0.0:5001
```

**Terminal 2 — Frontend:**

```powershell
cd c:\wastemanagementdatabasedev\frontend
npm run dev
```

### 3.3 Docker Deployment

```powershell
cd c:\wastemanagementdatabasedev
docker-compose up --build
```

Uses MySQL, runs migrations and seeds on startup. Portal via Nginx: http://localhost

### 3.4 Stopping

- Close the Django and Vite terminal windows, or press `Ctrl+C` in each.
- Docker: `docker-compose down`

---

## 4. User Roles & Access

### 4.1 Demo Accounts

| Username | Password | Role | Scope |
|----------|----------|------|-------|
| `ecd.admin` | `admin123` | National Administrator | All provinces, full permissions |
| `staff.<code>` | `staff123` | Provincial Waste Officer | Assigned province only |
| *(none)* | — | Public user | Read-only + public complaint form |

Example: Western Province → `staff.wes` / `staff123`

### 4.2 Role Definitions

| Role | Description |
|------|-------------|
| **National Administrator** | Full access: dashboard, all provinces, GIS, projects, complaints, import/export approval, administration |
| **Provincial Waste Officer** | Provincial portal, activities, facilities, resources, import/export submit (own province) |
| **Provincial Data Entry** | Similar to provincial officer with focused data-entry permissions |
| **National Viewer** | Read-only access to all national data |
| **Public** | No login; public pages and complaint submission |

### 4.3 How Login Works

1. Click **Staff Login** in the portal header.
2. Enter username and password.
3. API returns a **token** stored in the browser.
4. All staff API requests send: `Authorization: Token <token>`
5. **Logout** clears the token.

### 4.4 Django Admin (Separate Login)

- URL: http://localhost:5001/admin/
- Use `ecd.admin` / `admin123` (superuser)
- For direct database record management outside the portal UI

---

## 5. Public Portal Workflow

### 5.1 Navigation (No Login)

| Menu item | Path | Purpose |
|-----------|------|---------|
| Home | `/` | Portal landing page |
| About ECD Waste Management | `/about` | About ECD and the database |
| **Complaints & Enforcement** | `/complaints` | **Submit a public complaint** |
| Public Information | `/public-information` | Public waste information |
| Request Resources / Data | `/request-resources` | Resource requests |
| Contact ECD | `/contact` | Contact details |
| Staff Login | *(modal)* | Staff authentication |

### 5.2 Submit a Public Complaint (No Login Required)

1. Go to **Complaints & Enforcement** → http://localhost:5000/complaints
2. Fill in the **Submit a Public Complaint** form:
   - Province *
   - Ward (optional)
   - Complaint type *
   - **Date of incident / report** *
   - Your name (optional — anonymous allowed)
   - Complaint details *
3. Click **Submit Complaint**
4. Record is saved with status **Received**
5. ECD staff review and manage the complaint after login

**Note:** Public users do **not** see complaint records, illegal dumping, or enforcement tables — staff only.

---

## 6. National Staff Workflow

### 6.1 Login

1. Open http://localhost:5000
2. Click **Staff Login**
3. Log in as `ecd.admin` / `admin123`

### 6.2 National Navigation

| Module | Path | Workflow |
|--------|------|----------|
| Dashboard | `/dashboard` | National statistics, provincial ranking, trends |
| Provinces | `/provinces` | View all provinces and programs |
| Waste Management | `/waste-management` | Hub for categories, activities, facilities |
| GIS Mapping | `/gis` | GIS locations and collection routes |
| Projects & Programs | `/projects` | J-JRISMS and provincial projects |
| Complaints & Enforcement | `/complaints` | View/manage all complaint records |
| Reports | `/reports` | National and provincial reports |
| Resources | `/resources` | Documents by type and province |
| Data Import/Export | `/data-import-export` | CSV import/export with approval |
| Administration | `/administration` | Staff, roles, settings, audit |

### 6.3 Typical National Admin Daily Workflow

```
Login → Dashboard (check provincial ranking)
     → Review pending import/export approvals
     → Complaints & Enforcement (update statuses)
     → Projects (approve status changes — admin only)
     → Provincial Portal (?province=<id>) to review province data
     → Logout
```

### 6.4 View Any Provincial Portal

National staff can open any province:

```
http://localhost:5000/provincial-portal?province=<province_id>
```

Or from **Provinces** → select a province card.

---

## 7. Provincial Staff Workflow

### 7.1 Login

Example: Western Province officer

- Username: `staff.wes`
- Password: `staff123`

After login, the sidebar shows **Western Portal**, **Western Hub**, etc.

### 7.2 Provincial Navigation

| Module | Path | Purpose |
|--------|------|---------|
| Provincial Portal | `/provincial-portal` | Read-only view of province programs, activities, facilities, projects |
| Provincial Hub | `/provincial-hub` | Quick links to data entry modules |
| Waste Categories | `/categories` | View national category framework |
| Waste Activities | `/activities` | **Enter** collection, disposal, recycling, etc. |
| Waste Facilities | `/facilities` | **Enter** landfills, dumpsites, etc. |
| Resources & Documents | `/resources` | Upload ordinances, policies, guidelines |
| Data Import/Export | `/data-import-export` | Submit province-scoped CSV imports |
| Logout | — | End session |

### 7.3 Province Auto-Assignment

When provincial staff save records:

- **Province field is hidden** — assigned automatically from staff profile
- Backend enforces province scope — cannot view or edit other provinces' data
- Import CSV files must use the staff province code (e.g. `WES` for Western)

### 7.4 Typical Provincial Officer Daily Workflow

```
Login → Waste Activities → Collection tab
     → Enter collection date, category, tons, location
     → Save (province = Western automatically)
     → Waste Facilities → add/update facility with Record Date
     → Resources → upload provincial guideline PDF
     → Data Import/Export → submit monthly CSV (province_code = WES)
     → Logout
```

---

## 8. Module Workflows

### 8.1 Waste Management Activities

**Path:** `/activities` (staff)  
**Tabs:** Collection · Disposal · Recycling · Composting · Waste Characterization · Composition Analysis · Awareness & Education · Monitoring · Enforcement

#### Workflow — Enter a Collection Record

1. Staff Login
2. Go to **Waste Activities** → **Collection** tab
3. National staff: select **Province**
4. Provincial staff: province is auto-assigned
5. Fill in:
   - Waste category *
   - Collection date * (required for reporting)
   - Quantity (tons) *
   - Location, notes
6. Click **Save Collection Record**
7. Record appears in the table below

**Required date fields per activity type:**

| Tab | Date field |
|-----|------------|
| Collection | `collection_date` |
| Disposal | `disposal_date` |
| Recycling | `activity_date` |
| Composting | `activity_date` |
| Characterization | `study_date` |
| Composition | `analysis_date` |
| Awareness | `event_date` |
| Monitoring | `monitoring_date` |
| Enforcement | `activity_date` |

---

### 8.2 Waste Facilities

**Path:** `/facilities` (staff)

**Facility types:** Landfills · Dumpsites · Transfer Stations · Recycling Centers · Compost Facilities · Collection Points

#### Workflow — Register a Facility

1. Select facility type tab
2. Enter name, ward, operator, status
3. Enter **Record Date** * (required — used for Power BI trends)
4. Save — province auto-assigned for provincial staff

---

### 8.3 Projects & Programs (J-JRISMS)

**Path:** `/projects` (national staff)

**Project types:** J-JRISMS (J-PRISM 3) · Provincial · Donor · Community · Awareness Campaigns

#### Workflow — Create a Project

1. Select project type tab
2. Fill name, description, implementing agency, donor
3. Enter **Start Date** * (required)
4. Save — new projects default to status **Planned**

#### Workflow — Change Project Status (Admin Only)

Only users with `administration.manage` permission can change status:

1. Open project card
2. Use status control (Planned → Active → Completed)
3. Add optional staff comments on status changes

Provincial portal shows project status cards with comments (read-only for provincial staff).

---

### 8.4 Complaints & Enforcement

#### Public complaint submission
See [Section 5.2](#52-submit-a-public-complaint-no-login-required)

#### Staff management (login required)

**Path:** `/complaints`

Staff see tables for:

- Public Complaints
- Illegal Dumping
- Enforcement Actions
- Inspections
- Compliance Monitoring
- Notices & Penalties

Manage records via Django Admin or future staff forms. Update complaint status: Received → Investigating → Resolved / Closed.

---

### 8.5 Resources & Documents

**Path:** `/resources` (staff with `resources.manage` or `administration.manage`)

**Document types:** Ordinances · Policies · Strategies · Guidelines · Research Reports · Training Materials

#### Workflow — Upload a Document

1. Select document type tab
2. Enter title, author, published date, description
3. Select province (national) or auto-assigned (provincial)
4. Optionally upload a file (PDF, DOCX, XLSX, etc.) or external URL
5. Set public access (Yes/No)
6. Save

---

### 8.6 GIS Mapping

**Path:** `/gis` (national staff only)

Record GIS locations (waste sites, illegal dumping, recycling facilities) and collection routes with province, ward, coordinates, and dates.

---

### 8.7 Administration

**Path:** `/administration` (staff with `administration.view`)

View staff profiles, portal roles, permissions, system settings, audit logs, and backup records.

---

## 9. Data Import & Export

**Path:** `/data-import-export` (staff with import/export permissions)

### 9.1 ECD Standard Templates

| Template | Scope | Key columns |
|----------|-------|-------------|
| Waste Collections | Provincial | `province_code`, `category_code`, `collection_date`, `quantity_tons` |
| Waste Facilities | Provincial | `province_code`, `name`, `facility_type`, `record_date`, ... |
| Public Complaints | Provincial | `province_code`, `complaint_type`, `description`, `reported_date` |
| GIS Locations | Provincial | `province_code`, `location_name`, `latitude`, `longitude` |
| Provinces | National only | `name`, `code` |
| Waste Categories | National only | `name`, `code` |

### 9.2 Import Workflow

```
Staff → Download ECD CSV Template
     → Fill data (provincial staff: province_code = own code only)
     → Upload file → Submit for Approval
     → National admin reviews validation report
     → Approve & Process (or Reject)
     → Records written to database
```

### 9.3 Provincial Validation Rule

If logged in as `staff.wes` (Western):

- Every CSV row must have `province_code = WES`
- Rows with `MAL`, `GUA`, etc. are **rejected**
- Validation runs on **all rows** before approval

### 9.4 Export Workflow

```
Staff → Select module → Request Export
     → National admin approves
     → CSV file generated (scoped to province for provincial staff)
     → Download from records table
```

---

## 10. Reporting, Dashboard & Power BI

### 10.1 Dashboard

**Path:** `/dashboard` (national staff)

Shows:

- **National statistics** — provinces, collection/disposal/recycling tons, facilities, projects, complaints
- **Provincial Performance Trend** — monthly comparison and ranking
- **All-Time Provincial Summary**

#### Month / Year selector

Compare provinces for any month. Data updates automatically when staff save records with correct dates.

### 10.2 Provincial Ranking Score

| Component | Weight | Data source |
|-----------|--------|-------------|
| Collection volume | **40%** | `WasteCollection.collection_date` |
| Recycling volume | **30%** | `RecyclingActivity.activity_date` |
| Complaint resolution | **20%** | % resolved/closed complaints in month |
| Project delivery | **10%** | % completed projects for province |

**Example ranking:**

| Rank | Province | Score |
|------|----------|-------|
| 1 | Western | 88.5 |
| 2 | Malaita | 76.2 |
| 3 | Guadalcanal | 71.0 |

### 10.3 Power BI Connection

**Get Data → Web → Advanced** in Power BI Desktop:

```
http://localhost:5001/api/reports/powerbi/provincial-performance/?year=2026&month=6
```

Returns JSON with:

- `provincial_summary` — one row per province (rank, scores, metrics)
- `monthly_trends` — historical rows for charts
- `ranking_weights` — 40/30/20/10 weights

**Refresh** in Power BI after portal data is updated to load latest trends.

### 10.4 Reporting Date Field (All Records)

Every waste, complaint, project, and facility record exposes `reporting_date` in the API for consistent Power BI date filtering:

| Record type | `reporting_date` maps to |
|-------------|--------------------------|
| Collection | `collection_date` |
| Disposal | `disposal_date` |
| Recycling / Composting / Enforcement | `activity_date` |
| Public complaint | `reported_date` |
| Project | `start_date` |
| Facility | `commissioned_date` (Record Date) |

---

## 11. Django Administration

### 11.1 Access

- URL: http://localhost:5001/admin/
- Login: `ecd.admin` / `admin123`

### 11.2 When to Use Django Admin

| Use Django Admin for… | Use Portal for… |
|------------------------|-----------------|
| Direct model editing | Day-to-day data entry |
| User/superuser management | Provincial workflows |
| Bulk record inspection | Public complaint form |
| Emergency data fixes | Dashboard and reports |

### 11.3 API Landing Page

- URL: http://localhost:5001/
- Shows API service info and sample province record

---

## 12. Database & Seed Data

### 12.1 Database Options

| Mode | Setting | Location |
|------|---------|----------|
| SQLite (dev) | `USE_SQLITE=true` | `backend/db.sqlite3` |
| MySQL (Docker) | `USE_SQLITE=false` | MySQL container `wastemanagementdatabase` |

### 12.2 Re-Seed Sample Data

```powershell
cd backend
..\venv\Scripts\python manage.py seed_data
..\venv\Scripts\python manage.py seed_staff
```

`seed_data` is idempotent (uses `get_or_create`).  
`seed_staff` resets role permissions and ensures demo logins exist.

### 12.3 Create Additional Superuser

```powershell
cd backend
..\venv\Scripts\python manage.py createsuperuser
```

---

## 13. Backup, Restore & Version Control

### 13.1 Git Repository

Project is saved in git (branch `master`). Check status:

```powershell
& "C:\Program Files\Git\bin\git.exe" -C c:\wastemanagementdatabasedev status
```

**Not committed (by design):** `.env`, `db.sqlite3`, `venv/`, `node_modules/`

### 13.2 Zip Backup

Full source backup (excluding venv/node_modules):

```
c:\wastemanagementdatabasedev\backups\wastemanagementdatabasedev-full-save-YYYY-MM-DD.zip
```

### 13.3 Database Backup

**SQLite:**

```powershell
copy backend\db.sqlite3 backups\db-backup-YYYY-MM-DD.sqlite3
```

**MySQL:** Use `mysqldump` or Docker volume backup.

### 13.4 Restore from Zip

1. Extract archive to a folder
2. Run `.\scripts\setup.ps1`
3. Copy your `.env` and `db.sqlite3` into place
4. Run `.\scripts\start-dev.ps1`

---

## 14. API Reference (Summary)

Base URL: `http://localhost:5001/api/`

| Endpoint | Method | Access |
|----------|--------|--------|
| `/auth/login/` | POST | Public |
| `/auth/logout/` | POST | Staff token |
| `/auth/me/` | GET | Public (returns guest or staff profile) |
| `/reports/dashboard/` | GET | Public read |
| `/reports/provincial-performance/` | GET | Public read |
| `/reports/provincial-performance/trends/` | GET | Public read |
| `/reports/powerbi/provincial-performance/` | GET | Public read (Power BI) |
| `/complaints/public-submit/` | POST | Public |
| `/waste-activities/collections/` | GET/POST | Public read / staff write |
| `/resources/documents/` | GET/POST | Public read / staff write |
| `/administration/import-export/upload/` | POST | Staff + permission |
| `/administration/import-export/{id}/approve/` | POST | Staff + approve permission |

**Authentication header for staff:**

```
Authorization: Token <your-token-from-login>
```

---

## 15. Troubleshooting

### Portal shows "Staff Only Access"

- You are on a staff-only page without logging in.
- Click **Staff Login** or use a public page (Home, Complaints form, Contact).

### CSRF Failed / API save error

- Log in via **Staff Login** on port 5000 (not only Django Admin).
- Log out and log in again to refresh token.
- Restart Django after settings changes.

### Province field required (provincial staff)

- Ensure you are logged in as provincial staff (`staff.<code>`).
- Province is auto-assigned; refresh page and re-login if `provinceId` is missing.

### Import rejected — province_code mismatch

- Provincial CSV must use **your** province code on every row (e.g. `WES` for Western).

### Dashboard ranking shows zeros

- Add waste activity records with dates in the selected month.
- Collection and recycling drive 70% of the ranking score.

### Port already in use

```powershell
# Check what is using port 5000 or 5001
Get-NetTCPConnection -LocalPort 5000 -State Listen
```

Run `.\scripts\start-dev.ps1` — it attempts to free stale Vite processes on 5000.

### Database errors after code update

```powershell
cd backend
..\venv\Scripts\python manage.py migrate
```

---

## 16. Contact & Support

**ECD Database Coordinator**

| | |
|--|--|
| **Name** | Mr. Wendy Beti |
| **Role** | Database Coordinator |
| **Phone** | 788888 |
| **Organisation** | Environment and Conservation Division (ECD) |
| **Ministry** | Ministry of Environment, Climate Change, Disaster Management and Meteorology |

Portal contact page: http://localhost:5000/contact

---

## Quick Reference Card

```
SETUP:     .\scripts\setup.ps1
START:     .\scripts\start-dev.ps1
PORTAL:    http://localhost:5000
API:       http://localhost:5001/api/
ADMIN:     http://localhost:5001/admin/  (ecd.admin / admin123)
NATIONAL:  ecd.admin / admin123
PROVINCIAL: staff.<code> / staff123  (e.g. staff.wes)
PUBLIC:    /complaints — submit complaint (no login)
POWER BI:  /api/reports/powerbi/provincial-performance/
```

---

*Manual version: June 2026 — wastemanagementdatabasedev*
