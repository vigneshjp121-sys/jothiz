/**
 * Automated unit tests for JOTHIZ server-side pricing, validation & auth crypto.
 * Run with Node 18+: node --test tests/worker-logic.test.mjs
 */
import assert from "node:assert/strict";
import test from "node:test";
import { computeOrderQuote } from "../worker/src/lib/pricing.js";
import { normalizeIndianPhone, normalizePincode, cleanText, normalizeEmail } from "../worker/src/lib/validate.js";
import { hashPassword, verifyPassword } from "../worker/src/lib/auth.js";
import { timingSafeEqual } from "../worker/src/lib/crypto.js";
import { escapeCsvCell } from "../worker/src/lib/response.js";

const mockTiers = [
  { tier_name: "Retail 5-9 kg", min_weight_kg: 5, max_weight_kg: 9.999, rate_per_kg_paise: 7500 },
  { tier_name: "Starter 10-29 kg", min_weight_kg: 10, max_weight_kg: 29.999, rate_per_kg_paise: 7000 },
  { tier_name: "Commercial 30-49 kg", min_weight_kg: 30, max_weight_kg: 49.999, rate_per_kg_paise: 6500 },
  { tier_name: "Farm Sack 50-99 kg", min_weight_kg: 50, max_weight_kg: 99.999, rate_per_kg_paise: 6300 },
  { tier_name: "Mega Bulk 100 kg+", min_weight_kg: 100, max_weight_kg: null, rate_per_kg_paise: 6200 }
];

const mockVariants = [
  { id: 1, product_id: 1, product_name_ta: "1kg", product_name_en: "1kg Pouch", label_en: "5 kg", weight_kg: 5, base_price_paise: 37500, unit_cost_paise: 5000, stock_kg: 500 },
  { id: 2, product_id: 2, product_name_ta: "10kg", product_name_en: "10kg Pack", label_en: "10 kg", weight_kg: 10, base_price_paise: 70000, unit_cost_paise: 5000, stock_kg: 500 },
  { id: 3, product_id: 3, product_name_ta: "50kg", product_name_en: "50kg Sack", label_en: "50 kg", weight_kg: 50, base_price_paise: 315000, unit_cost_paise: 5000, stock_kg: 500 }
];

test("pricing: 5x 10kg packs automatically unlocks 50kg tier (₹63/kg = ₹3,150)", () => {
  const quote = computeOrderQuote({
    requestedItems: [{ variantId: 2, quantity: 5 }],
    dbVariants: mockVariants,
    dbTiers: mockTiers,
    dbZone: { flat_fee_paise: 0, per_kg_fee_paise: 0 },
    minOrderWeightKg: 5
  });
  assert.equal(quote.ok, true);
  assert.equal(quote.totalWeightKg, 50);
  assert.equal(quote.appliedRatePerKgPaise, 6300);
  assert.equal(quote.baseSubtotalPaise, 350000);
  assert.equal(quote.subtotalPaise, 315000);
  assert.equal(quote.discountPaise, 35000);
  assert.equal(quote.customerType, "wholesale");
});

test("pricing: rejects tampered/invalid variant IDs and quantities", () => {
  const badVar = computeOrderQuote({
    requestedItems: [{ variantId: 999, quantity: 1, price: 1 }],
    dbVariants: mockVariants,
    dbTiers: mockTiers,
    dbZone: null
  });
  assert.equal(badVar.ok, false);
  assert.equal(badVar.code, "INVALID_VARIANT");

  const badQty = computeOrderQuote({
    requestedItems: [{ variantId: 1, quantity: 0 }],
    dbVariants: mockVariants,
    dbTiers: mockTiers,
    dbZone: null
  });
  assert.equal(badQty.ok, false);
  assert.equal(badQty.code, "INVALID_QUANTITY");
});

test("pricing: ignores any client-supplied price fields", () => {
  const quote = computeOrderQuote({
    requestedItems: [{ variantId: 3, quantity: 2, price: 1, total: 1 }],
    dbVariants: mockVariants,
    dbTiers: mockTiers,
    dbZone: { flat_fee_paise: 5000, per_kg_fee_paise: 0 }
  });
  assert.equal(quote.ok, true);
  assert.equal(quote.totalWeightKg, 100);
  assert.equal(quote.subtotalPaise, 620000);
  assert.equal(quote.deliveryFeePaise, 5000);
  assert.equal(quote.totalPaise, 625000);
});

test("validation: Indian phone, PIN, email & XSS stripping", () => {
  assert.equal(normalizeIndianPhone("+91 88386-62641"), "8838662641");
  assert.equal(normalizeIndianPhone("1234567890"), "");
  assert.equal(normalizePincode("638455"), "638455");
  assert.equal(normalizePincode("012345"), "");
  assert.equal(normalizeEmail("User@Example.COM "), "user@example.com");
  assert.equal(normalizeEmail("bad-email"), null);
  assert.equal(cleanText("<script>alert(1)</script>Hello"), "scriptalert(1)/scriptHello");
});

test("auth: PBKDF2 hash and verify roundtrip", async () => {
  const hash = await hashPassword("StrongJothiz!2026");
  assert.equal(await verifyPassword("StrongJothiz!2026", hash), true);
  assert.equal(await verifyPassword("WrongPassword!2026", hash), false);
  assert.equal(timingSafeEqual("abc", "abc"), true);
  assert.equal(timingSafeEqual("abc", "abd"), false);
});

test("csv: neutralizes formula injection", () => {
  assert.equal(escapeCsvCell("=CMD|' /C calc'!A0"), `"'=CMD|' /C calc'!A0"`);
  assert.equal(escapeCsvCell("Normal, \"Name\""), `"Normal, ""Name"""`);
});
