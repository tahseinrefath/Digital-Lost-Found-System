# Tasks — CI/CD & Cloudflare Deployment

## One-time setup (manual, in dashboards)

- [ ] **Cloudflare**
  - [ ] Log in to dash.cloudflare.com
  - [ ] Workers & Pages → Create application → Pages → Connect to Git
  - [ ] Select your repository; set:
    - Framework preset: **Next.js**
    - Build command: `npm run build`
    - Build output directory: `.next`
    - Root directory: `frontend`
  - [ ] Add environment variable: `NEXT_PUBLIC_API_BASE_URL = https://your-backend.railway.app`
  - [ ] Generate a **Cloudflare API token** with *Cloudflare Pages: Edit* permission
  - [ ] Note your **Account ID** (right sidebar on dash.cloudflare.com)

- [ ] **Railway**
  - [ ] railway.app → New Project → Deploy from GitHub repo
  - [ ] Add a **MySQL** plugin (or use PlanetScale / external MySQL)
  - [ ] Set environment variables (see design.md)
  - [ ] Run database schema: `railway run mysql -h$MYSQL_HOST -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DATABASE < database/schema.sql`
  - [ ] (Optional) Copy the **Deploy Hook URL** from Railway → Settings → Deploy

- [ ] **GitHub**
  - [ ] Repository → Settings → Secrets and variables → Actions → New secret:
    - `CLOUDFLARE_API_TOKEN`
    - `CLOUDFLARE_ACCOUNT_ID`
    - `CLOUDFLARE_PAGES_PROJECT_NAME`
    - `NEXT_PUBLIC_API_BASE_URL`
    - `RAILWAY_DEPLOY_HOOK_URL` (optional — Railway auto-deploys on git push)

## Code changes (already applied)

- [x] `frontend/next.config.ts` — env-var-driven API base URL
- [x] `main.py` — `ALLOWED_ORIGINS` read from env
- [x] `.github/workflows/deploy.yml` — CI/CD pipeline
- [x] `frontend/wrangler.toml` — Cloudflare Pages build config
- [x] `wrangler.toml` — Cloudflare Workers stub
- [x] `railway.toml` + `Procfile` — Railway deploy config
- [x] `.env.example` — backend env template
- [x] `frontend/.env.example` — frontend env template
- [x] `.gitignore` — ensure `.env` files are ignored

## Post-deploy verification

- [ ] `GET https://your-project.pages.dev/` → renders home page
- [ ] `GET https://your-backend.railway.app/api/health` → `{"status":"ok"}`
- [ ] Register a user via the UI → JWT cookie set
- [ ] Report a lost item with image upload → item appears in dashboard
- [ ] Report a found item → smart-match appears on /matches
