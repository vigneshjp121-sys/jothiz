# JOTHIZ — Production Deployment Guide (Cloudflare Pages + Worker + D1)

> **Do NOT deploy, change DNS, or modify production D1 until the business owner explicitly approves.**

## 1. Staging Deployment (Separate Environment)
1. Create staging D1 database:
   ```powershell
   cd worker
   npx.cmd wrangler d1 create jothiz-db-staging
   # Paste returned database_id into worker/wrangler.toml under [[env.staging.d1_databases]]
   npx.cmd wrangler d1 migrations apply jothiz-db-staging --remote --env staging
   ```
2. Set staging secrets (never in Git):
   ```powershell
   npx.cmd wrangler secret put RECAPTCHA_SECRET_KEY --env staging
   npx.cmd wrangler deploy --env staging
   ```
3. Build frontend pointing to staging Worker URL:
   ```powershell
   cd ..
   $env:NEXT_PUBLIC_API_BASE_URL = "https://jothiz-api-staging.<subdomain>.workers.dev"
   npm.cmd run optimize:images
   npm.cmd run build
   npx.cmd wrangler pages deploy out --project-name=jothiz-web --branch=staging
   ```
4. Complete manual QA & Lighthouse audit on staging preview URL.

## 2. Production Deployment (After Final Approval)
1. Export existing production D1 backup (if live DB already exists):
   ```powershell
   cd worker
   npm.cmd run db:backup:prod
   ```
2. Apply migrations (`0001`, `0002`, `0003_enhancements.sql`):
   ```powershell
   npx.cmd wrangler d1 migrations apply jothiz-db --remote
   ```
3. Create owner admin account (never commit password):
   ```powershell
   node ..\scripts\hash-password.mjs "owner@jothiz.com" "Jaganathan S" "REPLACE_WITH_STRONG_PASSWORD" owner
   npx.cmd wrangler d1 execute jothiz-db --remote --command="INSERT INTO users ..."
   ```
4. Deploy Worker API and bind custom domain `api.jothiz.com`:
   ```powershell
   npx.cmd wrangler deploy
   ```
5. Connect GitHub repository to **Cloudflare Pages** (Project: `jothiz-web`):
   - **Framework preset:** Next.js (Static HTML Export)
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Node version:** `20` or `22` (`NODE_VERSION=20`)
   - **Environment variable:** `NEXT_PUBLIC_API_BASE_URL=https://api.jothiz.com`
6. Attach custom domain `jothiz.com` / `www.jothiz.com` (SSL/TLS mode **Full (Strict)**) and verify live routes, security headers, `/admin`, sitemap, and robots.txt.
