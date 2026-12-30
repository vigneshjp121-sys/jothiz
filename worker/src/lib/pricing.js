/**
 * Server-side pricing engine — SINGLE SOURCE OF TRUTH.
 * Never trusts prices, weights, discounts, or totals sent from the browser.
 */

export function resolveTierRatePerKgPaise(totalWeightKg, activeTiers) {
  // Sort descending by min_weight_kg so the highest eligible tier wins
  const sorted = [...activeTiers].sort((a, b) => b.min_weight_kg - a.min_weight_kg);
  const w = Number(Number(totalWeightKg).toFixed(3));
  for (const tier of sorted) {
    if (
      w >= tier.min_weight_kg &&
      (tier.max_weight_kg === null || tier.max_weight_kg === undefined || w <= tier.max_weight_kg)
    ) {
      return { ratePerKgPaise: tier.rate_per_kg_paise, tierName: tier.tier_name };
    }
  }
  return null;
}

export function calculateDeliveryFeePaise(zone, totalWeightKg) {
  if (!zone) return 0;
  const flat = Number(zone.flat_fee_paise) || 0;
  const perKg = Number(zone.per_kg_fee_paise) || 0;
  return Math.max(0, Math.round(flat + perKg * totalWeightKg));
}

export function validateZoneWeightBounds(zone, totalWeightKg) {
  if (!zone) return { ok: true };
  const minW = zone.min_weight_kg !== null && zone.min_weight_kg !== undefined ? Number(zone.min_weight_kg) : 0;
  const maxW = zone.max_weight_kg !== null && zone.max_weight_kg !== undefined ? Number(zone.max_weight_kg) : null;
  if (totalWeightKg < minW) {
    return {
      ok: false,
      code: "ZONE_MIN_WEIGHT",
      message: `${zone.label_en || "Selected delivery method"} requires a minimum order weight of ${minW} kg.`
    };
  }
  if (maxW !== null && totalWeightKg > maxW) {
    return {
      ok: false,
      code: "ZONE_MAX_WEIGHT",
      message: `${zone.label_en || "Selected delivery method"} supports up to ${maxW} kg. Please choose Lorry Parcel or another eligible option.`
    };
  }
  return { ok: true };
}

/**
 * Compute an authoritative order quote purely from database records.
 * @param {Array<{variantId:number, quantity:number}>} requestedItems
 * @param {Array} dbVariants joined with product fields
 * @param {Array} dbTiers active pricing_tiers rows
 * @param {Object} dbZone matched delivery_zones row
 * @param {number} minOrderWeightKg
 * @param {boolean} enforceZoneBounds
 */
export function computeOrderQuote({
  requestedItems,
  dbVariants,
  dbTiers,
  dbZone,
  minOrderWeightKg = 5,
  enforceZoneBounds = false
}) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { ok: false, code: "EMPTY_CART", message: "Cart must contain at least one item." };
  }
  if (requestedItems.length > 25) {
    return { ok: false, code: "TOO_MANY_ITEMS", message: "Maximum 25 line items per order." };
  }

  const variantMap = new Map(dbVariants.map((v) => [Number(v.id), v]));
  const merged = new Map();

  for (const raw of requestedItems) {
    const variantId = Number(raw.variantId ?? raw.variant_id);
    const qty = Number(raw.quantity ?? raw.qty);
    if (!Number.isInteger(variantId) || !variantMap.has(variantId)) {
      return { ok: false, code: "INVALID_VARIANT", message: "Selected product pack is invalid or unavailable." };
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 500) {
      return { ok: false, code: "INVALID_QUANTITY", message: "Item quantity must be between 1 and 500." };
    }
    merged.set(variantId, (merged.get(variantId) || 0) + qty);
  }

  let totalWeightKg = 0;
  let baseSubtotalPaise = 0;
  const lineDrafts = [];

  for (const [variantId, qty] of merged.entries()) {
    const v = variantMap.get(variantId);
    const lineWeightKg = Number((v.weight_kg * qty).toFixed(3));
    const lineBasePaise = v.base_price_paise * qty;
    totalWeightKg = Number((totalWeightKg + lineWeightKg).toFixed(3));
    baseSubtotalPaise += lineBasePaise;
    lineDrafts.push({
      productId: v.product_id,
      variantId: v.id,
      productNameTa: v.product_name_ta,
      productNameEn: v.product_name_en,
      variantLabelEn: v.label_en,
      unitWeightKg: v.weight_kg,
      quantity: qty,
      lineWeightKg,
      baseUnitPricePaise: v.base_price_paise,
      unitCostPaise: v.unit_cost_paise || 0,
      stockKg: v.stock_kg
    });
  }

  if (totalWeightKg < minOrderWeightKg) {
    return {
      ok: false,
      code: "BELOW_MOQ",
      message: `Minimum order quantity is ${minOrderWeightKg} kg.`
    };
  }

  if (enforceZoneBounds && dbZone) {
    const zCheck = validateZoneWeightBounds(dbZone, totalWeightKg);
    if (!zCheck.ok) return zCheck;
  }

  const tier = resolveTierRatePerKgPaise(totalWeightKg, dbTiers);
  if (!tier) {
    return {
      ok: false,
      code: "NO_PRICING_TIER",
      message: "Pricing could not be determined for this weight."
    };
  }

  let subtotalPaise = 0;
  let estimatedCostPaise = 0;
  const items = lineDrafts.map((line) => {
    // Automatic quantity-based tier discount: never charge MORE than the pack's base unit price
    const tierUnitPricePaise = Math.round(line.unitWeightKg * tier.ratePerKgPaise);
    const appliedUnitPricePaise = Math.min(line.baseUnitPricePaise, tierUnitPricePaise);
    const lineTotalPaise = appliedUnitPricePaise * line.quantity;
    subtotalPaise += lineTotalPaise;
    estimatedCostPaise += Math.round(line.lineWeightKg * line.unitCostPaise);
    return {
      ...line,
      appliedUnitPricePaise,
      lineTotalPaise
    };
  });

  const discountPaise = Math.max(0, baseSubtotalPaise - subtotalPaise);
  const deliveryFeePaise = calculateDeliveryFeePaise(dbZone, totalWeightKg);
  const totalPaise = subtotalPaise + deliveryFeePaise;

  return {
    ok: true,
    items,
    totalWeightKg,
    tierName: tier.tierName,
    appliedRatePerKgPaise: tier.ratePerKgPaise,
    baseSubtotalPaise,
    discountPaise,
    subtotalPaise,
    deliveryFeePaise,
    totalPaise,
    estimatedCostPaise,
    customerType: totalWeightKg >= 20 ? "wholesale" : "retail"
  };
}
