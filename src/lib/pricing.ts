import type {
  CartItem,
  CartLineSummary,
  CartSummary,
  DeliveryZone,
  PricingTier,
  Product,
  ProductVariant
} from "@/types";
import { SITE_CONFIG } from "./config";

export function resolveTier(
  totalWeightKg: number,
  tiers: PricingTier[]
): PricingTier | null {
  const sorted = [...tiers].sort((a, b) => b.min_weight_kg - a.min_weight_kg);
  const w = Number(totalWeightKg.toFixed(3));
  for (const tier of sorted) {
    if (
      w >= tier.min_weight_kg &&
      (tier.max_weight_kg === null || tier.max_weight_kg === undefined || w <= tier.max_weight_kg)
    ) {
      return tier;
    }
  }
  return null;
}

export function findVariantInProducts(
  products: Product[],
  variantId: number
): { product: Product; variant: ProductVariant } | null {
  for (const p of products) {
    const v = p.variants.find((x) => Number(x.id) === Number(variantId));
    if (v) return { product: p, variant: v };
  }
  return null;
}

export function calculateDeliveryFeeEstimate(
  zone: DeliveryZone | undefined,
  totalWeightKg: number
): number {
  if (!zone) return 0;
  const flat = zone.flat_fee_inr ?? (zone.flat_fee_paise ? zone.flat_fee_paise / 100 : 0);
  const perKg = zone.per_kg_fee_inr ?? (zone.per_kg_fee_paise ? zone.per_kg_fee_paise / 100 : 0);
  return Math.max(0, Math.round(flat + perKg * totalWeightKg));
}

export function isZoneEligible(zone: DeliveryZone, totalWeightKg: number): boolean {
  if (totalWeightKg < zone.min_weight_kg) return false;
  if (zone.max_weight_kg !== null && zone.max_weight_kg !== undefined && totalWeightKg > zone.max_weight_kg) {
    return false;
  }
  return true;
}

/**
 * Client-side UX preview mirroring `worker/src/lib/pricing.js`.
 * Server ALWAYS recomputes authoritative totals on order submission.
 */
export function calculateCartSummary(
  cart: CartItem[],
  products: Product[],
  tiers: PricingTier[],
  minOrderWeightKg = SITE_CONFIG.minOrderWeightKg
): CartSummary {
  let totalWeightKg = 0;
  let baseSubtotal = 0;
  let totalItems = 0;
  const drafts: Array<{
    product: Product;
    variant: ProductVariant;
    qty: number;
    lineWeight: number;
    baseUnit: number;
  }> = [];

  for (const item of cart) {
    const found = findVariantInProducts(products, item.variantId);
    if (!found) continue;
    const lineWeight = Number((found.variant.weight_kg * item.qty).toFixed(3));
    const baseUnit = Number(found.variant.price_inr);
    totalWeightKg = Number((totalWeightKg + lineWeight).toFixed(3));
    baseSubtotal += baseUnit * item.qty;
    totalItems += item.qty;
    drafts.push({ ...found, qty: item.qty, lineWeight, baseUnit });
  }

  const tier = resolveTier(totalWeightKg, tiers);
  let subtotal = 0;
  const lines: CartLineSummary[] = drafts.map((d) => {
    const appliedUnit = tier
      ? Math.min(d.baseUnit, Math.round(d.variant.weight_kg * tier.rate_per_kg_inr))
      : d.baseUnit;
    const lineTotal = appliedUnit * d.qty;
    subtotal += lineTotal;
    return { ...d, appliedUnit, lineTotal };
  });

  const discount = Math.max(0, baseSubtotal - subtotal);
  return {
    lines,
    totalItems,
    totalWeightKg,
    tier,
    baseSubtotal,
    discount,
    subtotal,
    meetsMoq: totalWeightKg >= minOrderWeightKg
  };
}
