# JOTHIZ — GitHub Migration Guide

## Current Branching State
- `main`: **Untouched** (original baseline commit `bd6df8f`).
- `backup-before-upgrade`: Preserved.
- `jothiz-website-upgrade`: `8d78ceb` (previous vanilla upgrade).
- **`feature/react-migration`**: Active local branch containing the complete Next.js + React + hardened Worker migration.

> **Do NOT push to GitHub or merge into `main` without explicit business-owner approval.**

## Pre-Push Review Checklist
```powershell
git status
git branch --show-current   # must be feature/react-migration
git diff --stat 8d78ceb
```
Confirm **none** of the following are staged or committed:
- `.env`, `.env.local`, `worker/.dev.vars`
- `node_modules/`, `.next/`, `out/`, `.wrangler/`
- `backups/`, `*.zip`, `extracted_images/`
- Passwords, API tokens, or real production `database_id` secrets

## Suggested Push & Pull Request Flow (After Owner Approval)
```powershell
git push -u origin feature/react-migration
```
Open a Pull Request on GitHub (`feature/react-migration` → `main`) with:
- Summary of architecture migration (Next.js static export + hardened Worker API + additive D1 migration `0003_enhancements.sql`).
- Verification results from `docs/TEST_REPORT.md` and `docs/PERFORMANCE_REPORT.md`.
- Note on Cloudflare Pages build configuration (`npm run build`, output directory `out`).
- Link to `docs/ROLLBACK_GUIDE.md`.

## Handling `origin/main` Divergence
Before merging, note `origin/main` is ahead of local `main` by 2 CNAME commits (`c9ce9c6`, `f0d6aaa`). Reconcile cleanly via PR or rebase after verifying GitHub Pages vs. Cloudflare Pages DNS cutover.
