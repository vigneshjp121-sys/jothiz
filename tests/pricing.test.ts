import { describe, expect, it } from "vitest";
import { calculateCartSummary, isZoneEligible } from "@/lib/pricing";
import { FALLBACK_DELIVERY_ZONES, FALLBACK_PRICING_TIERS, FALLBACK_PRODUCTS } from "@/lib/catalog-fallback";
import { checkoutSchema, enquirySchema, trackOrderSchema } from "@/lib/schemas";

describe("Frontend pricing mirror", () => {
  it("applies 50 kg tier (₹63/kg = ₹3,150) for 5 × 10 kg starter packs", () => {
    const summary = calculateCartSummary(
      [{ variantId: 6, qty: 5 }],
      FALLBACK_PRODUCTS,
      FALLBACK_PRICING_TIERS
    );
    expect(summary.totalWeightKg).toBe(50);
    expect(summary.tier?.rate_per_kg_inr).toBe(63);
    expect(summary.baseSubtotal).toBe(3500);
    expect(summary.discount).toBe(350);
    expect(summary.subtotal).toBe(3150);
    expect(summary.meetsMoq).toBe(true);
  });

  it("blocks orders below 5 kg MOQ", () => {
    const summary = calculateCartSummary([], FALLBACK_PRODUCTS, FALLBACK_PRICING_TIERS);
    expect(summary.meetsMoq).toBe(false);
  });

  it("enforces delivery zone min/max weight bounds", () => {
    const indiaPost = FALLBACK_DELIVERY_ZONES.find((z) => z.zone_code === "india_post")!;
    const lorry = FALLBACK_DELIVERY_ZONES.find((z) => z.zone_code === "lorry_parcel")!;
    expect(isZoneEligible(indiaPost, 10)).toBe(true);
    expect(isZoneEligible(indiaPost, 30)).toBe(false);
    expect(isZoneEligible(lorry, 10)).toBe(false);
    expect(isZoneEligible(lorry, 30)).toBe(true);
  });
});

describe("Zod validation schemas", () => {
  it("accepts valid Indian phone & PIN in checkoutSchema", () => {
    const res = checkoutSchema.safeParse({
      customerName: "Jaganathan",
      customerPhone: "+91 88386-62641",
      deliveryAddress: "1A Annamar Koil Street, Bommanpatti",
      pincode: "638455",
      deliveryZoneCode: "farm_pickup",
      paymentMethod: "cod"
    });
    expect(res.success).toBe(true);
  });

  it("rejects invalid Order ID format in trackOrderSchema", () => {
    const res = trackOrderSchema.safeParse({
      orderRef: "INVALID",
      phone: "8838662641"
    });
    expect(res.success).toBe(false);
  });

  it("rejects short enquiry message", () => {
    const res = enquirySchema.safeParse({
      inquiryType: "wholesale",
      name: "Buyer",
      phone: "8838662641",
      message: "hi"
    });
    expect(res.success).toBe(false);
  });
});
