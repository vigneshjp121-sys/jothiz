/**
 * Public storefront REST endpoints.
 * Strict server-side validation, atomic rate limiting, parameterized SQL, zero PII leaks.
 */

import { jsonResponse, errorResponse } from "../lib/response.js";
import {
  cleanText,
  normalizeIndianPhone,
  normalizePincode,
  normalizeEmail,
  normalizeSlug,
  readJsonBody,
  verifyRecaptchaIfConfigured
} from "../lib/validate.js";
import { generateOrderRef, sha256Hex } from "../lib/crypto.js";
import { computeOrderQuote } from "../lib/pricing.js";
import { checkRateLimit, writeAuditLog } from "../lib/db.js";

function mapBodyError(request, env, err) {
  if (err?.message === "UNSUPPORTED_MEDIA_TYPE") {
    return errorResponse(request, env, "Content-Type must be application/json.", 415, "UNSUPPORTED_MEDIA_TYPE");
  }
  if (err?.message === "PAYLOAD_TOO_LARGE") {
    return errorResponse(request, env, "Request payload is too large.", 413, "PAYLOAD_TOO_LARGE");
  }
  return errorResponse(request, env, "Invalid JSON payload.", 400, "INVALID_JSON");
}

export async function handlePublicCatalog(request, env) {
  const productsRes = await env.DB.prepare(
    `SELECT id, sku, slug, name_ta, name_en, category, short_label_ta, short_label_en,
            description_ta, description_en, image_url, stock_kg, low_stock_threshold_kg,
            is_featured, sort_order
     FROM products
     WHERE is_active = 1
     ORDER BY sort_order ASC, id ASC`
  ).all();

  const variantsRes = await env.DB.prepare(
    `SELECT id, product_id, sku, label_ta, label_en, weight_kg, base_price_paise, image_url, sort_order
     FROM product_variants
     WHERE is_active = 1
     ORDER BY sort_order ASC, id ASC`
  ).all();

  const tiersRes = await env.DB.prepare(
    `SELECT id, tier_name, min_weight_kg, max_weight_kg, rate_per_kg_paise
     FROM pricing_tiers
     WHERE is_active = 1
     ORDER BY min_weight_kg ASC`
  ).all();

  const zonesRes = await env.DB.prepare(
    `SELECT id, zone_code, label_ta, label_en, min_weight_kg, max_weight_kg,
            flat_fee_paise, per_kg_fee_paise, fee_note_ta, fee_note_en
     FROM delivery_zones
     WHERE is_active = 1
     ORDER BY id ASC`
  ).all();

  const enforceRow = await env.DB.prepare(
    "SELECT setting_value FROM site_settings WHERE setting_key = 'enforce_inventory_on_order' LIMIT 1"
  ).first();
  const enforceInventory = enforceRow?.setting_value === "1";

  const variantsByProduct = new Map();
  for (const v of variantsRes.results || []) {
    if (!variantsByProduct.has(v.product_id)) variantsByProduct.set(v.product_id, []);
    variantsByProduct.get(v.product_id).push({
      id: v.id,
      sku: v.sku,
      label_ta: v.label_ta,
      label_en: v.label_en,
      weight_kg: v.weight_kg,
      base_price_paise: v.base_price_paise,
      price_inr: v.base_price_paise / 100,
      image_url: v.image_url
    });
  }

  const products = (productsRes.results || []).map((p) => ({
    ...p,
    // When inventory enforcement is off (stock not yet entered), treat active products as available
    in_stock: enforceInventory ? p.stock_kg > 0 : true,
    variants: variantsByProduct.get(p.id) || []
  }));

  return jsonResponse(
    request,
    env,
    {
      ok: true,
      enforce_inventory: enforceInventory,
      products,
      pricing_tiers: (tiersRes.results || []).map((t) => ({
        ...t,
        rate_per_kg_inr: t.rate_per_kg_paise / 100
      })),
      delivery_zones: zonesRes.results || []
    },
    200,
    { "Cache-Control": "public, max-age=60, s-maxage=300" }
  );
}

export async function handlePublicTestimonials(request, env) {
  // ONLY verified testimonials with explicit customer consent may be served publicly
  const res = await env.DB.prepare(
    `SELECT id, customer_name, customer_role, city, quote_ta, quote_en
     FROM testimonials
     WHERE is_verified = 1 AND consent_obtained = 1
     ORDER BY id DESC
     LIMIT 12`
  ).all();
  return jsonResponse(
    request,
    env,
    { ok: true, testimonials: res.results || [] },
    200,
    { "Cache-Control": "public, max-age=300" }
  );
}

export async function handlePublicBlogList(request, env) {
  const url = new URL(request.url);
  const lang = url.searchParams.get("lang");
  let stmt;
  if (lang === "en" || lang === "ta") {
    stmt = env.DB.prepare(
      `SELECT slug, lang, title, meta_description, excerpt, category, author_name, published_at, updated_at
       FROM blog_posts
       WHERE is_published = 1 AND lang = ?
       ORDER BY published_at DESC, id DESC
       LIMIT 50`
    ).bind(lang);
  } else {
    stmt = env.DB.prepare(
      `SELECT slug, lang, title, meta_description, excerpt, category, author_name, published_at, updated_at
       FROM blog_posts
       WHERE is_published = 1
       ORDER BY published_at DESC, id DESC
       LIMIT 50`
    );
  }
  const res = await stmt.all();
  return jsonResponse(
    request,
    env,
    { ok: true, posts: res.results || [] },
    200,
    { "Cache-Control": "public, max-age=120, s-maxage=600" }
  );
}

export async function handlePublicBlogPost(request, env, rawSlug) {
  const slug = normalizeSlug(rawSlug);
  if (!slug) return errorResponse(request, env, "Invalid article slug.", 400, "INVALID_SLUG");
  const post = await env.DB.prepare(
    `SELECT slug, lang, title, meta_description, excerpt, content_markdown, category, author_name, published_at, updated_at
     FROM blog_posts
     WHERE slug = ? AND is_published = 1
     LIMIT 1`
  )
    .bind(slug)
    .first();
  if (!post) return errorResponse(request, env, "Article not found.", 404, "NOT_FOUND");
  return jsonResponse(
    request,
    env,
    { ok: true, post },
    200,
    { "Cache-Control": "public, max-age=120, s-maxage=600" }
  );
}

export async function handleQuoteCart(request, env) {
  const limit = await checkRateLimit(env, request, "quote", 40, 60);
  if (!limit.allowed) return errorResponse(request, env, "Too many requests. Please slow down.", 429, "RATE_LIMITED");

  let body;
  try {
    body = await readJsonBody(request, 16384);
  } catch (err) {
    return mapBodyError(request, env, err);
  }

  const zoneCode = cleanText(body.deliveryZoneCode || "", 40);
  const data = await loadPricingContext(env, zoneCode || "farm_pickup");
  const quote = computeOrderQuote({
    requestedItems: body.items,
    dbVariants: data.variants,
    dbTiers: data.tiers,
    dbZone: zoneCode ? data.zone : null,
    minOrderWeightKg: data.minOrderWeightKg,
    enforceZoneBounds: Boolean(zoneCode && data.zone)
  });

  if (!quote.ok) {
    return errorResponse(request, env, quote.message, 400, quote.code);
  }

  return jsonResponse(request, env, {
    ok: true,
    quote: formatPublicQuote(quote, zoneCode ? data.zone : null)
  });
}

async function loadPricingContext(env, zoneCode) {
  const variantsRes = await env.DB.prepare(
    `SELECT v.id, v.product_id, v.label_en, v.weight_kg, v.base_price_paise,
            p.name_ta AS product_name_ta, p.name_en AS product_name_en,
            p.unit_cost_paise, p.stock_kg
     FROM product_variants v
     JOIN products p ON p.id = v.product_id
     WHERE v.is_active = 1 AND p.is_active = 1`
  ).all();

  const tiersRes = await env.DB.prepare(
    "SELECT tier_name, min_weight_kg, max_weight_kg, rate_per_kg_paise FROM pricing_tiers WHERE is_active = 1"
  ).all();

  const zone = zoneCode
    ? await env.DB.prepare("SELECT * FROM delivery_zones WHERE zone_code = ? AND is_active = 1 LIMIT 1")
        .bind(zoneCode)
        .first()
    : null;

  const moqRow = await env.DB.prepare(
    "SELECT setting_value FROM site_settings WHERE setting_key = 'min_order_weight_kg' LIMIT 1"
  ).first();

  const enforceRow = await env.DB.prepare(
    "SELECT setting_value FROM site_settings WHERE setting_key = 'enforce_inventory_on_order' LIMIT 1"
  ).first();

  return {
    variants: variantsRes.results || [],
    tiers: tiersRes.results || [],
    zone: zone || null,
    minOrderWeightKg: moqRow ? Math.max(1, Number(moqRow.setting_value) || 5) : 5,
    enforceInventory: enforceRow?.setting_value === "1"
  };
}

function formatPublicQuote(quote, zone) {
  return {
    total_weight_kg: quote.totalWeightKg,
    tier_name: quote.tierName,
    applied_rate_per_kg_inr: quote.appliedRatePerKgPaise / 100,
    base_subtotal_inr: quote.baseSubtotalPaise / 100,
    discount_inr: quote.discountPaise / 100,
    subtotal_inr: quote.subtotalPaise / 100,
    delivery_fee_inr: quote.deliveryFeePaise / 100,
    total_inr: quote.totalPaise / 100,
    customer_type: quote.customerType,
    delivery_zone: zone
      ? { zone_code: zone.zone_code, label_en: zone.label_en, label_ta: zone.label_ta, fee_note_en: zone.fee_note_en, fee_note_ta: zone.fee_note_ta }
      : null,
    items: quote.items.map((i) => ({
      product_id: i.productId,
      variant_id: i.variantId,
      product_name_en: i.productNameEn,
      product_name_ta: i.productNameTa,
      variant_label_en: i.variantLabelEn,
      quantity: i.quantity,
      line_weight_kg: i.lineWeightKg,
      base_unit_price_inr: i.baseUnitPricePaise / 100,
      applied_unit_price_inr: i.appliedUnitPricePaise / 100,
      line_total_inr: i.lineTotalPaise / 100
    }))
  };
}

function formatDuplicateOrder(existing) {
  return {
    order_ref: existing.order_ref,
    status: existing.status,
    total_weight_kg: existing.total_weight_kg,
    applied_rate_per_kg_inr: existing.applied_rate_per_kg_paise / 100,
    discount_inr: existing.discount_paise / 100,
    subtotal_inr: existing.subtotal_paise / 100,
    delivery_fee_inr: existing.delivery_fee_paise / 100,
    total_inr: existing.total_paise / 100,
    created_at: existing.created_at
  };
}

export async function handleCreateOrder(request, env) {
  const limit = await checkRateLimit(env, request, "create_order", 10, 600);
  if (!limit.allowed) {
    return errorResponse(request, env, "Too many order attempts. Please wait a few minutes.", 429, "RATE_LIMITED");
  }

  let body;
  try {
    body = await readJsonBody(request, 32768);
  } catch (err) {
    return mapBodyError(request, env, err);
  }

  // Honeypot spam trap
  if (body.company && String(body.company).trim() !== "") {
    return errorResponse(request, env, "Submission rejected.", 400, "BOT_DETECTED");
  }

  // Optional server-side reCAPTCHA v3 verification when RECAPTCHA_SECRET_KEY is configured
  const captcha = await verifyRecaptchaIfConfigured(body.recaptchaToken, env);
  if (!captcha.ok) {
    return errorResponse(request, env, "Bot verification failed. Please retry.", 403, "RECAPTCHA_FAILED");
  }

  const headerIdemp = request.headers.get("Idempotency-Key") || body.idempotencyKey || "";
  const idempotencyKey = cleanText(headerIdemp, 100);
  if (idempotencyKey.length < 16) {
    return errorResponse(request, env, "Missing valid idempotency key.", 400, "MISSING_IDEMPOTENCY_KEY");
  }

  // Check duplicate submission first
  const existing = await env.DB.prepare(
    `SELECT order_ref, status, total_paise, total_weight_kg, discount_paise, subtotal_paise,
            delivery_fee_paise, applied_rate_per_kg_paise, created_at
     FROM orders WHERE idempotency_key = ? LIMIT 1`
  )
    .bind(idempotencyKey)
    .first();

  if (existing) {
    return jsonResponse(request, env, {
      ok: true,
      duplicate: true,
      order: formatDuplicateOrder(existing)
    });
  }

  const customerName = cleanText(body.customerName, 120);
  const customerPhone = normalizeIndianPhone(body.customerPhone);
  const customerEmail = normalizeEmail(body.customerEmail || "");
  const deliveryAddress = cleanText(body.deliveryAddress, 500);
  const pincode = normalizePincode(body.pincode);
  const zoneCode = cleanText(body.deliveryZoneCode || "lorry_parcel", 40);
  const paymentMethod = ["cod", "direct_pickup", "bank_transfer"].includes(body.paymentMethod)
    ? body.paymentMethod
    : "cod";
  const businessName = cleanText(body.businessName || "", 120);
  const notes = cleanText(body.notes || "", 300);
  const consentMarketing = body.consentMarketing ? 1 : 0;

  if (customerName.length < 2) return errorResponse(request, env, "Please enter a valid customer name.", 400, "INVALID_NAME");
  if (!customerPhone) return errorResponse(request, env, "Please enter a valid 10-digit Indian mobile number.", 400, "INVALID_PHONE");
  if (customerEmail === null) return errorResponse(request, env, "Please enter a valid email address.", 400, "INVALID_EMAIL");
  if (deliveryAddress.length < 10) return errorResponse(request, env, "Please enter a complete delivery address.", 400, "INVALID_ADDRESS");
  if (!pincode) return errorResponse(request, env, "Please enter a valid 6-digit Indian PIN code.", 400, "INVALID_PINCODE");

  const ctx = await loadPricingContext(env, zoneCode);
  if (!ctx.zone) {
    return errorResponse(request, env, "Selected delivery method is invalid.", 400, "INVALID_DELIVERY_ZONE");
  }

  const quote = computeOrderQuote({
    requestedItems: body.items,
    dbVariants: ctx.variants,
    dbTiers: ctx.tiers,
    dbZone: ctx.zone,
    minOrderWeightKg: ctx.minOrderWeightKg,
    enforceZoneBounds: true
  });
  if (!quote.ok) return errorResponse(request, env, quote.message, 400, quote.code);

  const nowIso = new Date().toISOString();
  const neededByProduct = new Map();
  if (ctx.enforceInventory) {
    for (const item of quote.items) {
      neededByProduct.set(item.productId, Number(((neededByProduct.get(item.productId) || 0) + item.lineWeightKg).toFixed(3)));
    }
    // Atomic conditional stock reservation to prevent race-condition overselling
    const reserved = [];
    for (const [productId, needed] of neededByProduct.entries()) {
      const upd = await env.DB.prepare(
        "UPDATE products SET stock_kg = ROUND(stock_kg - ?, 3), updated_at = ? WHERE id = ? AND stock_kg >= ?"
      )
        .bind(needed, nowIso, productId, needed)
        .run();
      if (!upd.meta?.changes) {
        // Roll back previously reserved rows
        for (const prev of reserved) {
          await env.DB.prepare(
            "UPDATE products SET stock_kg = ROUND(stock_kg + ?, 3), updated_at = ? WHERE id = ?"
          )
            .bind(prev.needed, nowIso, prev.productId)
            .run()
            .catch(() => {});
        }
        const p = quote.items.find((i) => i.productId === productId);
        return errorResponse(
          request,
          env,
          `Insufficient stock for ${p?.productNameEn || "selected product"}.`,
          409,
          "INSUFFICIENT_STOCK"
        );
      }
      reserved.push({ productId, needed });
    }
  }

  // Upsert customer record
  const existingCustomer = await env.DB.prepare("SELECT id, customer_type FROM customers WHERE phone = ? LIMIT 1")
    .bind(customerPhone)
    .first();

  let customerId;
  const effectiveType =
    businessName || quote.customerType === "wholesale" || existingCustomer?.customer_type === "wholesale"
      ? "wholesale"
      : "retail";

  const orderRef = generateOrderRef();
  let orderId;

  try {
    if (existingCustomer) {
      customerId = existingCustomer.id;
      await env.DB.prepare(
        `UPDATE customers
         SET full_name = ?, email = COALESCE(NULLIF(?, ''), email),
             customer_type = ?, business_name = COALESCE(NULLIF(?, ''), business_name),
             default_address = ?, pincode = ?, total_orders = total_orders + 1,
             total_spent_paise = total_spent_paise + ?, consent_marketing = MAX(consent_marketing, ?),
             updated_at = ?
         WHERE id = ?`
      )
        .bind(
          customerName,
          customerEmail || "",
          effectiveType,
          businessName,
          deliveryAddress,
          pincode,
          quote.totalPaise,
          consentMarketing,
          nowIso,
          customerId
        )
        .run();
    } else {
      const ins = await env.DB.prepare(
        `INSERT INTO customers (full_name, phone, email, customer_type, business_name, default_address, pincode, total_orders, total_spent_paise, consent_marketing, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`
      )
        .bind(
          customerName,
          customerPhone,
          customerEmail || null,
          effectiveType,
          businessName || null,
          deliveryAddress,
          pincode,
          quote.totalPaise,
          consentMarketing,
          nowIso,
          nowIso
        )
        .run();
      customerId = ins.meta.last_row_id;
    }

    const orderInsert = await env.DB.prepare(
      `INSERT INTO orders (
         order_ref, idempotency_key, customer_id, customer_type, customer_name, customer_phone, customer_email,
         delivery_address, pincode, delivery_zone_code, delivery_method_label, payment_method, status,
         total_weight_kg, applied_rate_per_kg_paise, base_subtotal_paise, discount_paise, subtotal_paise,
         delivery_fee_paise, total_paise, estimated_cost_paise, utm_source, utm_medium, utm_campaign, notes, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        orderRef,
        idempotencyKey,
        customerId,
        effectiveType,
        customerName,
        customerPhone,
        customerEmail || null,
        deliveryAddress,
        pincode,
        ctx.zone.zone_code,
        ctx.zone.label_en,
        paymentMethod,
        quote.totalWeightKg,
        quote.appliedRatePerKgPaise,
        quote.baseSubtotalPaise,
        quote.discountPaise,
        quote.subtotalPaise,
        quote.deliveryFeePaise,
        quote.totalPaise,
        quote.estimatedCostPaise,
        cleanText(body.utm?.source || "", 80) || null,
        cleanText(body.utm?.medium || "", 80) || null,
        cleanText(body.utm?.campaign || "", 100) || null,
        notes || null,
        nowIso,
        nowIso
      )
      .run();

    orderId = orderInsert.meta.last_row_id;
  } catch (err) {
    // Release reserved inventory on error
    if (ctx.enforceInventory) {
      for (const [productId, needed] of neededByProduct.entries()) {
        await env.DB.prepare(
          "UPDATE products SET stock_kg = ROUND(stock_kg + ?, 3), updated_at = ? WHERE id = ?"
        )
          .bind(needed, nowIso, productId)
          .run()
          .catch(() => {});
      }
    }
    // Gracefully handle concurrent duplicate idempotency_key inserts
    if (String(err?.message || "").includes("UNIQUE") && String(err?.message || "").includes("idempotency_key")) {
      const dup = await env.DB.prepare(
        `SELECT order_ref, status, total_paise, total_weight_kg, discount_paise, subtotal_paise,
                delivery_fee_paise, applied_rate_per_kg_paise, created_at
         FROM orders WHERE idempotency_key = ? LIMIT 1`
      )
        .bind(idempotencyKey)
        .first();
      if (dup) {
        return jsonResponse(request, env, { ok: true, duplicate: true, order: formatDuplicateOrder(dup) });
      }
    }
    throw err;
  }

  // Insert order items, inventory ledger entries & initial history via batch
  const stmts = [];
  for (const item of quote.items) {
    stmts.push(
      env.DB.prepare(
        `INSERT INTO order_items (
           order_id, product_id, variant_id, product_name_en, product_name_ta, variant_label_en,
           unit_weight_kg, quantity, line_weight_kg, base_unit_price_paise, applied_unit_price_paise,
           line_total_paise, unit_cost_paise
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        orderId,
        item.productId,
        item.variantId,
        item.productNameEn,
        item.productNameTa,
        item.variantLabelEn,
        item.unitWeightKg,
        item.quantity,
        item.lineWeightKg,
        item.baseUnitPricePaise,
        item.appliedUnitPricePaise,
        item.lineTotalPaise,
        item.unitCostPaise
      )
    );
  }

  if (ctx.enforceInventory) {
    for (const [productId, needed] of neededByProduct.entries()) {
      stmts.push(
        env.DB.prepare(
          `INSERT INTO inventory_transactions (product_id, change_kg, reason, reference_order_ref, note)
           VALUES (?, ?, 'order_placed', ?, 'Auto-deducted on order creation')`
        ).bind(productId, -needed, orderRef)
      );
    }
  }

  stmts.push(
    env.DB.prepare(
      `INSERT INTO order_status_history (order_id, from_status, to_status, note)
       VALUES (?, NULL, 'pending', 'Order created online')`
    ).bind(orderId)
  );

  await env.DB.batch(stmts);
  await writeAuditLog(env, request, {
    action: "order_created",
    entityType: "order",
    entityId: orderRef,
    summary: `New ${effectiveType} order ${orderRef} (${quote.totalWeightKg} kg, INR ${quote.totalPaise / 100})`
  });

  // Optional Meta Conversions API purchase event (non-blocking)
  if (env.META_PIXEL_ID && env.META_CAPI_ACCESS_TOKEN) {
    forwardMetaCapiEvent(env, {
      eventName: "Purchase",
      eventId: orderRef,
      valueInr: quote.totalPaise / 100,
      phone: customerPhone,
      email: customerEmail || ""
    }).catch(() => {});
  }

  return jsonResponse(
    request,
    env,
    {
      ok: true,
      duplicate: false,
      order: {
        order_ref: orderRef,
        status: "pending",
        payment_method: paymentMethod,
        created_at: nowIso,
        ...formatPublicQuote(quote, ctx.zone)
      }
    },
    201
  );
}

/**
 * Secure order tracking: requires BOTH order_ref AND customer_phone to prevent enumeration.
 */
export async function handleTrackOrder(request, env) {
  const limit = await checkRateLimit(env, request, "track_order", 20, 300);
  if (!limit.allowed) return errorResponse(request, env, "Too many lookup attempts.", 429, "RATE_LIMITED");

  const url = new URL(request.url);
  const orderRef = cleanText(url.searchParams.get("ref") || "", 40).toUpperCase();
  const phone = normalizeIndianPhone(url.searchParams.get("phone") || "");

  if (!/^JTZ-[0-9]{8}-[A-Z0-9]{4,6}$/.test(orderRef) || !phone) {
    return errorResponse(request, env, "Enter a valid Order ID and the 10-digit mobile number used for the order.", 400, "INVALID_LOOKUP");
  }

  const order = await env.DB.prepare(
    `SELECT id, order_ref, status, payment_method, payment_status, delivery_method_label,
            total_weight_kg, applied_rate_per_kg_paise, discount_paise, subtotal_paise,
            delivery_fee_paise, total_paise, tracking_note, lr_or_post_ref, created_at, updated_at
     FROM orders
     WHERE order_ref = ? AND customer_phone = ?
     LIMIT 1`
  )
    .bind(orderRef, phone)
    .first();

  if (!order) {
    return errorResponse(request, env, "No matching order found. Please verify your Order ID and mobile number.", 404, "ORDER_NOT_FOUND");
  }

  const itemsRes = await env.DB.prepare(
    `SELECT product_name_en, product_name_ta, variant_label_en, quantity, line_weight_kg, applied_unit_price_paise, line_total_paise
     FROM order_items WHERE order_id = ?`
  )
    .bind(order.id)
    .all();

  const historyRes = await env.DB.prepare(
    `SELECT to_status, note, created_at
     FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC`
  )
    .bind(order.id)
    .all();

  return jsonResponse(request, env, {
    ok: true,
    order: {
      order_ref: order.order_ref,
      status: order.status,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      delivery_method_label: order.delivery_method_label,
      total_weight_kg: order.total_weight_kg,
      applied_rate_per_kg_inr: order.applied_rate_per_kg_paise / 100,
      discount_inr: order.discount_paise / 100,
      subtotal_inr: order.subtotal_paise / 100,
      delivery_fee_inr: order.delivery_fee_paise / 100,
      total_inr: order.total_paise / 100,
      tracking_note: order.tracking_note,
      lr_or_post_ref: order.lr_or_post_ref,
      created_at: order.created_at,
      updated_at: order.updated_at,
      items: (itemsRes.results || []).map((i) => ({
        ...i,
        applied_unit_price_inr: i.applied_unit_price_paise / 100,
        line_total_inr: i.line_total_paise / 100
      })),
      history: historyRes.results || []
    }
  });
}

export async function handleCreateEnquiry(request, env) {
  const limit = await checkRateLimit(env, request, "enquiry", 8, 600);
  if (!limit.allowed) return errorResponse(request, env, "Too many enquiries sent. Please try again later.", 429, "RATE_LIMITED");

  let body;
  try {
    body = await readJsonBody(request, 16384);
  } catch (err) {
    return mapBodyError(request, env, err);
  }

  if (body.company && String(body.company).trim() !== "") {
    return errorResponse(request, env, "Submission rejected.", 400, "BOT_DETECTED");
  }

  const captcha = await verifyRecaptchaIfConfigured(body.recaptchaToken, env);
  if (!captcha.ok) {
    return errorResponse(request, env, "Bot verification failed. Please retry.", 403, "RECAPTCHA_FAILED");
  }

  const inquiryType = ["general", "wholesale", "sample", "callback"].includes(body.inquiryType)
    ? body.inquiryType
    : "general";
  const name = cleanText(body.name, 120);
  const phone = normalizeIndianPhone(body.phone);
  const email = normalizeEmail(body.email || "");
  const businessType = cleanText(body.businessType || "", 80);
  const locationCity = cleanText(body.locationCity || "", 100);
  const requiredQtyKg = body.requiredQtyKg ? Number(body.requiredQtyKg) : null;
  const message = cleanText(body.message, 1500);

  if (name.length < 2) return errorResponse(request, env, "Please enter a valid name.", 400, "INVALID_NAME");
  if (!phone) return errorResponse(request, env, "Please enter a valid 10-digit mobile number.", 400, "INVALID_PHONE");
  if (email === null) return errorResponse(request, env, "Please enter a valid email address.", 400, "INVALID_EMAIL");
  if (message.length < 10) return errorResponse(request, env, "Message must be at least 10 characters.", 400, "INVALID_MESSAGE");

  const ins = await env.DB.prepare(
    `INSERT INTO enquiries (
       inquiry_type, name, phone, email, business_type, location_city, required_qty_kg, message,
       utm_source, utm_medium, utm_campaign
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      inquiryType,
      name,
      phone,
      email || null,
      businessType || null,
      locationCity || null,
      Number.isFinite(requiredQtyKg) && requiredQtyKg > 0 ? requiredQtyKg : null,
      message,
      cleanText(body.utm?.source || "", 80) || null,
      cleanText(body.utm?.medium || "", 80) || null,
      cleanText(body.utm?.campaign || "", 100) || null
    )
    .run();

  await writeAuditLog(env, request, {
    action: "enquiry_created",
    entityType: "enquiry",
    entityId: ins.meta.last_row_id,
    summary: `New ${inquiryType} enquiry submitted`
  });

  return jsonResponse(request, env, { ok: true, id: ins.meta.last_row_id }, 201);
}

export async function handleNewsletterSubscribe(request, env) {
  const limit = await checkRateLimit(env, request, "newsletter", 10, 600);
  if (!limit.allowed) return errorResponse(request, env, "Too many requests.", 429, "RATE_LIMITED");

  let body;
  try {
    body = await readJsonBody(request, 4096);
  } catch (err) {
    return mapBodyError(request, env, err);
  }
  if (body.company && String(body.company).trim() !== "") {
    return errorResponse(request, env, "Submission rejected.", 400, "BOT_DETECTED");
  }
  const email = normalizeEmail(body.email || "");
  if (!email) return errorResponse(request, env, "Please enter a valid email address.", 400, "INVALID_EMAIL");
  if (!body.consent) return errorResponse(request, env, "Consent is required to subscribe.", 400, "CONSENT_REQUIRED");

  await env.DB.prepare(
    `INSERT OR IGNORE INTO newsletter_subscribers (email, source_page, consent_given)
     VALUES (?, ?, 1)`
  )
    .bind(email, cleanText(body.sourcePage || "/", 120))
    .run();

  return jsonResponse(request, env, { ok: true }, 201);
}

async function forwardMetaCapiEvent(env, { eventName, eventId, valueInr, phone, email }) {
  const userData = {};
  if (phone) userData.ph = [await sha256Hex("91" + phone)];
  if (email) userData.em = [await sha256Hex(email.toLowerCase().trim())];

  await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(env.META_PIXEL_ID)}/events?access_token=${encodeURIComponent(env.META_CAPI_ACCESS_TOKEN)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: [
          {
            event_name: eventName,
            event_time: Math.floor(Date.now() / 1000),
            event_id: eventId,
            action_source: "website",
            user_data: userData,
            custom_data: { currency: "INR", value: valueInr }
          }
        ]
      })
    }
  );
}
