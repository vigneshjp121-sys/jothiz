# JOTHIZ — Target Architecture

## High-Level Topology
1. **Frontend (Cloudflare Pages — Static Edge):** Next.js 15 App Router static export (`out/`). Global CDN, Brotli compression, immutable caching for `/_next/static/*` and `/images/*`, real HTTP security headers (`public/_headers`), 301 clean URL redirects (`public/_redirects`).
2. **Backend API (Cloudflare Worker `jothiz-api`):** Stateless REST API (`worker/src/index.js`) handling public catalog, authoritative cart quoting, idempotent order creation, verified order tracking (`order_ref + phone`), enquiries, newsletter, blog CMS, and RBAC-protected admin APIs.
3. **Database (Cloudflare D1 — SQLite):** 19 relational tables defined in `migrations/0001_initial_schema.sql`, seeded by `0002_seed_data.sql`, enhanced with reporting/lookup indexes by `0003_enhancements.sql`.
4. **WhatsApp Business Hand-off:** Order confirmation generates a pre-formatted WhatsApp summary (`+91 88386 62641`) for digital weighing video and LR/postal receipt coordination.

## Environment Separation
| Environment | Frontend | Backend API | Database |
| :--- | :--- | :--- | :--- |
| **Local Dev** | `http://localhost:3000` (`next dev`) | `http://localhost:8787` (`wrangler dev --local`) | Local D1 SQLite (`.wrangler/state/`) |
| **Staging** | `staging.jothiz-web.pages.dev` | `jothiz-api-staging` Worker | Separate `jothiz-db-staging` D1 |
| **Production** | `https://jothiz.com` | `https://api.jothiz.com` | Production `jothiz-db` D1 |

## Key Design Decisions
- **Static Export (`output: "export"`):** Zero server runtime cost on Cloudflare Pages free tier; every public page, product page, and seeded blog article renders to crawlable static HTML.
- **Dynamic Blog Fallback:** New articles created in `/admin/blog` render immediately via `/blog/article?slug=<slug>` (client fetch from Worker API) and become static `/blog/<slug>` pages on rebuild.
- **Self-Hosted Fonts:** `next/font/google` bundles `Poppins` and `Noto Sans Tamil` at build time for zero external font requests and stronger privacy/CSP.
- **Safe Markdown:** `src/components/seo/SafeMarkdown.tsx` renders blog articles into React JSX elements without `dangerouslySetInnerHTML`.
