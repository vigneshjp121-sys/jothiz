# JOTHIZ — Database Schema (Cloudflare D1 SQLite)

## Migrations
1. `migrations/0001_initial_schema.sql` — 19 relational tables with `FOREIGN KEY` constraints, `CHECK` constraints, and core indexes.
2. `migrations/0002_seed_data.sql` — Verified products (6), variants (10), centralized pricing tiers (5), delivery zones (4), operational settings, and bilingual blog articles (3).
3. `migrations/0003_enhancements.sql` *(New — Backward-Compatible)* — Adds reporting, pagination, search, and anti-duplicate-restock indexes plus default non-secret storefront settings.

## Core Tables Summary
- **Auth & Security:** `users` (PBKDF2-SHA256, lockout tracking, RBAC role), `sessions` (SHA-256 hashed opaque tokens), `audit_logs`, `rate_limits`.
- **Catalog & Pricing:** `products`, `product_variants`, `pricing_tiers` (single source of truth), `delivery_zones`.
- **Commerce:** `customers` (retail/wholesale segmented), `orders` (`order_ref`, `idempotency_key` UNIQUE), `order_items` (immutable price snapshot), `order_status_history`, `inventory_transactions`.
- **Marketing & CMS:** `enquiries`, `newsletter_subscribers`, `marketing_expenses`, `blog_posts`, `testimonials` (only `is_verified=1 AND consent_obtained=1` served publicly), `site_settings`.

## New Indexes Added in `0003_enhancements.sql`
- `idx_customers_phone`, `idx_customers_created`
- `idx_orders_type_created`, `idx_orders_payment_status`
- `idx_enquiries_type_status`
- `idx_audit_action_created`
- `idx_inventory_ref_reason` (prevents duplicate cancellation restocks)
- `idx_mkt_exp_channel_date`
- `idx_products_category_active`

## Backup & Safety
- Local dev uses `.wrangler/state/` via `wrangler d1 migrations apply jothiz-db --local`.
- Never point local dev to the remote/production D1 `database_id`.
- Export remote backup before any migration: `npm.cmd run db:backup:prod`.
