# JOTHIZ — Target Architecture

## High-Level Flow
1. **Cloudflare Pages (Static Edge):** Serves `dist/` (HTML, minified CSS, JS, images, `_headers`, `_redirects`, `robots.txt`, `sitemap.xml`). Free tier, global CDN, Brotli, real HTTP security headers.
2. **Cloudflare Worker (`jothiz-api`):** Stateless REST API (`worker/src/index.js`) handling catalog reads, authoritative server-side cart quoting, idempotent order creation, verified order tracking (`order_ref + phone`), enquiries, newsletter, blog CMS, and authenticated admin APIs.
3. **Cloudflare D1 (SQLite):** Persistent relational database (`migrations/0001_initial_schema.sql`) storing products, variants, centralized pricing tiers, delivery zones, customers, orders, status history, inventory ledger, enquiries, marketing expenses, blog posts, verified testimonials, sessions, audit logs, and rate-limit buckets.
4. **WhatsApp Business Hand-off:** After an order receives a verified reference ID, buyers can tap one button to send a pre-formatted summary on WhatsApp (`+91 88386 62641`) for live weighing video & LR dispatch updates.

## Separation of Concerns
- Public web root (`dist/` built by `scripts/build.mjs`) excludes `worker/`, `migrations/`, `docs/`, `tests/`, `scripts/`, and raw `images/marketing/` assets.
- Centralized public configuration lives in `config.js` (no secrets).
- Private secrets (reCAPTCHA secret, Meta CAPI token) live exclusively in Cloudflare Worker secrets (`wrangler secret put`).
- Pricing rules are authoritative in D1 + `worker/src/lib/pricing.js`; frontend calculation is strictly a UX preview.
