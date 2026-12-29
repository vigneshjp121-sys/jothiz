# Changelog — JOTHIZ Website Enhancement

## [2.0.0] — 2026-12-29 (Local Development Build — Not Yet Deployed)
### Added
- Cloudflare D1 schema (`migrations/0001_initial_schema.sql`) and verified seed data (`migrations/0002_seed_data.sql`).
- Cloudflare Worker REST API (`worker/`) with server-side pricing, idempotent order creation, PBKDF2 auth, RBAC, rate limiting, audit logs, CSV export, and blog CMS.
- Responsive Admin Dashboard (`admin/`).
- Centralized public configuration (`config.js`) and consent-aware analytics/Meta Pixel module (`analytics.js`).
- New SEO/AEO pages: `country-sugar.html`, `retail.html`, `about-us.html`, `delivery-policy.html`, `privacy-policy.html`, `terms.html`, `404.html`, `blog/index.html`, `blog/article.html`.
- Cloudflare Pages `_headers`, `_redirects`, `scripts/build.mjs`, `scripts/hash-password.mjs`, and `tests/worker-logic.test.mjs`.
- Complete 15-file documentation suite in `docs/`.

### Changed
- Redesigned UI/UX with approved palette (`#254B32`, `#B68B45`, `#FAF6EB`, `#593B28`) and typography (`Poppins` + `Noto Sans Tamil`).
- Replaced client-only misleading bulk-tier banner with real automatic quantity-based discounts across cart and checkout.
- Replaced hardcoded unverified testimonials and removed unsupported "GI Tagged", "100% Organic", and "Stop Toxic White Sugar" claims.
- Updated `sitemap.xml` and `robots.txt` to clean canonical URLs.

### Fixed
- DOM XSS vulnerability in order tracking (`escapeHtml()`).
- Sticky mobile WhatsApp button CSS class mismatch (`.btn-whatsapp-sticky`).
- Language persistence across pages (`localStorage` + `?lang=`).
- Duplicate order submission protection (idempotency key + submit lock).
- Compliant reCAPTCHA v3 lazy-loading & privacy notice (removed hidden badge CSS).
- Proper GTM/GA4 initialization with Consent Mode v2.
- Safe `try/catch` around `localStorage` JSON parsing.
