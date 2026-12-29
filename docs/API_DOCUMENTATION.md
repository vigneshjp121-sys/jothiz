# JOTHIZ — Worker REST API Documentation

Base URL (production target): `https://api.jothiz.com` (configure in `/config.js`).  
All responses return JSON (`{ ok: boolean, ... }`) except CSV export.

## Public Endpoints
| Method | Path | Purpose | Rate Limit / Guard |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check | Public |
| `GET` | `/api/catalog` | Active products, variants, pricing tiers & delivery zones | Cached 60s/300s |
| `GET` | `/api/testimonials` | Verified & consented testimonials only | Cached 300s |
| `GET` | `/api/blog` | Published articles (`?lang=en\|ta`) | Cached 120s/600s |
| `GET` | `/api/blog/:slug` | Single published article | Parameterized slug |
| `POST` | `/api/cart/quote` | Server-computed quote & automatic tier discount | 40 req / 60s |
| `POST` | `/api/orders` | Create order (server pricing, MOQ, idempotency key) | 10 req / 600s, honeypot, `Idempotency-Key` |
| `GET` | `/api/orders/track?ref=JTZ-...&phone=98...` | Order lookup requiring both ref AND mobile | 20 req / 300s |
| `POST` | `/api/enquiries` | Submit contact / wholesale / sample enquiry | 8 req / 600s, optional reCAPTCHA verify |
| `POST` | `/api/newsletter` | Consent-based email subscription | 10 req / 600s |

## Protected Admin Endpoints (HttpOnly cookie `jothiz_session` or Bearer token)
| Method | Path | Min Role | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Public | Verify PBKDF2 password, lockout after 5 fails |
| `POST` | `/api/admin/logout` | Any | Delete session row & clear cookie |
| `GET` | `/api/admin/me` | `staff` | Current authenticated user |
| `GET` | `/api/admin/dashboard` | `staff` | KPIs, revenue, status counts, low-stock alerts, estimated profit |
| `GET` | `/api/admin/orders` | `staff` | Filterable orders list (`?status=`) |
| `PATCH` | `/api/admin/orders/:ref` | `staff` | Update status, payment status, LR ref, delivery fee, history |
| `GET` | `/api/admin/orders/export` | `admin` | Formula-safe CSV export |
| `PATCH` | `/api/admin/inventory/:productId` | `admin` | Adjust stock, low-stock threshold, unit cost + ledger |
| `PUT` | `/api/admin/pricing-tiers` | `owner` | Update centralized quantity-based tier rates |
| `GET` | `/api/admin/enquiries` | `staff` | List enquiries |
| `PATCH` | `/api/admin/enquiries/:id` | `staff` | Update enquiry status & admin note |
| `GET`/`POST` | `/api/admin/expenses` | `admin` | List / log marketing expenses |
| `GET`/`POST` | `/api/admin/blog` | `editor` | List / upsert EN & TA blog articles |
| `GET` | `/api/admin/audit-logs` | `admin` | Recent security/admin audit entries |
