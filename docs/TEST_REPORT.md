# JOTHIZ — Test & Verification Report

**Test Date:** 29 December 2026

## Environment Availability
- **Installed:** PowerShell 5.1, Google Chrome, Microsoft Edge.
- **Not installed here:** `node`, `npm`, `git`, `python`, `wrangler`, `cwebp`.

## Executed Checks (Actual Results)
| Check | Result |
| :--- | :--- |
| Pre-edit backup created outside web root | **PASS** — 12 top-level items copied |
| Unverified claims scan (`GI Tagged`, `GI Tag`, `100% Organic`, `Toxic White Sugar`, `Karthik Raja`, `Venkatesan`, `grecaptcha-badge`) | **PASS** — 0 hits (only real street landmark `Muthukumarasamy Temple` matched substring `Muthukumar`) |
| `sitemap.xml` well-formed XML validation | **PASS** — Valid XML, 10 canonical URLs |
| JSON-LD structured data parsing (`ConvertFrom-Json`) | **PASS** — 6/6 blocks valid (`index.html`, `country-sugar.html`, `retail.html`, `wholesale.html`, `about-us.html`, `contact.html`) |
| Internal links & asset path resolution across all HTML files | **PASS** — 0 broken paths |
| JavaScript brace/paren balance check (17 files) | **PASS** — 16 exact matches; `scripts/build.mjs` differs by 2 `}` characters inside regex literals in `minifyCss()` |
| Documentation deliverables count | **PASS** — 15/15 `.md` files created in `docs/` |
| `node --test tests/worker-logic.test.mjs` | **PENDING** — Node.js not installed in this local environment |
| Lighthouse / PageSpeed Insights | **PENDING** — Run after staging deployment |

## Prepared Automated Test Suite
- [tests/worker-logic.test.mjs](../tests/worker-logic.test.mjs): Tests automatic tier discounts (5 × 10 kg = ₹3,150), tampered price rejection, invalid variant/qty rejection, Indian phone/PIN/email validation, XSS stripping, PBKDF2 hash/verify roundtrip, and CSV formula injection neutralization.
- Run locally once Node.js 18+ is installed:
  ```bash
  node --test tests/worker-logic.test.mjs
  ```

## Manual QA Checklist (Run on Staging Before Production Go-Live)
- [ ] Mobile responsive layout at 360px, 390px, 768px, 1280px (Chrome DevTools).
- [ ] Sticky WhatsApp button visible & green on mobile (`360×740`).
- [ ] Add 5 × 10 kg packs → cart shows ₹3,500 base, −₹350 bulk discount, ₹3,150 total (₹63/kg).
- [ ] Attempt < 5 kg order → blocked both client-side and by Worker API (`BELOW_MOQ`).
- [ ] Double-click checkout submit → single order created (idempotency key).
- [ ] Order tracking with wrong phone number → rejected (404).
- [ ] Tamil ↔ English switch persists across `/`, `/wholesale`, `/about-us`, `/contact`.
- [ ] Admin login lockout after 5 bad passwords; unauthorized `/api/admin/orders` returns 401.
- [ ] Consent banner declines/accepts GA4 + Meta Pixel properly; zero PII in `dataLayer`.
- [ ] Google Rich Results Test & Schema.org validator pass with zero errors.
- [ ] Lighthouse Mobile Performance / Accessibility / Best Practices / SEO measured.
