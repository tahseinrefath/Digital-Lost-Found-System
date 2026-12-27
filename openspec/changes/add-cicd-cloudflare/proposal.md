---
title: "CI/CD & Cloudflare Deployment"
change_id: add-cicd-cloudflare
status: proposed
date: 2026-11-27
---

# Proposal — CI/CD Pipeline + Cloudflare Deployment

## Problem

The project has a fully functional FastAPI backend and Next.js frontend but no
automated build, test, or deployment pipeline.  Every change is applied
manually.  There is no production environment.

## Solution

Adopt a split-hosting strategy that plays to each platform's strengths:

| Component | Platform | Rationale |
|---|---|---|
| **Next.js frontend** | Cloudflare Pages | First-class Next.js support; global CDN; free tier |
| **FastAPI backend** | Railway | Full Python 3.12 + MySQL-compatible; persistent process; affordable |
| **Static images** | Served from Railway `/static` mount | No S3/R2 needed for MVP; migrate later |
| **CI/CD** | GitHub Actions | Lint → build → deploy on every `main` push |

> **Why not Cloudflare Workers for FastAPI?**  
> Cloudflare's Python Workers runtime (beta) does not support
> `mysql-connector-python` or persistent file-system writes.  Railway is the
> correct choice for a MySQL-backed FastAPI service until CF Workers Python
> matures.

## Scope

- `.github/workflows/deploy.yml` — unified CI/CD pipeline
- `frontend/next.config.ts` — env-var-driven API base URL
- `main.py` — env-var-driven CORS origins
- `frontend/wrangler.toml` — Cloudflare Pages build config
- `wrangler.toml` — Cloudflare Workers stub (for future migration)
- `railway.toml` + `Procfile` — Railway deployment config
- `.env.example` + `frontend/.env.example` — documented env vars
- `openspec/changes/add-cicd-cloudflare/design.md` — detailed design
- `openspec/changes/add-cicd-cloudflare/tasks.md` — task checklist
