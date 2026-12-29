# JOTHIZ — Performance Report

**Measurement Status:** No Lighthouse or PageSpeed Insights score has been recorded yet (Node.js/Lighthouse CLI is not installed in this environment). Run Lighthouse mobile audits after deploying to staging and record actual results below.

## Actual Before-vs-After Static Asset Sizes (Verified on Disk)
| File | Before | After | Change |
| :--- | :---: | :---: | :--- |
| `index.html` | 116.4 KB | 57.5 KB | **−50.6%** (inline CSS & clutter removed) |
| `styles.css` | 53.2 KB (2,489 lines) | 26.5 KB | **−50.2%** (duplicate rules removed) |
| `app.js` | 79.1 KB (1,379 lines) | 51.5 KB | **−34.9%** (modularized, XSS-safe, real tier math) |
| `images/marketing/` | 1.72 MB in repo | Excluded from `dist/` | `scripts/build.mjs` omits raw social assets |

## Optimizations Implemented
- Hero product image preloaded (`<link rel="preload" as="image" fetchpriority="high">`) instead of CSS `background-attachment: fixed`.
- Below-the-fold images use `loading="lazy"`, `decoding="async"`, and explicit `width`/`height` attributes to prevent CLS.
- Scripts (`config.js`, `analytics.js`, `app.js`, `secure-form.js`) load with `defer`.
- reCAPTCHA v3 lazy-loads only when a user focuses a form (removed render-blocking `<head>` script).
- Google Fonts use `preconnect` + `display=swap` (`Poppins` + `Noto Sans Tamil`).
- Cloudflare Pages `_headers` adds long-term immutable caching for `/images/*` and CDN caching for CSS/JS.
- `scripts/build.mjs` minifies CSS for `dist/`.

## Next Steps After Node.js / Staging Setup
1. Convert product JPEGs in `images/` to WebP/AVIF (target < 60–80 KB per product image).
2. Run PageSpeed Insights (Mobile & Desktop) on staging URL for LCP (target ≤ 2.5s), INP (≤ 200ms), CLS (≤ 0.1).
3. Update this table with actual measured scores.
