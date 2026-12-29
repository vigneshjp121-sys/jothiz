# JOTHIZ — Backup & Rollback Guide

## Verified Local Pre-Change Backup
- Path: `C:\Users\jpvk\.gemini\antigravity\brain\c8751244-9fde-4578-a033-f2c2479de329\scratch\jothiz-backup-2026-12-29`
- Contains the exact original 12 root items from before Phase 2 edits.

## Initializing Git Version Control (Recommended Once Git Is Installed)
```bash
git init
git checkout -b develop
git add .
git commit -m "chore: initial JOTHIZ Pages + Worker + D1 enhancement"
```

## Frontend Rollback (Cloudflare Pages)
1. Cloudflare Dashboard → Workers & Pages → `jothiz-web` → Deployments.
2. Select the last known-good deployment → **Rollback to this deployment**.
3. If rolling back to the original static site, restore files from the backup folder above and redeploy.

## Worker API Rollback
```bash
cd worker
npx wrangler deployments list
npx wrangler rollback
```

## D1 Database Backup & Recovery
```bash
cd worker
npm run db:backup:prod
# Or restore from Cloudflare D1 Time Travel (free 7-day point-in-time recovery on free tier / 30-day on paid):
npx wrangler d1 time-travel restore jothiz-db --timestamp="2026-12-29T12:00:00Z"
```
Never run destructive `DROP TABLE` statements on production D1 without exporting a fresh SQL dump first.
