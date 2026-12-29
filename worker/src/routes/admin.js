/**
 * Protected Admin Dashboard REST API.
 * Every endpoint enforces session auth + role-based access control + audit logging.
 */

import { jsonResponse, errorResponse, csvResponse, escapeCsvCell } from "../lib/response.js";
import {
  verifyPassword,
  createSession,
  buildSessionCookie,
  buildClearSessionCookie,
  getAuthenticatedUser,
  hasRole,
  isAccountLocked,
  recordFailedLogin,
  clearFailedLogins,
  extractSessionToken
} from "../lib/auth.js";
import { sha256Hex } from "../lib/crypto.js";
import {
  cleanText,
  cleanMarkdown,
  normalizeEmail,
  normalizeSlug,
  parsePositiveInt,
  parseNonNegativeNumber,
  readJsonBody
} from "../lib/validate.js";
import { checkRateLimit, writeAuditLog } from "../lib/db.js";

const VALID_ORDER_STATUSES = ["pending", "confirmed", "packed", "dispatched", "delivered", "cancelled"];
const VALID_PAYMENT_STATUSES = ["unpaid", "partial", "paid", "refunded"];
const VALID_ENQUIRY_STATUSES = ["new", "contacted", "quoted", "converted", "closed"];

async function requireAuth(request, env, minRole = "staff") {
  const user = await getAuthenticatedUser(request, env);
  if (!user) return { error: errorResponse(request, env, "Authentication required.", 401, "UNAUTHORIZED") };
  if (!hasRole(user, minRole)) {
    return { error: errorResponse(request, env, "Insufficient permissions.", 403, "FORBIDDEN") };
  }
  return { user };
}

export async function handleAdminLogin(request, env) {
  const limit = await checkRateLimit(env, request, "admin_login", 10, 900);
  if (!limit.allowed) {
    return errorResponse(request, env, "Too many login attempts. Try again in 15 minutes.", 429, "RATE_LIMITED");
  }

  let body;
  try {
    body = await readJsonBody(request, 4096);
  } catch {
    return errorResponse(request, env, "Invalid request body.", 400, "INVALID_JSON");
  }

  const email = normalizeEmail(body.email || "");
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return errorResponse(request, env, "Email and password are required.", 400, "MISSING_CREDENTIALS");
  }

  const user = await env.DB.prepare(
    "SELECT id, email, full_name, password_hash, role, is_active, failed_login_attempts, locked_until FROM users WHERE email = ? LIMIT 1"
  )
    .bind(email)
    .first();

  if (!user || !user.is_active) {
    return errorResponse(request, env, "Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  if (await isAccountLocked(user)) {
    return errorResponse(request, env, "Account temporarily locked due to repeated failed attempts.", 423, "ACCOUNT_LOCKED");
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    await recordFailedLogin(env, user);
    await writeAuditLog(env, request, {
      actorUserId: user.id,
      action: "admin_login_failed",
      entityType: "user",
      entityId: user.id,
      summary: "Failed admin login attempt"
    });
    return errorResponse(request, env, "Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  await clearFailedLogins(env, user.id);
  const { rawToken, expiresAt } = await createSession(env, request, user.id);

  await writeAuditLog(env, request, {
    actorUserId: user.id,
    action: "admin_login",
    entityType: "user",
    entityId: user.id,
    summary: `Admin login (${user.role})`
  });

  return jsonResponse(
    request,
    env,
    {
      ok: true,
      user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
      expires_at: expiresAt
    },
    200,
    { "Set-Cookie": buildSessionCookie(rawToken, env) }
  );
}

export async function handleAdminLogout(request, env) {
  const token = extractSessionToken(request);
  if (token) {
    const tokenHash = await sha256Hex(token);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
  }
  return jsonResponse(
    request,
    env,
    { ok: true },
    200,
    { "Set-Cookie": buildClearSessionCookie(env) }
  );
}

export async function handleAdminMe(request, env) {
  const auth = await requireAuth(request, env, "staff");
  if (auth.error) return auth.error;
  return jsonResponse(request, env, {
    ok: true,
    user: {
      id: auth.user.id,
      email: auth.user.email,
      full_name: auth.user.full_name,
      role: auth.user.role
    }
  });
}

export async function handleAdminDashboard(request, env) {
  const auth = await requireAuth(request, env, "staff");
  if (auth.error) return auth.error;

  const statusCountsRes = await env.DB.prepare(
    `SELECT status, COUNT(*) AS cnt, COALESCE(SUM(total_paise), 0) AS revenue_paise
     FROM orders GROUP BY status`
  ).all();

  const todaySales = await env.DB.prepare(
    `SELECT COUNT(*) AS cnt, COALESCE(SUM(total_paise), 0) AS revenue_paise
     FROM orders
     WHERE status != 'cancelled' AND date(created_at) = date('now')`
  ).first();

  const monthSales = await env.DB.prepare(
    `SELECT COUNT(*) AS cnt,
            COALESCE(SUM(total_paise), 0) AS revenue_paise,
            COALESCE(SUM(estimated_cost_paise), 0) AS cost_paise
     FROM orders
     WHERE status != 'cancelled' AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')`
  ).first();

  const monthMkt = await env.DB.prepare(
    `SELECT COALESCE(SUM(amount_paise), 0) AS expense_paise,
            COALESCE(SUM(leads_count), 0) AS leads
     FROM marketing_expenses
     WHERE strftime('%Y-%m', expense_date) = strftime('%Y-%m', 'now')`
  ).first();

  const custRes = await env.DB.prepare(
    "SELECT customer_type, COUNT(*) AS cnt FROM customers GROUP BY customer_type"
  ).all();

  const lowStockRes = await env.DB.prepare(
    `SELECT id, sku, name_en, stock_kg, low_stock_threshold_kg
     FROM products
     WHERE is_active = 1 AND stock_kg <= low_stock_threshold_kg
     ORDER BY stock_kg ASC`
  ).all();

  const newEnquiries = await env.DB.prepare(
    "SELECT COUNT(*) AS cnt FROM enquiries WHERE status = 'new'"
  ).first();

  const byStatus = { pending: 0, confirmed: 0, packed: 0, dispatched: 0, delivered: 0, cancelled: 0 };
  let totalOrders = 0;
  let totalSalesPaise = 0;
  for (const r of statusCountsRes.results || []) {
    byStatus[r.status] = r.cnt;
    totalOrders += r.cnt;
    if (r.status !== "cancelled") totalSalesPaise += r.revenue_paise;
  }

  const custSeg = { retail: 0, wholesale: 0 };
  for (const r of custRes.results || []) custSeg[r.customer_type] = r.cnt;

  const monthlyRev = (monthSales?.revenue_paise || 0) / 100;
  const monthlyCost = (monthSales?.cost_paise || 0) / 100;
  const monthlyMktSpend = (monthMkt?.expense_paise || 0) / 100;

  return jsonResponse(request, env, {
    ok: true,
    kpis: {
      total_orders: totalOrders,
      total_sales_inr: totalSalesPaise / 100,
      daily_orders: todaySales?.cnt || 0,
      daily_revenue_inr: (todaySales?.revenue_paise || 0) / 100,
      monthly_orders: monthSales?.cnt || 0,
      monthly_revenue_inr: monthlyRev,
      monthly_product_cost_inr: monthlyCost,
      monthly_marketing_spend_inr: monthlyMktSpend,
      monthly_estimated_profit_inr: monthlyRev - monthlyCost - monthlyMktSpend,
      monthly_leads: monthMkt?.leads || 0,
      by_status: byStatus,
      customers: custSeg,
      new_enquiries: newEnquiries?.cnt || 0,
      low_stock_products: lowStockRes.results || []
    }
  });
}

export async function handleAdminListOrders(request, env) {
  const auth = await requireAuth(request, env, "staff");
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const status = url.searchParams.get("status") || "";
  const limit = Math.min(200, Math.max(1, parseInt(url.searchParams.get("limit") || "50", 10) || 50));

  let res;
  if (VALID_ORDER_STATUSES.includes(status)) {
    res = await env.DB.prepare(
      `SELECT id, order_ref, customer_type, customer_name, customer_phone, pincode,
              delivery_method_label, payment_method, payment_status, status,
              total_weight_kg, applied_rate_per_kg_paise, discount_paise, subtotal_paise,
              delivery_fee_paise, total_paise, lr_or_post_ref, tracking_note, created_at
       FROM orders WHERE status = ? ORDER BY created_at DESC LIMIT ?`
    )
      .bind(status, limit)
      .all();
  } else {
    res = await env.DB.prepare(
      `SELECT id, order_ref, customer_type, customer_name, customer_phone, pincode,
              delivery_method_label, payment_method, payment_status, status,
              total_weight_kg, applied_rate_per_kg_paise, discount_paise, subtotal_paise,
              delivery_fee_paise, total_paise, lr_or_post_ref, tracking_note, created_at
       FROM orders ORDER BY created_at DESC LIMIT ?`
    )
      .bind(limit)
      .all();
  }

  return jsonResponse(request, env, {
    ok: true,
    orders: (res.results || []).map((o) => ({
      ...o,
      applied_rate_per_kg_inr: o.applied_rate_per_kg_paise / 100,
      discount_inr: o.discount_paise / 100,
      subtotal_inr: o.subtotal_paise / 100,
      delivery_fee_inr: o.delivery_fee_paise / 100,
      total_inr: o.total_paise / 100
    }))
  });
}

export async function handleAdminUpdateOrder(request, env, orderRefRaw) {
  const auth = await requireAuth(request, env, "staff");
  if (auth.error) return auth.error;

  const orderRef = cleanText(orderRefRaw, 40).toUpperCase();
  const order = await env.DB.prepare("SELECT * FROM orders WHERE order_ref = ? LIMIT 1")
    .bind(orderRef)
    .first();
  if (!order) return errorResponse(request, env, "Order not found.", 404, "NOT_FOUND");

  let body;
  try {
    body = await readJsonBody(request, 8192);
  } catch {
    return errorResponse(request, env, "Invalid JSON.", 400, "INVALID_JSON");
  }

  const nextStatus = VALID_ORDER_STATUSES.includes(body.status) ? body.status : order.status;
  const nextPayStatus = VALID_PAYMENT_STATUSES.includes(body.payment_status)
    ? body.payment_status
    : order.payment_status;
  const trackingNote = body.tracking_note !== undefined ? cleanText(body.tracking_note, 250) : order.tracking_note;
  const lrRef = body.lr_or_post_ref !== undefined ? cleanText(body.lr_or_post_ref, 80) : order.lr_or_post_ref;
  const deliveryFeePaise =
    body.delivery_fee_inr !== undefined
      ? Math.round((parseNonNegativeNumber(body.delivery_fee_inr, 50000) ?? order.delivery_fee_paise / 100) * 100)
      : order.delivery_fee_paise;
  const nextTotalPaise = order.subtotal_paise + deliveryFeePaise;
  const note = cleanText(body.note || "", 240);
  const nowIso = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE orders
     SET status = ?, payment_status = ?, tracking_note = ?, lr_or_post_ref = ?,
         delivery_fee_paise = ?, total_paise = ?, updated_at = ?
     WHERE id = ?`
  )
    .bind(nextStatus, nextPayStatus, trackingNote, lrRef, deliveryFeePaise, nextTotalPaise, nowIso, order.id)
    .run();

  if (nextStatus !== order.status || note) {
    await env.DB.prepare(
      `INSERT INTO order_status_history (order_id, from_status, to_status, note, changed_by_user_id)
       VALUES (?, ?, ?, ?, ?)`
    )
      .bind(order.id, order.status, nextStatus, note || `Status updated to ${nextStatus}`, auth.user.id)
      .run();
  }

  await writeAuditLog(env, request, {
    actorUserId: auth.user.id,
    action: "order_updated",
    entityType: "order",
    entityId: orderRef,
    summary: `Order ${orderRef}: ${order.status} -> ${nextStatus}, payment=${nextPayStatus}`
  });

  return jsonResponse(request, env, { ok: true, order_ref: orderRef, status: nextStatus, payment_status: nextPayStatus, total_inr: nextTotalPaise / 100 });
}

export async function handleAdminExportOrdersCsv(request, env) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;

  const res = await env.DB.prepare(
    `SELECT order_ref, created_at, customer_type, customer_name, customer_phone, pincode,
            delivery_method_label, status, payment_status, total_weight_kg,
            subtotal_paise, discount_paise, delivery_fee_paise, total_paise, lr_or_post_ref
     FROM orders ORDER BY created_at DESC LIMIT 5000`
  ).all();

  const header = [
    "Order Ref", "Date", "Segment", "Customer", "Phone", "PIN",
    "Delivery Method", "Status", "Payment Status", "Weight (kg)",
    "Subtotal (INR)", "Discount (INR)", "Delivery Fee (INR)", "Total (INR)", "LR / Post Ref"
  ].map(escapeCsvCell).join(",");

  const lines = (res.results || []).map((o) =>
    [
      o.order_ref, o.created_at, o.customer_type, o.customer_name, o.customer_phone, o.pincode,
      o.delivery_method_label, o.status, o.payment_status, o.total_weight_kg,
      (o.subtotal_paise / 100).toFixed(2), (o.discount_paise / 100).toFixed(2),
      (o.delivery_fee_paise / 100).toFixed(2), (o.total_paise / 100).toFixed(2), o.lr_or_post_ref || ""
    ].map(escapeCsvCell).join(",")
  );

  await writeAuditLog(env, request, {
    actorUserId: auth.user.id,
    action: "orders_csv_export",
    entityType: "report",
    summary: `Exported ${lines.length} orders to CSV`
  });

  return csvResponse(request, env, `jothiz-orders-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...lines].join("\r\n"));
}

export async function handleAdminInventoryUpdate(request, env, productIdRaw) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;

  const productId = parsePositiveInt(productIdRaw);
  if (!productId) return errorResponse(request, env, "Invalid product ID.", 400, "INVALID_ID");

  let body;
  try {
    body = await readJsonBody(request, 4096);
  } catch {
    return errorResponse(request, env, "Invalid JSON.", 400, "INVALID_JSON");
  }

  const product = await env.DB.prepare("SELECT id, sku, stock_kg FROM products WHERE id = ? LIMIT 1")
    .bind(productId)
    .first();
  if (!product) return errorResponse(request, env, "Product not found.", 404, "NOT_FOUND");

  const stockKg = parseNonNegativeNumber(body.stock_kg, 1000000);
  const lowThreshold = body.low_stock_threshold_kg !== undefined ? parseNonNegativeNumber(body.low_stock_threshold_kg, 100000) : null;
  const unitCostInr = body.unit_cost_inr !== undefined ? parseNonNegativeNumber(body.unit_cost_inr, 5000) : null;

  if (stockKg === null) return errorResponse(request, env, "Valid stock_kg is required.", 400, "INVALID_STOCK");

  const delta = Number((stockKg - product.stock_kg).toFixed(3));
  const nowIso = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE products
     SET stock_kg = ?,
         low_stock_threshold_kg = COALESCE(?, low_stock_threshold_kg),
         unit_cost_paise = COALESCE(?, unit_cost_paise),
         updated_at = ?
     WHERE id = ?`
  )
    .bind(stockKg, lowThreshold, unitCostInr !== null ? Math.round(unitCostInr * 100) : null, nowIso, productId)
    .run();

  if (delta !== 0) {
    await env.DB.prepare(
      `INSERT INTO inventory_transactions (product_id, change_kg, reason, note, created_by_user_id)
       VALUES (?, ?, ?, ?, ?)`
    )
      .bind(productId, delta, delta > 0 ? "restock" : "adjustment", cleanText(body.note || "Manual stock update", 200), auth.user.id)
      .run();
  }

  await writeAuditLog(env, request, {
    actorUserId: auth.user.id,
    action: "inventory_updated",
    entityType: "product",
    entityId: product.sku,
    summary: `Stock updated to ${stockKg} kg (delta ${delta} kg)`
  });

  return jsonResponse(request, env, { ok: true, product_id: productId, stock_kg: stockKg });
}

export async function handleAdminPricingTiersUpdate(request, env) {
  const auth = await requireAuth(request, env, "owner");
  if (auth.error) return auth.error;

  let body;
  try {
    body = await readJsonBody(request, 8192);
  } catch {
    return errorResponse(request, env, "Invalid JSON.", 400, "INVALID_JSON");
  }
  if (!Array.isArray(body.tiers) || body.tiers.length === 0) {
    return errorResponse(request, env, "tiers array is required.", 400, "INVALID_TIERS");
  }

  const nowIso = new Date().toISOString();
  const stmts = [];
  for (const t of body.tiers) {
    const id = parsePositiveInt(t.id);
    const rateInr = parseNonNegativeNumber(t.rate_per_kg_inr, 5000);
    if (!id || rateInr === null || rateInr <= 0) {
      return errorResponse(request, env, "Each tier requires valid id and positive rate_per_kg_inr.", 400, "INVALID_TIER");
    }
    stmts.push(
      env.DB.prepare("UPDATE pricing_tiers SET rate_per_kg_paise = ?, updated_at = ? WHERE id = ?")
        .bind(Math.round(rateInr * 100), nowIso, id)
    );
  }
  await env.DB.batch(stmts);

  await writeAuditLog(env, request, {
    actorUserId: auth.user.id,
    action: "pricing_updated",
    entityType: "pricing_tiers",
    summary: `Updated ${body.tiers.length} pricing tier(s)`
  });

  return jsonResponse(request, env, { ok: true });
}

export async function handleAdminEnquiries(request, env) {
  const auth = await requireAuth(request, env, "staff");
  if (auth.error) return auth.error;

  const res = await env.DB.prepare(
    `SELECT id, inquiry_type, name, phone, email, business_type, location_city, required_qty_kg, message, status, admin_note, created_at
     FROM enquiries ORDER BY created_at DESC LIMIT 100`
  ).all();

  return jsonResponse(request, env, { ok: true, enquiries: res.results || [] });
}

export async function handleAdminUpdateEnquiry(request, env, idRaw) {
  const auth = await requireAuth(request, env, "staff");
  if (auth.error) return auth.error;

  const id = parsePositiveInt(idRaw);
  if (!id) return errorResponse(request, env, "Invalid ID.", 400, "INVALID_ID");
  const body = await readJsonBody(request, 4096);
  const status = VALID_ENQUIRY_STATUSES.includes(body.status) ? body.status : null;
  if (!status) return errorResponse(request, env, "Invalid status.", 400, "INVALID_STATUS");

  await env.DB.prepare("UPDATE enquiries SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?")
    .bind(status, cleanText(body.admin_note || "", 300), new Date().toISOString(), id)
    .run();

  return jsonResponse(request, env, { ok: true });
}

export async function handleAdminListExpenses(request, env) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  const res = await env.DB.prepare(
    "SELECT id, expense_date, channel, campaign_name, amount_paise, leads_count, notes, created_at FROM marketing_expenses ORDER BY expense_date DESC, id DESC LIMIT 100"
  ).all();
  return jsonResponse(request, env, {
    ok: true,
    expenses: (res.results || []).map((e) => ({ ...e, amount_inr: e.amount_paise / 100 }))
  });
}

export async function handleAdminAddExpense(request, env) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  const body = await readJsonBody(request, 4096);
  const expenseDate = /^\d{4}-\d{2}-\d{2}$/.test(body.expense_date || "") ? body.expense_date : "";
  const channel = cleanText(body.channel, 60);
  const amountInr = parseNonNegativeNumber(body.amount_inr, 1000000);
  const leads = parseNonNegativeNumber(body.leads_count ?? 0, 100000);
  if (!expenseDate || !channel || amountInr === null) {
    return errorResponse(request, env, "expense_date, channel, and amount_inr are required.", 400, "INVALID_EXPENSE");
  }

  const ins = await env.DB.prepare(
    "INSERT INTO marketing_expenses (expense_date, channel, campaign_name, amount_paise, leads_count, notes, created_by_user_id) VALUES (?, ?, ?, ?, ?, ?, ?)"
  )
    .bind(expenseDate, channel, cleanText(body.campaign_name || "", 120), Math.round(amountInr * 100), Math.round(leads || 0), cleanText(body.notes || "", 300), auth.user.id)
    .run();

  await writeAuditLog(env, request, {
    actorUserId: auth.user.id,
    action: "expense_added",
    entityType: "marketing_expense",
    entityId: ins.meta.last_row_id,
    summary: `Logged ${channel} expense INR ${amountInr}`
  });

  return jsonResponse(request, env, { ok: true, id: ins.meta.last_row_id }, 201);
}

export async function handleAdminListBlog(request, env) {
  const auth = await requireAuth(request, env, "editor");
  if (auth.error) return auth.error;
  const res = await env.DB.prepare(
    "SELECT id, slug, lang, title, category, is_published, published_at, updated_at FROM blog_posts ORDER BY updated_at DESC LIMIT 100"
  ).all();
  return jsonResponse(request, env, { ok: true, posts: res.results || [] });
}

export async function handleAdminSaveBlog(request, env) {
  const auth = await requireAuth(request, env, "editor");
  if (auth.error) return auth.error;
  const body = await readJsonBody(request, 65536);

  const slug = normalizeSlug(body.slug || body.title || "");
  const lang = body.lang === "ta" ? "ta" : "en";
  const title = cleanText(body.title, 180);
  const metaDescription = cleanText(body.meta_description || "", 300);
  const excerpt = cleanText(body.excerpt || "", 400);
  const contentMarkdown = cleanMarkdown(body.content_markdown || "");
  const category = cleanText(body.category || "Guides", 60);
  const isPublished = body.is_published ? 1 : 0;

  if (!slug || title.length < 4 || contentMarkdown.length < 20) {
    return errorResponse(request, env, "Valid slug, title, and content are required.", 400, "INVALID_POST");
  }

  const nowIso = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO blog_posts (slug, lang, title, meta_description, excerpt, content_markdown, category, is_published, published_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       lang = excluded.lang, title = excluded.title, meta_description = excluded.meta_description,
       excerpt = excluded.excerpt, content_markdown = excluded.content_markdown,
       category = excluded.category, is_published = excluded.is_published,
       published_at = COALESCE(blog_posts.published_at, excluded.published_at), updated_at = excluded.updated_at`
  )
    .bind(slug, lang, title, metaDescription || excerpt, excerpt || metaDescription, contentMarkdown, category, isPublished, isPublished ? nowIso : null, nowIso)
    .run();

  await writeAuditLog(env, request, {
    actorUserId: auth.user.id,
    action: "blog_saved",
    entityType: "blog_post",
    entityId: slug,
    summary: `Saved blog post (${lang}, published=${isPublished})`
  });

  return jsonResponse(request, env, { ok: true, slug });
}

export async function handleAdminAuditLogs(request, env) {
  const auth = await requireAuth(request, env, "admin");
  if (auth.error) return auth.error;
  const res = await env.DB.prepare(
    `SELECT a.id, a.action, a.entity_type, a.entity_id, a.summary, a.ip_prefix, a.created_at, u.email AS actor_email
     FROM audit_logs a
     LEFT JOIN users u ON u.id = a.actor_user_id
     ORDER BY a.created_at DESC
     LIMIT 100`
  ).all();
  return jsonResponse(request, env, { ok: true, logs: res.results || [] });
}
