# Implementation Tasks: FastAPI Backend + Next.js Frontend

## 1. FastAPI Backend Migration & Schema
- [x] 1.1 Populate `database/schema.sql` with `users`, `lost_items`, and `found_items` DDL.
- [x] 1.2 Update `requirements.txt` for FastAPI, Uvicorn, Pydantic, python-multipart, PyJWT, MySQL connector, and Werkzeug.
- [x] 1.3 Refactor `database/db.py` to remove `flask.g` and provide `get_db_dependency()`.
- [x] 1.4 Implement `api/deps.py` (JWT cookie auth + item serialization) and `api/schemas.py` (Pydantic models).
- [x] 1.5 Implement FastAPI routers: `api/auth.py`, `api/items.py`, `api/matches.py`, `api/i18n.py`, and `main.py`.
- [ ] 1.6 Start FastAPI (`uvicorn main:app --reload --port 8000`) with MySQL running and verify `/docs` and all `/api/*` endpoints.

## 2. Next.js Frontend Setup
- [ ] 2.1 Initialize `frontend/` with `npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir`.
- [ ] 2.2 Configure `frontend/next.config.ts` with `rewrites()` proxying `/api/:path*` and `/static/uploads/:path*` to `http://127.0.0.1:8000`.
- [ ] 2.3 Copy `static/images/logo-cropped.png` to `frontend/public/images/logo-cropped.png`.
- [ ] 2.4 Create `frontend/src/types/index.ts`, `frontend/src/lib/constants.ts`, and `frontend/src/lib/api.ts`.

## 3. Providers, Layout & Components
- [ ] 3.1 Build `I18nProvider` (`frontend/src/context/I18nContext.tsx`) supporting 13 languages and `dir="rtl"` for `ar`.
- [ ] 3.2 Build `AuthProvider` (`frontend/src/context/AuthContext.tsx`) using `/api/auth/me`, `/api/auth/login`, `/api/auth/register`, and `/api/auth/logout`.
- [ ] 3.3 Build `Navbar`, `Footer`, `ItemCard`, `ItemForm`, and `MatchCard` components.

## 4. App Router Pages & Verification
- [ ] 4.1 Implement `/`, `/login`, `/register`, `/dashboard`, `/lost/report`, `/lost/edit/[id]`, `/found/report`, `/found/edit/[id]`, and `/matches`.
- [ ] 4.2 Run `npm run lint` and `npm run build` in `frontend/`.
- [ ] 4.3 Run end-to-end verification across FastAPI (`8000`) and Next.js (`3000`).
