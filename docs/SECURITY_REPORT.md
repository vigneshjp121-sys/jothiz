# JOTHIZ — Security Report

## Implemented Controls (OWASP-Aligned)
1. **XSS Prevention:** Strict `escapeHtml()` helper in `app.js`, `admin/admin.js`, and `blog/` pages; `cleanText()`/`cleanMarkdown()` server-side sanitization; eliminated raw `innerHTML` interpolation of `localStorage` data.
2. **SQL Injection Prevention:** 100% parameterized prepared statements (`.bind(...)`) across all Cloudflare D1 queries in `worker/src/routes/`.
3. **Server-Side Price & Integrity Validation:** `worker/src/lib/pricing.js` recomputes weights, tier discounts, subtotals, and totals exclusively from D1 records. Client-supplied price fields are ignored.
4. **Duplicate Order Prevention:** Required `Idempotency-Key` header/field enforced by `UNIQUE` DB constraint on `orders.idempotency_key` + submit-button lock.
5. **Authentication & RBAC:**
   - PBKDF2-SHA256 password hashing (100,000 iterations, random 16-byte salt) via Web Crypto API.
   - Timing-safe digest comparison.
   - Opaque CSPRNG 256-bit session tokens stored only as SHA-256 hashes in D1 (`sessions`).
   - HttpOnly, Secure, SameSite cookies (`SameSite=None; Secure` in prod for cross-subdomain API, `Lax` in dev).
   - Account lockout after 5 consecutive failed login attempts (15 min cooldown).
   - Strict role hierarchy (`staff < editor < admin < owner`) checked server-side on every admin route.
6. **Unauthorized Order Lookup Protection:** `/api/orders/track` requires BOTH `order_ref` AND matching normalized 10-digit `customer_phone`.
7. **HTTP Security Headers (Edge & Worker):** Configured separately in `_headers` (Cloudflare Pages) and `worker/src/lib/response.js` (Worker API): `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` with `frame-ancestors 'none'`.
8. **CSV Formula Injection Protection:** `escapeCsvCell()` prefixes cells starting with `=`, `+`, `-`, `@`, tab, or CR with `'`.
9. **Rate Limiting & Anti-Spam:** D1-backed fixed-window rate limiter on login, orders, tracking, quote, enquiries, and newsletter; hidden honeypot fields; optional server-side reCAPTCHA v3 verification (`RECAPTCHA_SECRET_KEY`).
10. **Privacy & Logging Hygiene:** Truncated IP prefixes (`/24` IPv4, `/48` IPv6) in sessions & audit logs; zero stack traces leaked in HTTP 500 responses; analytics module enforces an explicit non-PII key allow-list.

## Remaining Hardening Recommendations (Post-Deploy)
- Move inline `<script>` blocks in `blog/*.html` to external JS files to drop `'unsafe-inline'` from `script-src` CSP completely.
- Enable Cloudflare WAF / Bot Fight Mode (free tier) in front of `jothiz.com` and `api.jothiz.com`.
- Configure `RECAPTCHA_SECRET_KEY` as a Worker secret once ready.
- Rotate any Formspree endpoint or disable Formspree fallback after Worker API is live.
