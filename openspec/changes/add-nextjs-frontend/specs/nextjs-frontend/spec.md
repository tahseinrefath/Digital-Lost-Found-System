# Next.js Frontend Specification

## ADDED Requirements

### Requirement: Next.js App Router Structure and FastAPI Proxy
The frontend SHALL be built with Next.js (App Router, TypeScript, Tailwind CSS) inside `frontend/`, proxying `/api/:path*` and `/static/uploads/:path*` to FastAPI (`http://127.0.0.1:8000`) via `next.config.ts` `rewrites()` and sending `credentials: "include"` on all API calls.

#### Scenario: Same-origin cookie forwarding to FastAPI
- **WHEN** the browser navigates to `http://localhost:3000/dashboard` and calls `fetch("/api/dashboard", { credentials: "include" })`
- **THEN** Next.js forwards the request and `access_token` cookie to `http://127.0.0.1:8000/api/dashboard` without cross-origin cookie rejection.

### Requirement: Multi-Language and RTL Support
The frontend SHALL support all 13 configured languages (`en`, `ta`, `hi`, `te`, `ml`, `kn`, `fr`, `de`, `es`, `ar`, `ja`, `zh`, `ko`) via an `I18nProvider` that loads translations from `GET /api/i18n` and updates `document.documentElement.lang` and `document.documentElement.dir`.

#### Scenario: Switching language to Arabic
- **WHEN** the user selects `ar` in the navbar language selector
- **THEN** the frontend calls `POST /api/i18n/language`, loads `ar.json` translations, and sets `dir="rtl"` on `<html>`.

### Requirement: Item Reporting, Editing, and Validation Parity
The frontend SHALL provide `/lost/report`, `/lost/edit/[id]`, `/found/report`, and `/found/edit/[id]` routes sharing a reusable `ItemForm` component with canonical categories (`Mobile Phone`, `Wallet`, `Bag`, `ID Card`, `Keys`, `Documents`, `Electronics`, `Jewellery`, `Clothing`, `Other`), 10-digit numeric phone validation, 5 MB / MIME image validation, and live image preview.

#### Scenario: Editing an existing lost item
- **WHEN** an authenticated owner opens `/lost/edit/12`
- **THEN** the form pre-fills all item fields from `GET /api/lost/12` and submits `multipart/form-data` via `PUT /api/lost/12`.

### Requirement: Dashboard and Smart Matches Views
The frontend SHALL provide `/dashboard` (listing user's lost and found items with Edit and Delete actions) and `/matches` (displaying side-by-side Lost vs Found comparison cards with similarity percentage badge and level styling).

#### Scenario: Deleting a user-owned item from Dashboard
- **WHEN** the user clicks Delete on one of their items and confirms
- **THEN** the frontend calls `DELETE /api/lost/{id}` (or `/api/found/{id}`) and removes the item from state.
