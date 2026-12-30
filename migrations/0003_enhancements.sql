-- ============================================================================
-- JOTHIZ E-Commerce Platform — Backward-Compatible Enhancements
-- Migration: 0003_enhancements.sql
-- Adds search/reporting indexes and inventory restock guard columns safely.
-- ============================================================================

-- Index for customer search & reporting
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_created ON customers(created_at DESC);

-- Index for order analytics / Recharts revenue aggregation
CREATE INDEX IF NOT EXISTS idx_orders_type_created ON orders(customer_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status, status);

-- Index for enquiries search / pagination
CREATE INDEX IF NOT EXISTS idx_enquiries_type_status ON enquiries(inquiry_type, status, created_at DESC);

-- Index for audit log filtering by action/entity
CREATE INDEX IF NOT EXISTS idx_audit_action_created ON audit_logs(action, created_at DESC);

-- Index for inventory ledger lookup by order reference (prevents duplicate restocks)
CREATE INDEX IF NOT EXISTS idx_inventory_ref_reason ON inventory_transactions(reference_order_ref, reason);

-- Index for marketing expense reporting by channel/date
CREATE INDEX IF NOT EXISTS idx_mkt_exp_channel_date ON marketing_expenses(channel, expense_date DESC);

-- Index for product catalog category filtering
CREATE INDEX IF NOT EXISTS idx_products_category_active ON products(category, is_active, sort_order);

-- Ensure non-secret delivery/storefront settings exist
INSERT OR IGNORE INTO site_settings (setting_key, setting_value) VALUES
  ('whatsapp_digits', '918838662641'),
  ('store_phone_display', '+91 89033 26883'),
  ('allow_cod', '1'),
  ('allow_bank_transfer', '1'),
  ('allow_direct_pickup', '1');
