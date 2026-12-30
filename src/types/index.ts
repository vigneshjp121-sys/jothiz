export type Lang = "ta" | "en";

export type ProductCategory = "retail" | "commercial" | "wholesale";

export interface ProductVariant {
  id: number;
  product_id?: number;
  sku?: string;
  label_ta: string;
  label_en: string;
  weight_kg: number;
  base_price_paise?: number;
  price_inr: number;
  image_url?: string | null;
  is_active?: number;
  sort_order?: number;
}

export interface Product {
  id: number;
  sku: string;
  slug: string;
  name_ta: string;
  name_en: string;
  category: ProductCategory;
  short_label_ta: string;
  short_label_en: string;
  description_ta: string;
  description_en: string;
  image_url: string;
  stock_kg?: number;
  low_stock_threshold_kg?: number;
  unit_cost_inr?: number;
  is_active?: number;
  is_featured?: number;
  in_stock?: boolean;
  sort_order?: number;
  variants: ProductVariant[];
}

export interface PricingTier {
  id?: number;
  tier_name: string;
  min_weight_kg: number;
  max_weight_kg: number | null;
  rate_per_kg_paise?: number;
  rate_per_kg_inr: number;
}

export interface DeliveryZone {
  id?: number;
  zone_code: string;
  label_ta: string;
  label_en: string;
  min_weight_kg: number;
  max_weight_kg: number | null;
  flat_fee_paise?: number;
  per_kg_fee_paise?: number;
  flat_fee_inr?: number;
  per_kg_fee_inr?: number;
  fee_note_ta: string;
  fee_note_en: string;
  is_active?: number;
}

export interface Testimonial {
  id: number;
  customer_name: string;
  customer_role?: string | null;
  city?: string | null;
  quote_ta?: string | null;
  quote_en: string;
}

export interface BlogPostSummary {
  slug: string;
  lang: Lang;
  title: string;
  meta_description: string;
  excerpt: string;
  category: string;
  author_name: string;
  published_at: string | null;
  updated_at?: string | null;
  is_published?: number;
}

export interface BlogPost extends BlogPostSummary {
  content_markdown: string;
}

export interface CartItem {
  variantId: number;
  qty: number;
}

export interface CartLineSummary {
  product: Product;
  variant: ProductVariant;
  qty: number;
  lineWeight: number;
  baseUnit: number;
  appliedUnit: number;
  lineTotal: number;
}

export interface CartSummary {
  lines: CartLineSummary[];
  totalItems: number;
  totalWeightKg: number;
  tier: PricingTier | null;
  baseSubtotal: number;
  discount: number;
  subtotal: number;
  meetsMoq: boolean;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "dispatched"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "partial" | "paid" | "refunded";
export type PaymentMethod = "cod" | "direct_pickup" | "bank_transfer";

export interface OrderConfirmation {
  orderRef: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  pincode: string;
  deliveryLabel: string;
  paymentMethod: PaymentMethod;
  totalWeightKg: number;
  discount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  serverVerified: boolean;
  status: OrderStatus;
  createdAt: string;
  items: Array<{
    name: string;
    variant: string;
    qty: number;
    lineTotal: number;
  }>;
}

export interface TrackedOrder {
  order_ref: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  delivery_method_label: string;
  total_weight_kg: number;
  applied_rate_per_kg_inr: number;
  discount_inr: number;
  subtotal_inr: number;
  delivery_fee_inr: number;
  total_inr: number;
  tracking_note?: string | null;
  lr_or_post_ref?: string | null;
  created_at: string;
  updated_at: string;
  items: Array<{
    product_name_en: string;
    product_name_ta: string;
    variant_label_en: string;
    quantity: number;
    line_weight_kg: number;
    applied_unit_price_inr: number;
    line_total_inr: number;
  }>;
  history: Array<{
    to_status: OrderStatus;
    note?: string | null;
    created_at: string;
  }>;
}

export type AdminRole = "staff" | "editor" | "admin" | "owner";

export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  role: AdminRole;
}

export interface AdminDashboardKpis {
  total_orders: number;
  total_sales_inr: number;
  daily_orders: number;
  daily_revenue_inr: number;
  monthly_orders: number;
  monthly_weight_kg: number;
  monthly_revenue_inr: number;
  monthly_product_cost_inr: number;
  monthly_marketing_spend_inr: number;
  monthly_estimated_profit_inr: number;
  monthly_leads: number;
  by_status: Record<OrderStatus, number>;
  customers: { retail: number; wholesale: number };
  new_enquiries: number;
  low_stock_products: Array<{
    id: number;
    sku: string;
    name_en: string;
    stock_kg: number;
    low_stock_threshold_kg: number;
  }>;
}

export interface RevenueSeriesPoint {
  period: string;
  orders: number;
  weight_kg: number;
  revenue_inr: number;
  cost_inr: number;
  marketing_inr: number;
  profit_inr: number;
  leads: number;
}

export interface AdminOrder {
  id: number;
  order_ref: string;
  customer_type: "retail" | "wholesale";
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  delivery_address?: string;
  pincode: string;
  delivery_zone_code?: string;
  delivery_method_label: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: OrderStatus;
  total_weight_kg: number;
  applied_rate_per_kg_inr: number;
  discount_inr: number;
  subtotal_inr: number;
  delivery_fee_inr: number;
  total_inr: number;
  lr_or_post_ref?: string | null;
  tracking_note?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AdminCustomer {
  id: number;
  full_name: string;
  phone: string;
  email?: string | null;
  customer_type: "retail" | "wholesale";
  business_name?: string | null;
  pincode?: string | null;
  total_orders: number;
  total_spent_inr: number;
  consent_marketing: number;
  created_at: string;
  updated_at: string;
}

export interface AdminEnquiry {
  id: number;
  inquiry_type: "general" | "wholesale" | "sample" | "callback";
  name: string;
  phone: string;
  email?: string | null;
  business_type?: string | null;
  location_city?: string | null;
  required_qty_kg?: number | null;
  message: string;
  status: "new" | "contacted" | "quoted" | "converted" | "closed";
  admin_note?: string | null;
  utm_source?: string | null;
  created_at: string;
}

export interface MarketingExpense {
  id: number;
  expense_date: string;
  channel: string;
  campaign_name?: string | null;
  amount_inr: number;
  leads_count: number;
  notes?: string | null;
  created_at: string;
}

export interface InventoryTransaction {
  id: number;
  product_id: number;
  sku: string;
  name_en: string;
  change_kg: number;
  reason: string;
  reference_order_ref?: string | null;
  note?: string | null;
  created_at: string;
  actor_email?: string | null;
}

export interface AuditLog {
  id: number;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  summary: string;
  ip_prefix?: string | null;
  created_at: string;
  actor_email?: string | null;
}

export interface UtmData {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
  capturedAt?: string;
}
