# JOTHIZ — REST API Documentation

**Local Base URL:** `http://localhost:8787`  
**Production Base URL:** `https://api.jothiz.com`  
All errors follow the standardized envelope: `{ "ok": false, "error": { "code": "...", "message": "..." } }`.

## Public Endpoints
| Method | Path | Purpose | Rate Limit |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check | — |
| `GET` | `/api/catalog` | Active products, variants, pricing tiers, delivery zones, `enforce_inventory` flag | Cached (60s) |
| `GET` | `/api/testimonials` | Verified & consented testimonials only | Cached (300s) |
| `GET` | `/api/blog?lang=en\|ta` | Published blog summaries | Cached (120s) |
| `GET` | `/api/blog/:slug` | Single published blog article | Cached (120s) |
| `POST` | `/api/cart/quote` | Server-side authoritative quote (enforces MOQ & zone weight bounds) | 40 / 60s |
| `POST` | `/api/orders` | Idempotent order creation (`Idempotency-Key` required, atomic stock reservation, optional reCAPTCHA) | 10 / 600s |
| `GET` | `/api/orders/track?ref=...&phone=...` | Order tracking (requires BOTH Order ID & 10-digit mobile) | 20 / 300s |
| `POST` | `/api/enquiries` | General/wholesale enquiry (honeypot + optional reCAPTCHA) | 8 / 600s |
| `POST` | `/api/newsletter` | Consent-based email subscription | 10 / 600s |

## Admin Auth Endpoints
| Method | Path | Purpose | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Email + password login | Atomic fail-closed rate limit (10 / 15m), 5-fail lockout |
| `POST` | `/api/admin/logout` | Deletes DB session + clears cookie | — |
| `GET` | `/api/admin/me` | Returns authenticated user & role | Requires `staff+` |

## Protected Admin Endpoints (`staff < editor < admin < owner`)
| Method | Path | Min Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | `staff` | Live KPIs, status counts, customer segments, low-stock alerts |
| `GET` | `/api/admin/reports/revenue?range=30d\|90d\|12m` | `staff` | Time-series revenue, cost, marketing spend & profit for Recharts *(New)* |
| `GET` | `/api/admin/orders?status=&search=&limit=&offset=` | `staff` | Paginated, searchable orders *(Enhanced)* |
| `GET` | `/api/admin/orders/export?status=` | `admin` | CSV export (formula-injection protected) |
| `GET` | `/api/admin/orders/:orderRef` | `staff` | Order details + items + history *(New)* |
| `PATCH` | `/api/admin/orders/:orderRef` | `staff` | Update status, payment, LR ref, fee; auto-restock on cancel *(Enhanced)* |
| `GET` | `/api/admin/products` | `staff` | All products + variants + unit cost *(New)* |
| `PATCH` | `/api/admin/products/:id` | `admin` | Update product details, active/featured, cost, threshold *(New)* |
| `PATCH` | `/api/admin/inventory/:productId` | `admin` | Update stock kg + ledger transaction |
| `GET` | `/api/admin/inventory/transactions` | `staff` | Inventory movement ledger *(New)* |
| `PUT` | `/api/admin/pricing-tiers` | `owner` | Centralized tier rates update |
| `GET` | `/api/admin/delivery-zones` | `staff` | List delivery zones *(New)* |
| `PATCH` | `/api/admin/delivery-zones/:id` | `admin` | Update fees, notes, active state *(New)* |
| `GET` | `/api/admin/customers?type=&search=&limit=&offset=` | `staff` | Paginated customer directory *(New)* |
| `GET` | `/api/admin/customers/export` | `admin` | Customer CSV export *(New)* |
| `GET` | `/api/admin/enquiries?status=&search=&limit=&offset=` | `staff` | Paginated enquiries *(Enhanced)* |
| `PATCH` | `/api/admin/enquiries/:id` | `staff` | Update status & admin note |
| `GET` | `/api/admin/expenses` | `admin` | List marketing expenses |
| `POST` | `/api/admin/expenses` | `admin` | Log marketing expense |
| `GET` | `/api/admin/blog` | `editor` | List all blog posts (incl. drafts) |
| `GET` | `/api/admin/blog/:slug` | `editor` | Load single post for editing *(New)* |
| `POST` | `/api/admin/blog` | `editor` | Create or update blog post |
| `DELETE` | `/api/admin/blog/:slug` | `admin` | Delete blog post *(New)* |
| `GET` | `/api/admin/audit-logs?action=&search=&limit=&offset=` | `admin` | Searchable audit logs *(Enhanced)* |
| `GET` | `/api/admin/users` | `owner` | List admin users (never returns `password_hash`) *(New)* |
