# JOTHIZ — Implementation Roadmap

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 1** | Full source audit, risk separation, architecture selection (Option A: Cloudflare Pages + Worker + D1) | Complete |
| **Phase 2** | Backup, XSS fix, pricing logic fix, sticky WhatsApp fix, language persistence, analytics/reCAPTCHA fixes, compliance cleanup, HTTP security headers | Complete (code) |
| **Phase 3** | Brand UI/UX redesign (`#254B32`, `#B68B45`, `#FAF6EB`, `#593B28`), `Poppins` + `Noto Sans Tamil`, 13-section homepage, accessible components | Complete |
| **Phase 4** | D1 SQL schema & seed data, Cloudflare Worker REST API (auth, RBAC, server pricing, idempotency, tracking, enquiries, blog, CSV export), Admin Dashboard | Complete (awaiting Cloudflare deploy) |
| **Phase 5** | Dedicated landing pages (`/country-sugar`, `/retail`, `/wholesale`, `/about-us`, `/delivery-policy`, `/privacy-policy`, `/terms`, `/contact`, `/blog/`, `404.html`), schema.org JSON-LD, sitemap, robots.txt, `_redirects` | Complete |
| **Phase 6** | Performance markup (`width`/`height`, lazy loading, hero preload, deferred scripts), CSS minifying build script, unused marketing image exclusion | Complete (WebP conversion & Lighthouse require Node/cwebp) |
| **Phase 7** | Privacy-aware GA4/GTM + Meta Pixel readiness, Consent Mode v2, UTM capture, WhatsApp templates | Complete (awaiting owner IDs) |
| **Phase 8** | Local static verification, headless browser checks, automated Worker logic tests (`tests/worker-logic.test.mjs`), deployment & rollback guides | Complete (Node test execution pending local Node install) |
| **Phase 9** | 30-day Tamil & English Facebook/Instagram calendar, ₹2,000/mo paid ad plan, WhatsApp automation templates | Complete (`MARKETING_STRATEGY.md`) |
