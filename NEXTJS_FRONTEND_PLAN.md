# Next.js Frontend + FastAPI Backend Plan — Digital Lost & Found System

This plan connects a **Next.js (App Router + TypeScript + Tailwind CSS)** frontend (`frontend/`, port `3000`) to the rearranged **Python FastAPI + MySQL** backend (`main.py`, `api/*`, port `8000`).

---

## 1. Architecture Overview

```text
Digital Lost & Found System/
├── main.py                      # FastAPI entrypoint (uvicorn main:app --reload --port 8000)
├── config.py                    # MySQL, upload, language & matching config
├── requirements.txt             # FastAPI, Uvicorn, Pydantic, PyJWT, mysql-connector-python
├── database/
│   ├── db.py                    # DatabaseConnection + FastAPI get_db_dependency()
│   └── schema.sql               # MySQL DDL (users, lost_items, found_items)
├── api/
│   ├── deps.py                  # JWT HttpOnly cookie auth + JSON serializers
│   ├── schemas.py               # Pydantic v2 request/response schemas
│   ├── auth.py                  # /api/auth/*
│   ├── items.py                 # /api/lost/*, /api/found/*
│   ├── matches.py               # /api/home, /api/dashboard, /api/matches
│   └── i18n.py                  # /api/i18n, /api/i18n/language
├── services/matching.py         # Weighted smart matching engine
├── utils/helpers.py             # Image & text helpers
├── translations/*.json          # 13 languages (incl. ar RTL)
├── static/uploads/item_images/  # Uploaded item photos served at /static/...
└── frontend/                    # Next.js App Router frontend (port 3000)
    ├── next.config.ts           # Proxies /api/* & /static/uploads/* -> http://127.0.0.1:8000
    ├── public/images/logo-cropped.png
    └── src/
        ├── types/index.ts
        ├── lib/
        │   ├── api.ts
        │   └── constants.ts
        ├── context/
        │   ├── AuthContext.tsx
        │   └── I18nContext.tsx
        ├── components/
        │   ├── Navbar.tsx
        │   ├── Footer.tsx
        │   ├── ItemCard.tsx
        │   ├── ItemForm.tsx
        │   └── MatchCard.tsx
        └── app/
            ├── layout.tsx
            ├── page.tsx                 # /
            ├── login/page.tsx           # /login
            ├── register/page.tsx        # /register
            ├── dashboard/page.tsx       # /dashboard
            ├── lost/report/page.tsx     # /lost/report
            ├── lost/edit/[id]/page.tsx  # /lost/edit/[id]
            ├── found/report/page.tsx    # /found/report
            ├── found/edit/[id]/page.tsx # /found/edit/[id]
            └── matches/page.tsx         # /matches
```

---

## 2. FastAPI Endpoints Reference

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | No | Health check |
| `GET` | `/api/i18n?lang=en` | No | Load translation keys, `direction` (`ltr`/`rtl`), and `languages` |
| `POST` | `/api/i18n/language` | No | Set `preferred_language` cookie and return translations |
| `GET` | `/api/auth/me` | `access_token` cookie | Current logged-in user (`401` if unauthenticated) |
| `POST` | `/api/auth/register` | No | Register user (`name`, `email`, `password`, `confirm_password`) |
| `POST` | `/api/auth/login` | No | Verify password, issue `HttpOnly` JWT `access_token` cookie |
| `POST` | `/api/auth/logout` | Cookie | Clear `access_token` cookie |
| `GET` | `/api/home` | No | Latest 6 lost items, latest 6 found items, top 6 smart matches |
| `GET` | `/api/dashboard` | Yes | Current user profile + user's lost & found items |
| `GET` | `/api/lost` | Optional | List active lost items (`?mine=true&category=&q=`) |
| `POST` | `/api/lost` | Yes | Create lost item (`multipart/form-data` with optional `image`) |
| `GET` | `/api/lost/{id}` | No | Get single lost item |
| `PUT` | `/api/lost/{id}` | Yes (Owner) | Update lost item (`multipart/form-data`) |
| `DELETE` | `/api/lost/{id}` | Yes (Owner) | Delete lost item & image |
| `GET` | `/api/found` | Optional | List active found items (`?mine=true&category=&q=`) |
| `POST` | `/api/found` | Yes | Create found item (`multipart/form-data` with optional `image`) |
| `GET` | `/api/found/{id}` | No | Get single found item |
| `PUT` | `/api/found/{id}` | Yes (Owner) | Update found item (`multipart/form-data`) |
| `DELETE` | `/api/found/{id}` | Yes (Owner) | Delete found item & image |
| `GET` | `/api/matches` | Yes | Compute top 10 smart matches (`find_all_matches`) |

---

## 3. Step-by-Step Build & Run Plan

### Phase 1: Start & Verify FastAPI Backend
1. Run [`database/schema.sql`](database/schema.sql) in MySQL.
2. Start FastAPI on port `8000`:
   ```bash
   uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```
3. Open `http://127.0.0.1:8000/docs` to inspect the interactive OpenAPI Swagger UI.

### Phase 2: Scaffold Next.js Frontend
1. Run from the repository root:
   ```bash
   npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir
   ```
2. Copy `static/images/logo-cropped.png` to `frontend/public/images/logo-cropped.png`.
3. Configure `frontend/next.config.ts` with `rewrites()` proxying `/api/:path*` and `/static/uploads/:path*` to `http://127.0.0.1:8000`.

### Phase 3: Implement Shared Client, Providers & Components
1. `src/types/index.ts` & `src/lib/constants.ts`: canonical categories (`Mobile Phone`, `Wallet`, `Bag`, `ID Card`, `Keys`, `Documents`, `Electronics`, `Jewellery`, `Clothing`, `Other`), `MAX_IMAGE_BYTES = 5 * 1024 * 1024`, allowed MIME types.
2. `src/lib/api.ts`: `apiFetch()` with `credentials: "include"`.
3. `src/context/I18nContext.tsx` & `src/context/AuthContext.tsx`: 13-language support + `dir="rtl"` for `ar` + cookie-backed auth state.
4. `Navbar.tsx`, `Footer.tsx`, `ItemCard.tsx`, `ItemForm.tsx`, `MatchCard.tsx`.

### Phase 4: Build App Router Pages & Verify
1. Implement `/`, `/login`, `/register`, `/dashboard`, `/lost/report`, `/lost/edit/[id]`, `/found/report`, `/found/edit/[id]`, and `/matches`.
2. Run `npm run lint && npm run build` in `frontend/`.
3. Start both servers (`uvicorn main:app --reload --port 8000` and `npm run dev` on `3000`) and verify end-to-end flows.
