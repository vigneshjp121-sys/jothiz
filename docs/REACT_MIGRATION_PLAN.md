# JOTHIZ — React Migration Plan

## Strategy
- **Framework:** Next.js 15 App Router with `output: "export"` (pure static HTML/CSS/JS output to `out/`).
- **Language:** TypeScript strict mode (`strict: true`, `noUncheckedIndexedAccess: true`).
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui-style primitives (`Button`, `Badge`, `Card`, `Input`, `Select`, `Textarea`, `Label`, `Modal`) + Lucide React icons.
- **Forms & Validation:** React Hook Form + Zod (`src/lib/schemas.ts`), matching server-side rules in `worker/src/lib/validate.js`.
- **State & Data:** `StorefrontContext` (cart, TA/EN, modals), `AdminContext` (RBAC session), TanStack Query (admin server state), Recharts (analytics charts).
- **Backend Retention:** Existing Cloudflare Worker + D1 REST API kept intact and hardened (`worker/`). Backward-compatible additive migration `migrations/0003_enhancements.sql`.

## Route Preservation & Redirects
Legacy `.html` URLs permanently redirect (301) via `public/_redirects`:
- `/index.html` → `/`
- `/about.html`, `/about`, `/about-us.html` → `/about-us`
- `/country-sugar.html` → `/country-sugar`
- `/retail.html` → `/retail`
- `/wholesale.html` → `/wholesale`
- `/contact.html` → `/contact`
- `/delivery-policy.html` → `/delivery-policy`
- `/privacy-policy.html` → `/privacy-policy`
- `/terms.html` → `/terms`
- `/blog/index.html` → `/blog`
- `/blog/article.html` → `/blog/article`
- `/admin/index.html` → `/admin`

New clean routes added:
- `/products/[slug]` (6 static product detail pages)
- `/blog/[slug]` (3 static bilingual article pages)
- `/faq`
- `/track-order`
- `/admin/{orders,inventory,pricing,customers,enquiries,delivery,marketing,blog,audit}`

## Legacy Safety
Original HTML/CSS/JS files remain in the repository untouched on `feature/react-migration` until production parity is verified after staging QA. Do not delete legacy files prematurely.
