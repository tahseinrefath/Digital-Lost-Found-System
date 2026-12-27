# FastAPI Backend API Specification

## ADDED Requirements

### Requirement: FastAPI Application & Dependency-Injected MySQL Access
The backend SHALL run as a FastAPI application (`main.py`) on port `8000`, using `get_db_dependency()` in `database/db.py` to yield and close per-request MySQL connections, serving static uploads at `/static`, and configuring `CORSMiddleware` with `allow_credentials=True` for `http://localhost:3000` and `http://127.0.0.1:3000`.

#### Scenario: Health check and OpenAPI docs available
- **WHEN** a client sends `GET /api/health`
- **THEN** FastAPI returns `200 OK` with `{"status": "ok"}`, and OpenAPI schema is served at `/docs`.

### Requirement: JWT HttpOnly Cookie Authentication
The backend SHALL expose `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, and `/api/auth/me` using `Werkzeug` password hashing and `PyJWT` (`HS256`) stored in an `HttpOnly`, `SameSite=Lax` cookie named `access_token`.

#### Scenario: User logs in via FastAPI
- **WHEN** a client sends `POST /api/auth/login` with valid `email` and `password`
- **THEN** FastAPI sets the `access_token` `HttpOnly` cookie and returns `200 OK` with `{ message, user }`.

#### Scenario: Unauthenticated request to protected route
- **WHEN** a client without a valid `access_token` cookie requests `GET /api/dashboard`, `GET /api/matches`, or mutating item endpoints
- **THEN** FastAPI returns `401 Unauthorized`.

### Requirement: Lost and Found Item Multipart CRUD Endpoints
The backend SHALL expose `/api/lost`, `/api/lost/{item_id}`, `/api/found`, and `/api/found/{item_id}` supporting `GET`, `POST` (`multipart/form-data`), `PUT` (`multipart/form-data`), and `DELETE`, enforcing ownership (`WHERE id = ? AND user_id = ?`) on updates and deletes, validating 10-digit `phone`, `YYYY-MM-DD` date, allowed image extensions, and 5 MB max file size (`413` on overflow).

#### Scenario: Creating a lost item with an image
- **WHEN** an authenticated user submits `POST /api/lost` with valid form fields and an allowed image under 5 MB
- **THEN** FastAPI writes a UUID-named file to `static/uploads/item_images/`, inserts the row, and returns `201 Created` with `{ item }` including `image_url`.

#### Scenario: Replacing or deleting an item removes old image
- **WHEN** an owner replaces the image via `PUT /api/lost/{item_id}` or deletes the item via `DELETE /api/lost/{item_id}`
- **THEN** FastAPI deletes the previous image file from disk.

### Requirement: Home, Smart Matches, and i18n Endpoints
The backend SHALL expose `GET /api/home`, `GET /api/dashboard`, `GET /api/matches`, `GET /api/i18n`, and `POST /api/i18n/language` returning hydrated `lost_item` and `found_item` payloads for smart matches (`high` >= 75, `medium` >= 50, `low` < 50) and translation dictionaries from `translations/*.json` with `direction` (`rtl` for `ar`).

#### Scenario: Switching language to Arabic
- **WHEN** a client sends `POST /api/i18n/language` with `{"language": "ar"}`
- **THEN** FastAPI sets the `preferred_language` cookie and returns `direction: "rtl"` with the `ar.json` translation dictionary.
