# JOTHIZ — Performance Report

**Date:** 30 December 2026  
**Build Tool:** Next.js 15.5.31 (`output: "export"`) + Sharp 0.34.5

## 1. Measured Build Bundle Sizes (Actual Output)
- **Shared First Load JS:** `103 kB`
- **Homepage (`/`):** `5.46 kB` route JS (`174 kB` total first load JS)
- **Inner Storefront Pages (`/about-us`, `/faq`, `/delivery-policy`, `/privacy-policy`, `/terms`):** `784–791 B` route JS (`~166 kB` total)
- **Product Detail Pages (`/products/[slug]`):** `2.4 kB` route JS (`168 kB` total)
- **Blog Article Pages (`/blog/[slug]`):** `201 B` route JS (`165 kB` total)
- **Admin Dashboard (`/admin` with Recharts):** `115 kB` route JS (`235 kB` total — isolated from public storefront!)
- **Admin Sub-pages:** `1.4–5.2 kB` route JS each

## 2. Measured Image Optimization (`scripts/optimize-images.mjs`)
| Image | Original JPEG | WebP (q80) | AVIF (q60) |
| :--- | ---: | ---: | ---: |
| `hero-bg-pro.jpg` | 66.2 KB | 33.0 KB | 25.6 KB |
| `jothiz-100kg-sack.jpg` | 156.0 KB | 118.1 KB | 102.6 KB |
| `jothiz-30kg-promo.jpg` | 261.4 KB | 197.8 KB | 177.1 KB |
| `jothiz-30kg-sack.jpg` | 220.4 KB | 177.1 KB | 152.1 KB |
| `jothiz-50kg-sack.jpg` | 178.3 KB | 143.0 KB | 121.2 KB |
| `jothiz-pouches-1.jpg` | 130.9 KB | 103.8 KB | 91.1 KB |
| `jothiz-pouches-2.jpg` | 138.4 KB | 111.5 KB | 96.9 KB |
| `jothiz-pouches-3.jpg` | 142.4 KB | 115.3 KB | 100.8 KB |
| `jothiz-pouches-4.jpg` | 139.3 KB | 109.7 KB | 97.0 KB |
| `philosophy-bg.jpg` | 168.4 KB | 101.4 KB | 86.2 KB |
| `vadalur-vallalar.jpg` | 65.3 KB | 32.9 KB | 25.6 KB |

- **Total WebP savings:** `423.5 KB` across 11 images.
- **Unused assets excluded:** `images/marketing/` (~1.76 MB) excluded from `public/` and `out/`.
- **Webfonts:** `Poppins` and `Noto Sans Tamil` self-hosted via `next/font/google` (`display: swap`).
- **Lazy loading:** Below-the-fold product and gallery images use `loading="lazy" decoding="async"`; hero image uses `fetchPriority="high"`.
- **Caching:** `/_next/static/*` and `/images/*` served with `Cache-Control: public, max-age=31536000, immutable`.

## 3. Lighthouse Scores
- **Status:** **PENDING (not yet executed)** — Measure actual mobile & desktop Lighthouse scores against the staging deployment (or local static server serving `out/`) and record real results here. Do not estimate or fabricate scores.
- **Targets:** Performance 90+, Accessibility 95+, Best Practices 95+, SEO 100.
