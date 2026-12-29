# JOTHIZ — Production Deployment Guide (Cloudflare Pages + Worker + D1)

> **Do NOT deploy to production or change live DNS until the business owner explicitly approves.**

## Prerequisites (Free Tier)
- Cloudflare account (Free plan).
- Node.js 18+ installed locally (`node -v`).
- Git repository synced from this project folder.

## Step 1 — Local Verification & Build
```bash
node --test tests/worker-logic.test.mjs
node scripts/build.mjs
```
Verify `dist/` contains ONLY public frontend files (no `worker/`, `migrations/`, `docs/`, `images/marketing/`).

## Step 2 — Create & Migrate Cloudflare D1 Database
```bash
cd worker
npm install
npx wrangler login
npx wrangler d1 create jothiz-db
# Copy returned database_id into worker/wrangler.toml
npx wrangler d1 migrations apply jothiz-db --remote
```

## Step 3 — Create Owner Admin Account (Never Commit Passwords)
```bash
node ../scripts/hash-password.mjs "owner@jothiz.com" "Jaganathan S" "REPLACE_WITH_STRONG_PASSWORD" owner
# Run the printed INSERT SQL:
npx wrangler d1 execute jothiz-db --remote --command="INSERT INTO users ..."
```

## Step 4 — Configure Secrets & Deploy Worker API
```bash
# Optional secrets:
npx wrangler secret put RECAPTCHA_SECRET_KEY
npx wrangler secret put META_PIXEL_ID
npx wrangler secret put META_CAPI_ACCESS_TOKEN

npx wrangler deploy
```
Bind custom domain `api.jothiz.com` in Cloudflare Dashboard → Workers → Triggers → Custom Domains.

## Step 5 — Point Frontend to API & Deploy Staging First
1. Update `apiBaseUrl: "https://api.jothiz.com"` (and `ga4MeasurementId` / `metaPixelId` when ready) in `config.js`.
2. Re-run `node scripts/build.mjs`.
3. Deploy `dist/` to Cloudflare Pages (staging preview URL first):
   ```bash
   npx wrangler pages deploy dist --project-name=jothiz-web --branch=staging
   ```
4. Complete the manual QA checklist in `TEST_REPORT.md` on the staging URL.

## Step 6 — Production Cutover & Post-Deploy Smoke Test
- Verify SSL/TLS mode **Full (Strict)** on Cloudflare.
- Attach `jothiz.com` / `www.jothiz.com` to Pages project (after owner approval).
- Verify: `/`, `/country-sugar`, `/retail`, `/wholesale`, `/about-us`, `/contact`, `/delivery-policy`, `/privacy-policy`, `/terms`, `/blog/`, `/404-check`, `/sitemap.xml`, `/robots.txt`.
- Verify HTTP security headers via browser DevTools Network tab.
- Test one real end-to-end order, verify it appears in `/admin/`, update status, check tracking, then mark test order `cancelled`.

## Monthly Website Maintenance Checklist
- Export D1 backup (`npm run db:backup:prod`) and store offline.
- Check Search Console errors, indexing, and Core Web Vitals.
- Review `/admin/` low-stock alerts, pending enquiries, and ₹2,000 marketing spend vs profit.
- Check dependency audit (`cd worker && npm audit`) and update `wrangler` when patched.
- Publish 1–2 factual Tamil/English blog posts answering real buyer questions.
