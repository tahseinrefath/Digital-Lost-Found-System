# Design: FastAPI Backend + Next.js Frontend Architecture

## Context
The system is transitioning from a monolithic Flask + Jinja2 app to a decoupled architecture:
- **Backend**: FastAPI (`http://127.0.0.1:8000`) backed by MySQL (`lost_found_db`) and local disk image uploads (`static/uploads/item_images/`).
- **Frontend**: Next.js App Router (`http://localhost:3000`) with TypeScript and Tailwind CSS.

## Goals / Non-Goals
- **Goals**:
  - Clean separation of concerns: FastAPI handles REST JSON, auth, MySQL persistence, file uploads, and matching; Next.js handles UI rendering, routing, and client-side validation.
  - Preserve existing MySQL tables (`users`, `lost_items`, `found_items`), `services/matching.py`, and `translations/*.json`.
  - Resolve all legacy contradictions (category casing, `home()` match hydration, `phone` validation, `flask.g` removal).
- **Non-Goals**:
  - Implementing backend endpoints in Next.js API routes (Next.js acts strictly as the frontend + `/api/*` reverse proxy to FastAPI).
  - Rewriting `services/matching.py` in TypeScript.

## Key Architectural Decisions

### 1. FastAPI Entrypoint & Database Dependency
- **Decision**: Replace `flask.g` in `database/db.py` with `get_db_dependency()` yielding `DatabaseConnection` and closing it in `finally:`.
- **Rationale**: Each FastAPI request receives an isolated MySQL connection with automatic cleanup, avoiding Flask app-context coupling.

### 2. Stateless JWT Cookie Authentication
- **Decision**: Issue a signed JWT (`HS256`, `PyJWT`) in an `HttpOnly`, `SameSite=Lax` cookie (`access_token`) on `POST /api/auth/login` and verify it via `Depends(get_current_user)`.
- **Rationale**: Works seamlessly with `fetch(..., { credentials: "include" })` and Next.js `rewrites()` without needing server-side session storage or exposing tokens to JavaScript (`localStorage`).

### 3. Next.js Reverse Proxy (`rewrites()`)
- **Decision**: Proxy `/api/:path*` and `/static/uploads/:path*` from `http://localhost:3000` to `http://127.0.0.1:8000` in `frontend/next.config.ts`.
- **Rationale**: Keeps browser requests same-origin (`localhost:3000`), ensuring `HttpOnly` cookies are always sent reliably and avoiding CORS preflight overhead.

### 4. Resolved Contradictions
- **Backend Role**: FastAPI (`main.py`, port `8000`) is the sole backend; Next.js (`frontend/`, port `3000`) is strictly the frontend (with `rewrites()` proxy).
- **Match Levels**: Standardized across `api/matches.py` and Next.js UI to `high` (`>= 75%`), `medium` (`>= 50%`), `low` (`< 50%`).
- **Categories**: Standardized to Title Case (`Mobile Phone`, `Wallet`, `Bag`, `ID Card`, `Keys`, `Documents`, `Electronics`, `Jewellery`, `Clothing`, `Other`).
- **Password Policy**: Backend enforces `min_length=8`; frontend displays policy hint and validates `>= 8` characters + confirmation match.
