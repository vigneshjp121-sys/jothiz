# JOTHIZ — Rollback Guide

## 1. Local Code Rollback
- Full pre-migration backup snapshot (including `.git`):
  `C:\Users\jpvk\.gemini\antigravity\brain\a083a53c-a7f8-4426-8185-7b06218ce255\scratch\jothiz-github-backup-2026-12-30`
- Switch back to previous vanilla codebase anytime without losing commits:
  ```powershell
  git checkout jothiz-website-upgrade
  ```
- Live `jothiz.com` remains untouched during all local development.

## 2. Cloudflare Pages Rollback (After Go-Live)
1. Open **Cloudflare Dashboard → Workers & Pages → jothiz-web → Deployments**.
2. Locate the previous healthy deployment.
3. Click **⋯ → Rollback to this deployment** (takes effect globally in seconds).

## 3. Cloudflare Worker Rollback
```powershell
cd worker
npx.cmd wrangler deployments list
npx.cmd wrangler rollback <DEPLOYMENT_VERSION_ID>
```

## 4. Cloudflare D1 Database Restore
Before applying any remote migration, always export a backup:
```powershell
cd worker
npm.cmd run db:backup:prod
```
All migrations in `0003_enhancements.sql` are strictly **additive** (indexes + `INSERT OR IGNORE` settings), so reverting Worker or frontend code does not break the schema.
