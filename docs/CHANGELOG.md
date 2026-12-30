# JOTHIZ — Changelog

## [2.0.0] — 2026-12-30 (`feature/react-migration`)
### Added
- Complete migration to **Next.js 15 App Router (`output: "export"`)**, **React 19**, **TypeScript (strict mode)**, **Tailwind CSS v4**, shadcn/ui-style primitives, Lucide React, React Hook Form + Zod, TanStack Query, and Recharts.
- Static product detail pages (`/products/[slug]`), static bilingual blog pages (`/blog/[slug]`) with dynamic fallback (`/blog/article`), `/faq` with `FAQPage` schema, and `/track-order`.
- Multi-page React Admin Dashboard (`/admin/**`) with live Recharts revenue/profit & order-status charts, searchable/filterable orders, products/inventory & ledger viewer, pricing tiers, customers directory + CSV exports, enquiries workflow, delivery zones manager, marketing expenses logger, Blog CMS (edit/delete), and audit logs.
- Additive D1 migration `migrations/0003_enhancements.sql` (9 new indexes + default settings).
- Build-time image optimizer `scripts/optimize-images.mjs` (Sharp → WebP & AVIF).
- Vitest frontend test suite (`tests/pricing.test.ts`), Playwright E2E smoke tests (`tests/e2e/smoke.spec.ts`), sanitized `.env.example` & `worker/.dev.vars.example`.
- Complete documentation suite (`PROJECT_ANALYSIS.md`, `REACT_MIGRATION_PLAN.md`, `LOCAL_SETUP.md`, `GITHUB_MIGRATION_GUIDE.md`, plus updated architecture/API/DB/security/SEO/deployment/rollback docs).

### Security & Backend Hardening
- Wired `SESSION_COOKIE_DOMAIN` in `worker/src/lib/auth.js` for same-site subdomain `HttpOnly; SameSite=Lax; Secure` cookies.
- Upgraded `checkRateLimit()` to atomic `INSERT ... ON CONFLICT DO UPDATE ... RETURNING count` (fail-closed on login).
- Added CSRF `Origin` check (`isValidMutationOrigin()`) for state-changing requests.
- Added atomic conditional inventory reservation & duplicate-guarded restock on order cancellation.
- Enforced delivery zone `min_weight_kg` / `max_weight_kg` bounds server-side and in checkout UI.
- Added optional reCAPTCHA v3 verification on `/api/orders`.
- Centralized JSON body error mapping (`400`/`413`/`415`) across all admin routes.
- Switched admin CSV exports from `window.open()` to authenticated `fetch()` Blob downloads.
- Replaced handwritten inline `<script>` tags in blog pages with `SafeMarkdown` React JSX renderer.
- Removed misleading `"shippingRate": "0"` from homepage JSON-LD.

## [1.0.0] — 2026-12-29 (`jothiz-website-upgrade`)
- Initial static vanilla HTML/CSS/JS redesign + Cloudflare Worker + D1 schema.
