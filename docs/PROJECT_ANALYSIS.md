# JOTHIZ — Project Analysis

**Date:** 30 December 2026  
**Website:** https://jothiz.com  
**Repository:** `E:\jothi_web_process\jothiz-github` (branch `feature/react-migration`, branched from `jothiz-website-upgrade` `8d78ceb`)  
**Backup Location:** `C:\Users\jpvk\.gemini\antigravity\brain\a083a53c-a7f8-4426-8185-7b06218ce255\scratch\jothiz-github-backup-2026-12-30`

## 1. Original State
- Static vanilla HTML/CSS/JS frontend (`index.html`, `country-sugar.html`, `retail.html`, `wholesale.html`, `about-us.html`, `contact.html`, `delivery-policy.html`, `privacy-policy.html`, `terms.html`, `404.html`, `blog/`, `admin/`).
- Cloudflare Worker REST API (`worker/src/index.js`, 21 routes) + Cloudflare D1 SQLite (`migrations/0001_initial_schema.sql`, `migrations/0002_seed_data.sql`).
- Design tokens: Forest Green `#254B32`, Harvest Gold `#B68B45`, Natural Cream `#FAF6EB`, Cane Brown `#593B28`; fonts `Poppins` + `Noto Sans Tamil`.
- `main` had an unfinished local merge of `jothiz-website-upgrade` (`8d78ceb`). After backing up the entire repo (including `.git`), the pending merge was aborted cleanly and `feature/react-migration` was created from `8d78ceb` without modifying `main`.
- Node.js was not installed on Windows; Node.js LTS (`v26.15.1` / `npm 11.21.3`) was installed cleanly via `winget`.

## 2. Key Issues Identified & Remediated
| ID | Severity | Issue | Resolution |
| :--- | :--- | :--- | :--- |
| S-01 | High | `SESSION_COOKIE_DOMAIN` ignored in `worker/src/lib/auth.js`; `admin.js` used `window.open()` for CSV export | Wired `SESSION_COOKIE_DOMAIN` (`.jothiz.com` in prod → `SameSite=Lax; HttpOnly; Secure`) and switched CSV exports to authenticated `fetch()` Blob downloads |
| S-02 | High | Non-atomic `SELECT`→`INSERT/UPDATE` rate limiter in `worker/src/lib/db.js`, failing open on auth | Upgraded to atomic `INSERT ... ON CONFLICT DO UPDATE ... RETURNING count`; login fails closed |
| S-03 | High | Race-condition oversell & duplicate `idempotency_key` 500 error in `handleCreateOrder` | Atomic conditional stock reservation (`WHERE stock_kg >= ?`), rollback on failure, graceful `UNIQUE` conflict return |
| S-04 | Medium | Cancelled orders did not restock inventory or adjust customer totals | Transactional restock + `order_cancelled` ledger guard + customer KPI adjustment in `handleAdminUpdateOrder` |
| S-05 | Medium | Delivery zone weight bounds (`min_weight_kg`/`max_weight_kg`) not enforced | Enforced in `worker/src/lib/pricing.js` and mirrored in checkout UI (`isZoneEligible`) |
| S-06 | Medium | Uncaught `readJsonBody()` in 3 admin routes returned `500` on invalid JSON | Wrapped with centralized `mapBodyError()` returning `400`/`413`/`415` |
| S-07 | Medium | Missing CSRF `Origin` check on mutations & reCAPTCHA on orders | Added `isValidMutationOrigin()` in `worker/src/lib/response.js` + optional reCAPTCHA check in `handleCreateOrder` |
| S-08 | Medium | Handwritten inline `<script>` tags in `blog/*.html` | Replaced with React components and `SafeMarkdown` (zero `dangerouslySetInnerHTML` for article content) |
| SEO-01 | Medium | `blog/article.html?slug=...` query-param URLs & missing blog URLs in sitemap | Static `/blog/[slug]` SSG pages + `Article` JSON-LD + `sitemap.ts` |
| SEO-02 | Medium | Misleading `"shippingRate": { "value": "0" }` in homepage JSON-LD | Removed inaccurate zero shipping rate |
| PERF-01 | Low | Active product photos were JPEG only (no WebP/AVIF) | Added `scripts/optimize-images.mjs` (Sharp) to generate WebP & AVIF |
| DUPE-01 | Low | Stray `admin/54` & `images/tesy` files; unused `images/marketing/` | Excluded `images/marketing/` and `tesy` from `public/` |

## 3. Existing vs. New Business Logic
- **Preserved:** All pricing slabs (`₹75 → ₹70 → ₹65 → ₹63 → ₹62/kg`), 5 kg MOQ, verified contact numbers (`+91 89033 26883`, `+91 88386 62641`), email (`jothizproducts@gmail.com`), address, product photography, bilingual TA/EN content, policy pages, and unverified-claim restrictions (no fake GI, organic, medical, or review claims).
- **Added (Backward-Compatible):** Dedicated `/products/[slug]` pages, `/faq`, `/track-order`, static `/blog/[slug]` pages, Recharts dashboard trends, full admin product/customer/delivery/blog CRUD, inventory ledger viewer, and authenticated CSV exports.
