# Change: Migrate Backend to FastAPI & Build Next.js Frontend

## Why
1. The legacy Flask application coupled server-rendered Jinja2 templates (`templates/*.html`) with `flask.session` and `flask.g`, making decoupled frontend development and typed API contracts awkward.
2. Migrating the Python backend to **FastAPI** provides automatic OpenAPI documentation (`/docs`), Pydantic v2 request validation, clean dependency injection (`Depends(get_db_dependency)`), and stateless `HttpOnly` JWT cookie authentication.
3. Building the user interface in **Next.js (App Router + TypeScript + Tailwind CSS)** delivers a responsive, componentized frontend while keeping Python + MySQL + `services/matching.py` as the backend engine.

## What Changes
- **FastAPI Backend (`main.py`, `api/*`, `database/db.py`)**:
  - Replace Flask `g` dependency in `database/db.py` with `get_db_dependency()` generator for FastAPI.
  - Implement modular FastAPI routers: `api/auth.py`, `api/items.py`, `api/matches.py`, `api/i18n.py`, mounted in `main.py` on port `8000`.
  - Implement JWT `HttpOnly` cookie auth (`access_token`) via `PyJWT` and `Werkzeug` password hashing.
  - Mount `/static` via `StaticFiles` and enable `CORSMiddleware` for `http://localhost:3000` and `http://127.0.0.1:3000`.
- **Next.js Frontend (`frontend/`)**:
  - Scaffold Next.js App Router app (`src/app/*`) proxying `/api/*` and `/static/uploads/*` to `http://127.0.0.1:8000`.
  - Implement Auth, i18n (13 languages + RTL `ar`), Home, Dashboard, Report/Edit Lost & Found forms, and Smart Matches views.

## Impact
- **Affected specs**: `backend-api`, `nextjs-frontend`
- **New/Updated backend files**: `main.py`, `api/__init__.py`, `api/deps.py`, `api/schemas.py`, `api/auth.py`, `api/items.py`, `api/matches.py`, `api/i18n.py`, `database/db.py`, `database/schema.sql`, `requirements.txt`
- **New frontend directory**: `frontend/`
