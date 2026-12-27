# Design — CI/CD & Cloudflare Deployment

## Architecture

```
GitHub (main branch)
  │
  ├── GitHub Actions: frontend job
  │     ├── npm ci
  │     ├── eslint
  │     ├── next build  (env: NEXT_PUBLIC_API_BASE_URL)
  │     └── cloudflare/pages-action → Cloudflare Pages
  │                                     (global CDN, *.pages.dev)
  │
  └── GitHub Actions: backend job
        ├── pip install
        ├── py_compile (all files)
        └── curl RAILWAY_DEPLOY_HOOK_URL → Railway
                                             FastAPI + MySQL
                                             (uvicorn on $PORT)
```

## Environment Variables

### Frontend (Cloudflare Pages dashboard + GitHub Secret)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Production FastAPI URL, e.g. `https://digital-lost-found-api.railway.app` |

### Backend (Railway Variables panel)

| Variable | Description |
|---|---|
| `MYSQL_HOST` | Railway MySQL plugin host |
| `MYSQL_PORT` | `3306` |
| `MYSQL_USER` | DB user |
| `MYSQL_PASSWORD` | DB password (secret) |
| `MYSQL_DATABASE` | `lost_and_found` |
| `SECRET_KEY` | 32-byte random hex for JWT signing |
| `ALLOWED_ORIGINS` | Comma-separated CF Pages URL(s) |
| `PORT` | Injected by Railway automatically |

### GitHub Secrets

| Secret | Used by |
|---|---|
| `CLOUDFLARE_API_TOKEN` | `cloudflare/pages-action` |
| `CLOUDFLARE_ACCOUNT_ID` | `cloudflare/pages-action` |
| `CLOUDFLARE_PAGES_PROJECT_NAME` | `cloudflare/pages-action` |
| `NEXT_PUBLIC_API_BASE_URL` | Frontend build step |
| `RAILWAY_DEPLOY_HOOK_URL` | Backend deploy trigger |

## Cookie / CORS in Production

- `main.py` reads `ALLOWED_ORIGINS` from env — set to `https://<project>.pages.dev`
- In `api/auth.py` `auth_login()`: add `secure=True` and `samesite="None"` to
  `response.set_cookie(...)` when the front end is on a different domain than
  the API (cross-site cookies).
- If you add a custom domain to CF Pages **and** point your API to that domain's
  subdomain (e.g. `api.yourdomain.com`), you can use `samesite="Lax"` again.

## Image Uploads (Production Limitation)

Local disk writes (`static/uploads/item_images/`) work on Railway because it
runs a persistent process.  If you later migrate to Cloudflare Workers, replace
`_save_upload()` in `api/items.py` with Cloudflare R2 (boto3-compatible S3
API) or similar object storage.

## Branch Strategy

| Branch | Action |
|---|---|
| `main` | Full CI + deploy to production |
| `feature/*`, `fix/*` | CI only (lint + build + syntax check) — no deploy |
| Pull Requests to `main` | CI only |
