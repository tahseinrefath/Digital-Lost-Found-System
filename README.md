<div align="center">

<img src="frontend/public/images/logo-cropped.png" alt="Digital Lost & Found System" width="220" />

# ✨ Digital Lost & Found System

**Reuniting people with what matters — powered by Smart Matching, 13 Languages, and a Dark 3D Glassmorphism Experience.**

[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-Deployed-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://digital-lost-found.tahseinrifath.workers.dev)

[🌐 **Live Frontend**](https://digital-lost-found.tahseinrifath.workers.dev) · [📖 **API Docs** (`localhost:8000/docs`)](http://127.0.0.1:8000/docs) · [🚀 **CI/CD Pipeline**](.github/workflows/deploy.yml)

</div>

---

## 📖 The Story Behind the Project

Every day on campuses, transit hubs, and workplaces, valuable items — phones, wallets, ID cards, keys, and cherished belongings — go missing. Traditional lost-and-found desks rely on paper logs or scattered chat messages, leaving owners and finders disconnected.

**Digital Lost & Found System** transforms that frustrating process into an intelligent, real-time recovery platform:

> *Someone loses a black wallet near the library. Someone else finds it an hour later and snaps a photo. Within seconds, the weighted Smart Matching Engine compares item names, categories, locations, dates, and descriptions — surfacing high-confidence matches so the owner can reach out immediately.*

---

## ✨ Key Highlights

| Feature | What It Delivers |
|---|---|
| 🌌 **Dark 3D Glassmorphism UI** | Deep obsidian canvas, 3D perspective floor grid, floating glass prisms, smooth hover depth, and gradient typography (`Dancing Script` + `Playfair Display` + `Outfit`). |
| 🧠 **Weighted Smart Matching** | Automatically compares lost & found reports and scores similarity (`>= 75%` High, `>= 50%` Medium, `< 50%` Low) with side-by-side comparison cards. |
| 🌍 **13-Language Multilingual + RTL** | Instant switching across **English, தமிழ், हिन्दी, తెలుగు, മലയാളം, ಕನ್ನಡ, Français, Deutsch, Español, العربية (RTL), 日本語, 中文, 한국어** — works both online and in static deployments. |
| 🔐 **Secure JWT Cookie Auth** | `HttpOnly` JWT authentication (`PyJWT`) with `Werkzeug` password hashing, ownership-enforced CRUD, and protected user dashboards. |
| 📸 **Photo Evidence Uploads** | Validated multipart image uploads (`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp` up to `5 MB`) with live form previews. |
| ⚡ **CI/CD & Edge Deployment** | Automated GitHub Actions pipeline deploying static Next.js (`out/`) to **Cloudflare Workers** and FastAPI + MySQL to **Railway**. |

---

## 🏗️ System Architecture

```text
Browser (Next.js 16 Static Export + Dark 3D UI)
   ├── Bundled 13-Language i18n (EN / TA / HI / TE / ML / KN / FR / DE / ES / AR-RTL / JA / ZH / KO)
   ├── AuthContext & I18nContext (localStorage + Cookie sync)
   └── Direct REST calls via NEXT_PUBLIC_API_BASE_URL
          │
          ▼
FastAPI Backend (main.py · Port 8000)
   ├── /api/auth/*       → Register, Login, Logout, Me (PyJWT HttpOnly Cookie)
   ├── /api/lost/*       → Lost Item Multipart CRUD + Image Upload
   ├── /api/found/*      → Found Item Multipart CRUD + Image Upload
   ├── /api/home         → Latest 6 Lost, Latest 6 Found & Top 6 Smart Matches
   ├── /api/dashboard    → Authenticated User's Lost & Found Reports
   ├── /api/matches      → Top 10 Smart Matches (services/matching.py)
   └── /api/i18n/*       → 13 Languages + RTL Direction Metadata
          │
          ▼
MySQL Database (lost_found_db) + Media Storage (static/uploads/item_images/)
```

---

## 📂 Project Structure

```text
Digital Lost & Found System/
├── main.py                     # FastAPI entrypoint, CORS, static mount, lifespan DB init
├── config.py                   # MySQL, JWT, upload limits, and 13-language config
├── requirements.txt            # Python dependencies
├── railway.toml & Procfile     # Railway deployment configuration
├── .github/workflows/          # GitHub Actions CI/CD (lint, build, deploy)
├── api/                        # FastAPI routers (auth, items, matches, i18n, deps, schemas)
├── database/                   # MySQL connection pool & schema.sql
├── services/                   # Weighted smart-matching engine (matching.py)
├── translations/               # 13 translation JSON dictionaries (115 keys each)
└── frontend/                   # Next.js 16 App Router + TypeScript + Tailwind CSS v4
    ├── next.config.ts          # Static export config (output: "export")
    ├── wrangler.jsonc          # Cloudflare Workers static assets config (./out)
    ├── postcss.config.mjs      # Tailwind CSS v4 PostCSS plugin
    └── src/
        ├── app/                # Pages: /, /login, /register, /dashboard, /matches, /lost/*, /found/*
        ├── components/         # Background3D, Navbar, Footer, ItemCard, MatchCard, ItemForm
        ├── context/            # AuthContext, I18nContext
        ├── lib/                # api.ts, constants.ts, i18n.ts
        └── translations/       # Bundled i18n JSONs for offline/static resilience
```

---

## 🚀 Quick Start (Local Development)

### 1. Database Setup (MySQL)
Ensure MySQL is running on `localhost:3306` matching [`config.py`](config.py) (`lost_found_db`). Tables are initialized automatically on startup via [`database/schema.sql`](database/schema.sql).

### 2. Start the FastAPI Backend (Terminal 1)
```powershell
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
- API & Swagger UI: **http://127.0.0.1:8000/docs**
- Health check: **http://127.0.0.1:8000/api/health**

### 3. Start the Next.js Frontend (Terminal 2)
Create `frontend/.env.local` (see [`frontend/.env.example`](frontend/.env.example)):
```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```
Then install dependencies and launch the dev server:
```powershell
cd frontend
npm install
node .\node_modules\next\dist\bin\next dev
```
- Open in browser: **http://localhost:3000**

---

## ☁️ CI/CD & Cloud Deployment

Every push to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):
1. **Frontend**: Runs ESLint + `next build` (`output: "export"` into `frontend/out/`) and deploys to **Cloudflare Workers** via `cloudflare/wrangler-action@v3`.
2. **Backend**: Runs Python syntax checks (`py_compile`) and triggers **Railway** redeployment.

### Required GitHub Secrets

| Secret | Purpose |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token with *Workers Scripts: Edit* |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID |
| `NEXT_PUBLIC_API_BASE_URL` | Deployed FastAPI backend URL (e.g. `https://<service>.railway.app`) |
| `RAILWAY_DEPLOY_HOOK_URL` | Railway deploy hook URL (optional if auto-deploy is enabled) |

---

## 📡 API Reference

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/health` | Service health status | Public |
| `POST` | `/api/auth/register` | Create user account | Public |
| `POST` | `/api/auth/login` | Authenticate & set `HttpOnly` JWT cookie | Public |
| `POST` | `/api/auth/logout` | Clear auth cookie | Public |
| `GET` | `/api/auth/me` | Get current authenticated user | Required |
| `GET` | `/api/home` | Latest lost, found, and smart matches | Public |
| `GET` | `/api/dashboard` | User's own lost & found items | Required |
| `POST` / `PUT` / `DELETE` | `/api/lost` · `/api/lost/{id}` | Create, update, delete lost item | Required |
| `POST` / `PUT` / `DELETE` | `/api/found` · `/api/found/{id}` | Create, update, delete found item | Required |
| `GET` | `/api/matches` | Top 10 smart matches for user | Required |
| `GET` / `POST` | `/api/i18n` · `/api/i18n/language` | Fetch/set language & translations | Public |

---

## 🛠️ Troubleshooting

- **Visiting `http://127.0.0.1:8000/` shows `404 Not Found`**: Port `8000` is the API server (`http://127.0.0.1:8000/docs`). Open **http://localhost:3000** for the Next.js UI.
- **Windows `npm run dev` / `npm run build` fails on `&` in folder name**: Run Next.js directly via `node .\node_modules\next\dist\bin\next dev` (or `build`).
- **Image upload rejected**: Ensure the file is `.png`, `.jpg`, `.jpeg`, `.gif`, or `.webp` and under `5 MB`.

---

<div align="center">

Built with ❤️ for faster, smarter item recovery.

</div>
