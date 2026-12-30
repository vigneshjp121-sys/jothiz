/**
 * Quick live integration smoke test against local Wrangler Worker + D1.
 * Usage (while wrangler dev --local --port 8787 is running):
 *   node scripts/smoke-test-api.mjs
 */
import assert from "node:assert/strict";

const BASE = "http://127.0.0.1:8787";

async function req(path, opts = {}) {
  const resp = await fetch(`${BASE}${path}`, opts);
  const text = await resp.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-JSON
  }
  return { status: resp.status, headers: resp.headers, json, text };
}

// 1. Health
const health = await req("/api/health");
assert.equal(health.status, 200);
assert.equal(health.json.ok, true);
assert.equal(health.headers.get("x-content-type-options"), "nosniff");
console.log("PASS health + security headers");

// 2. Catalog
const cat = await req("/api/catalog");
assert.equal(cat.status, 200);
assert.ok(cat.json.products.length >= 6);
assert.equal(cat.json.pricing_tiers.length, 5);
console.log(`PASS catalog (${cat.json.products.length} products, ${cat.json.pricing_tiers.length} tiers)`);

// 3. Quote (5x 10kg = 50kg @ Rs 63/kg = Rs 3150)
const quote = await req("/api/cart/quote", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    items: [{ variantId: 6, quantity: 5 }],
    deliveryZoneCode: "lorry_parcel"
  })
});
assert.equal(quote.status, 200);
assert.equal(quote.json.quote.total_weight_kg, 50);
assert.equal(quote.json.quote.applied_rate_per_kg_inr, 63);
assert.equal(quote.json.quote.subtotal_inr, 3150);
assert.equal(quote.json.quote.discount_inr, 350);
console.log("PASS quote 5x10kg -> Rs 3,150 (auto discount Rs 350)");

// 4. Zone bound rejection (5 kg trying lorry_parcel 30 kg+)
const badZone = await req("/api/cart/quote", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    items: [{ variantId: 1, quantity: 1 }],
    deliveryZoneCode: "lorry_parcel"
  })
});
assert.equal(badZone.status, 400);
assert.equal(badZone.json.error.code, "ZONE_MIN_WEIGHT");
console.log("PASS zone min-weight guard rejected 5kg on lorry_parcel");

// 5. Idempotent Order Creation + Duplicate Check
const idemp = "smoke-test-key-" + Date.now();
const orderPayload = {
  idempotencyKey: idemp,
  customerName: "Smoke Test Buyer",
  customerPhone: "9876543210",
  deliveryAddress: "12 Test Street, Erode, Tamil Nadu",
  pincode: "638455",
  deliveryZoneCode: "farm_pickup",
  paymentMethod: "cod",
  items: [{ variantId: 6, quantity: 5, price: 1 }] // tampered price ignored
};
const o1 = await req("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json", "Idempotency-Key": idemp },
  body: JSON.stringify(orderPayload)
});
assert.equal(o1.status, 201);
assert.equal(o1.json.order.total_inr, 3150);
const orderRef = o1.json.order.order_ref;

const o2 = await req("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json", "Idempotency-Key": idemp },
  body: JSON.stringify(orderPayload)
});
assert.equal(o2.status, 200);
assert.equal(o2.json.duplicate, true);
assert.equal(o2.json.order.order_ref, orderRef);
console.log(`PASS idempotent order create (${orderRef}) + price tamper ignored`);

// 6. Track order (right phone vs wrong phone)
const trBad = await req(`/api/orders/track?ref=${orderRef}&phone=9999999999`);
assert.equal(trBad.status, 404);
const trOk = await req(`/api/orders/track?ref=${orderRef}&phone=9876543210`);
assert.equal(trOk.status, 200);
assert.equal(trOk.json.order.order_ref, orderRef);
console.log("PASS track order blocks wrong phone (404) and allows owner (200)");

// 7. Unauthenticated admin access blocked
const admUnauth = await req("/api/admin/orders");
assert.equal(admUnauth.status, 401);
console.log("PASS unauthenticated /api/admin/orders returns 401");

// 8. CSRF Origin check blocks foreign Origin mutation
const csrf = await req("/api/enquiries", {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
  body: JSON.stringify({ name: "x" })
});
assert.equal(csrf.status, 403);
assert.equal(csrf.json.error.code, "CSRF_ORIGIN_DENIED");
console.log("PASS CSRF origin guard blocks evil.example (403)");

// 9. Malformed JSON returns 400 (not 500)
const badJson = await req("/api/cart/quote", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: "{not-json"
});
assert.equal(badJson.status, 400);
console.log("PASS malformed JSON returns 400");

console.log("ALL 9 API INTEGRATION SMOKE CHECKS PASSED!");
