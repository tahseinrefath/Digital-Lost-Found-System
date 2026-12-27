# Project Context: Digital Lost & Found System

## Purpose
A full-stack web application that enables users to report lost items, report found items, manage their reports in a personal dashboard, and discover possible matches using weighted text, category, location, and date similarity scoring.

## Tech Stack
- **Backend**: Python 3.12, **FastAPI**, Uvicorn, Pydantic v2, PyJWT (`HttpOnly` cookie auth), Werkzeug (password hashing), `mysql-connector-python`
- **Database**: MySQL (`lost_found_db` via `database/schema.sql`)
- **Frontend**: Next.js (App Router, TypeScript, Tailwind CSS) in `frontend/` consuming FastAPI REST endpoints (`/api/*`)
- **Legacy Reference**: Former Flask SSR app (`app.py`, `routes/*.py`, `templates/*.html`) kept for reference during migration
- **Media Storage**: Local disk under `static/uploads/item_images/` served at `/static/uploads/item_images/` (max 5 MB; `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`)
- **Internationalization**: 13 languages (`en`, `ta`, `hi`, `te`, `ml`, `kn`, `fr`, `de`, `es`, `ar`, `ja`, `zh`, `ko`) in `translations/*.json`, with RTL direction for `ar`.

## Domain Model (MySQL)
- `users`: `id`, `name`, `email` (unique), `password` (Werkzeug hash), `created_at`
- `lost_items`: `id`, `user_id` (FK -> `users.id`), `item_name`, `category`, `location`, `lost_date`, `description`, `image`, `phone`, `status` (`lost` | `matched` | `claimed`), `created_at`
- `found_items`: `id`, `user_id` (FK -> `users.id`), `item_name`, `category`, `location`, `found_date`, `description`, `image`, `phone`, `status` (`found` | `matched` | `claimed`), `created_at`

## Canonical Categories
`Mobile Phone`, `Wallet`, `Bag`, `ID Card`, `Keys`, `Documents`, `Electronics`, `Jewellery`, `Clothing`, `Other`

## Smart Matching Rules
- Weighted scoring (`services/matching.py`):
  - `item_name`: 40% (Jaccard word overlap)
  - `category`: 20% (exact normalized match)
  - `location`: 20% (Jaccard word overlap)
  - `description`: 10% (Jaccard word overlap)
  - `date`: 10% (0 days = 100, 1 day = 75, 2 days = 50, 3 days = 25, >3 days = 0)
- `MATCH_THRESHOLD = 40`, `MAX_MATCHES = 10`
- Canonical match levels in API/UI: `high` (>= 75%), `medium` (>= 50%), `low` (< 50%)

## Project Conventions
- Backend runs on `http://127.0.0.1:8000` (`uvicorn main:app --reload --port 8000`).
- Frontend runs on `http://localhost:3000` and proxies `/api/*` and `/static/uploads/*` to `http://127.0.0.1:8000`.
- All phone inputs require a 10-digit numeric string (`[0-9]{10}`).
- Passwords require at least 8 characters on backend validation.
- Ownership checks (`WHERE id = ? AND user_id = ?`) are enforced on edit and delete operations.
- Uploaded images use UUID filenames and old images are deleted when replaced or when an item is deleted.
