# JOTHIZ — Security Report (OWASP-Aligned)

## Implemented Controls
1. **Authentication & Sessions (`worker/src/lib/auth.js`):**
   - PBKDF2-SHA256 (100,000 iterations, random 16-byte salt) + timing-safe compare.
   - 256-bit opaque session tokens stored strictly as SHA-256 hashes in D1.
   - `HttpOnly`, `Secure` cookies with `SESSION_COOKIE_DOMAIN=.jothiz.com` support in production (`SameSite=Lax` across `jothiz.com` & `api.jothiz.com`!).
   - Account lockout after 5 failed attempts (15 min cooldown) + atomic fail-closed rate limiter (`10 / 15m`) on `/api/admin/login`.
   - Opportunistic cleanup of expired sessions on login.
2. **Authorization (RBAC):** Server-side hierarchy (`staff < editor < admin < owner`) enforced on every `/api/admin/*` route. Password hashes are never returned.
3. **CSRF & CORS Protection (`worker/src/lib/response.js`):**
   - Explicit allow-list CORS (`ALLOWED_ORIGINS`; localhost allowed strictly when `ENVIRONMENT === "development"`).
   - `isValidMutationOrigin()` rejects state-changing browser requests carrying a disallowed `Origin` header (`403 CSRF_ORIGIN_DENIED`).
4. **XSS Prevention:**
   - React JSX escaping everywhere; blog Markdown rendered via `SafeMarkdown` AST JSX (zero `dangerouslySetInnerHTML` for user/CMS content).
   - Server-side `cleanText()` and `cleanMarkdown()` sanitization.
   - `JsonLd` escapes `<` as `\u003c`.
5. **SQL Injection Prevention:** 100% parameterized `.bind(...)` prepared statements across every D1 query.
6. **Price Manipulation & Race Conditions:**
   - Server recomputes all totals, discounts, and delivery fees solely from D1.
   - Delivery zone `min_weight_kg` / `max_weight_kg` bounds enforced server-side.
   - Required `Idempotency-Key` with graceful concurrent `UNIQUE` conflict handling.
   - Atomic conditional stock deduction (`WHERE stock_kg >= ?`) + rollback on error + duplicate-guarded cancellation restock.
7. **Bot & Spam Protection:** Honeypot fields on forms, optional server-side reCAPTCHA v3 on both `/api/enquiries` and `/api/orders`, lazy-loaded reCAPTCHA script.
8. **CSV Formula Injection:** `escapeCsvCell()` neutralizes cells starting with `=`, `+`, `-`, `@`, tab, or CR.
9. **HTTP Security Headers (`public/_headers` + Worker):** HSTS (`preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy` (`frame-ancestors 'none'`).
10. **Privacy & Logging Hygiene:** Truncated IP prefixes (`/24` IPv4, `/48` IPv6), zero stack traces returned in 500 responses, analytics PII allow-list, Consent Mode v2 denied by default.
11. **Order Lookup Protection:** `/api/orders/track` requires BOTH `order_ref` AND matching 10-digit `customer_phone`.

## Known Trade-offs & Post-Deploy Hardening
- **CSP `'unsafe-inline'` for `script-src`:** Next.js static export (`output: "export"`) emits small inline hydration scripts (`__next_f`). For strict nonce-based CSP without `'unsafe-inline'`, deploy a Cloudflare Pages Function middleware (`functions/_middleware.ts`) to inject per-request nonces into HTML responses.
- Enable **Cloudflare WAF / Bot Fight Mode** (free tier) in front of `jothiz.com` and `api.jothiz.com`.
- Configure `RECAPTCHA_SECRET_KEY` as a Worker secret in staging/production.
- Retire the Formspree fallback once `api.jothiz.com` is live.
- Run `npm.cmd audit` inside both root and `worker/` before production go-live.

## Dependency Audit Snapshot (30 Dec 2026)
- **`worker/` (`npm.cmd audit --omit=dev`):** **0 vulnerabilities**.
- **Root (`npm.cmd audit --omit=dev`):** 4 advisories reported (1 moderate, 3 high) — `postcss` (transitive under `next@15.5.31`, build-time CSS processing), `sharp` (dev-time local image optimization script, not shipped to browser), and `zod@3` (DoS hardening in `zod@4`). All automatic fixes require major-version breaking upgrades (`next@16`, `zod@4`, `sharp@0.35`). Tracked for planned post-migration major bump rather than forcing unverified breaking changes.
