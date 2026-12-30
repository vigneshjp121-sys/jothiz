# JOTHIZ — Local Development Setup (Windows PowerShell)

## Prerequisites
- **Node.js 20+ LTS** (installed here: `v26.15.1` at `C:\Program Files\nodejs`).
- **Git** (`2.56.1.windows.2` installed).
- **PowerShell note:** If `npm` fails with `running scripts is disabled on this system`, use **`npm.cmd`** and **`npx.cmd`** (or open a terminal where execution policy allows local scripts).

If Node.js is not on `PATH` in your current PowerShell session:
```powershell
$env:Path = "C:\Program Files\nodejs;$env:Path"
```

## 1. Environment Files (Sanitized Templates — Never Commit Real Secrets)
```powershell
Copy-Item .env.example .env.local
Copy-Item worker\.dev.vars.example worker\.dev.vars
```
Default local values:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8787`
- Local D1 Database: `.wrangler/state/` (never connects to production)

## 2. Install Dependencies
```powershell
npm.cmd install
cd worker
npm.cmd install
cd ..
```

## 3. Apply Local D1 Migrations & Seed Data
```powershell
cd worker
npx.cmd wrangler d1 migrations apply jothiz-db --local
cd ..
```

## 4. Create Local Admin Account (Owner Role)
```powershell
node scripts/hash-password.mjs "owner@jothiz.local" "JOTHIZ Owner" "REPLACE_WITH_STRONG_PASSWORD" owner
```
Copy the printed `INSERT INTO users ...` SQL and execute it **locally**:
```powershell
cd worker
npx.cmd wrangler d1 execute jothiz-db --local --command="INSERT INTO users ..."
cd ..
```

## 5. Start Local Servers (Two PowerShell Windows)

**Terminal 1 — Cloudflare Worker Backend (`http://localhost:8787`):**
```powershell
cd worker
npx.cmd wrangler dev --local --port 8787
```

**Terminal 2 — Next.js Frontend (`http://localhost:3000`):**
```powershell
npm.cmd run dev
```

Visit:
- Storefront: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3000/admin`
- API Health: `http://localhost:8787/api/health`

## 6. Build, Optimize & Test Commands
```powershell
npm.cmd run optimize:images   # Generate WebP & AVIF in public/images/
npm.cmd run typecheck         # TypeScript strict check
npm.cmd run lint              # ESLint
npm.cmd run test:worker       # Worker pricing, validation, crypto, CSV tests
npm.cmd run test:unit         # Vitest frontend pricing & Zod schema tests
npm.cmd run build             # Next.js static export -> out/
npm.cmd run test:e2e          # Playwright E2E smoke tests
```

## Troubleshooting
- **`npm.ps1 cannot be loaded`:** Use `npm.cmd` / `npx.cmd` instead of `npm` / `npx`.
- **Admin login returns CORS error:** Confirm `worker/.dev.vars` has `ENVIRONMENT=development` and `ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000`.
- **Empty catalog or 500 from Worker:** Re-run `npx.cmd wrangler d1 migrations apply jothiz-db --local` inside `worker/`.
- **Image optimizer errors on Windows:** Confirm `npm.cmd install` installed `sharp` without native build errors.
