# JOTHIZ — Cloudflare D1 Database Schema

Source of truth: [0001_initial_schema.sql](../migrations/0001_initial_schema.sql) and [0002_seed_data.sql](../migrations/0002_seed_data.sql).

## Tables (19)
| Table | Purpose | Key Constraints / Indexes |
| :--- | :--- | :--- |
| `users` | Admin/staff/editor accounts | Unique `email`, PBKDF2 hash, role CHECK (`owner`/`admin`/`staff`/`editor`), lockout columns |
| `sessions` | Opaque admin sessions | Unique SHA-256 `token_hash`, FK `user_id`, indexed `expires_at` |
| `products` | SKU catalog & inventory | Unique `sku`/`slug`, `stock_kg >= 0`, `unit_cost_paise >= 0`, indexed `(is_active, sort_order)` |
| `product_variants` | Weight/pack options | Unique `sku`, FK `product_id`, `weight_kg > 0`, `base_price_paise > 0` |
| `pricing_tiers` | Centralized volume slabs | Unique `min_weight_kg`, `rate_per_kg_paise > 0` |
| `delivery_zones` | Local/India Post/Lorry rules | Unique `zone_code`, flat + per-kg fee columns |
| `customers` | Segmented retail/wholesale | Unique normalized 10-digit `phone`, indexed `customer_type` |
| `orders` | Order headers & totals | Unique `order_ref` & `idempotency_key`, `total_weight_kg >= 5`, indexed `(status, created_at)` and `(order_ref, customer_phone)` |
| `order_items` | Immutable line snapshots | FK `order_id`, stores base & applied unit prices |
| `order_status_history` | Order lifecycle trail | FK `order_id`, `from_status -> to_status` |
| `inventory_transactions` | Stock audit ledger | FK `product_id`, reason CHECK |
| `enquiries` | Contact/wholesale/sample leads | Indexed `(status, created_at)` |
| `newsletter_subscribers` | Consent-based subscribers | Unique `email`, `consent_given` |
| `marketing_expenses` | Spend & lead tracking | Indexed `expense_date`, `amount_paise >= 0` |
| `blog_posts` | Bilingual EN/TA articles | Unique `slug`, `lang IN ('en','ta')`, indexed `(is_published, lang, published_at)` |
| `testimonials` | Verified reviews only | `is_verified`, `consent_obtained` (both must equal `1` to display) |
| `site_settings` | Non-secret operational flags | `min_order_weight_kg`, `enforce_inventory_on_order`, `monthly_marketing_budget_inr` |
| `audit_logs` | Admin/security audit trail | Minimal PII (`ip_prefix` truncated), indexed `created_at` |
| `rate_limits` | Fixed-window rate limiter | PK `bucket_key`, indexed `window_start` |

## Money & Precision Rule
All monetary values in D1 are stored as integer **paise** (`₹1 = 100 paise`) to prevent floating-point rounding bugs.
