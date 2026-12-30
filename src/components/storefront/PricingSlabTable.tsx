"use client";

import React from "react";
import { useStorefront } from "@/context/StorefrontContext";
import { formatInr } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function PricingSlabTable() {
  const { t, pricingTiers, openVariantPicker } = useStorefront();

  const rows = [
    { labelTa: "5–9 kg (சில்லறை)", labelEn: "5–9 kg (Retail)", productId: 1, sampleWeight: 5 },
    { labelTa: "10–29 kg (ஆரம்ப வணிகம்)", labelEn: "10–29 kg (Starter)", productId: 2, sampleWeight: 10 },
    { labelTa: "30–49 kg (வணிகம்)", labelEn: "30–49 kg (Commercial)", productId: 4, sampleWeight: 30 },
    { labelTa: "50–99 kg (பண்ணை மூட்டை)", labelEn: "50–99 kg (Farm Sack)", productId: 5, sampleWeight: 50 },
    { labelTa: "100 kg+ (மெகா மொத்தம்)", labelEn: "100 kg+ (Mega Bulk)", productId: 6, sampleWeight: 100 }
  ];

  return (
    <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-brand-green text-white">
          <tr>
            <th className="text-left px-4 py-3 font-semibold">{t("எடை அடுக்கு", "Weight Slab")}</th>
            <th className="text-right px-4 py-3 font-semibold">{t("கிலோ விலை", "Rate / kg")}</th>
            <th className="text-right px-4 py-3 font-semibold hidden sm:table-cell">
              {t("மாதிரி பேக் தொகை", "Sample Pack Total")}
            </th>
            <th className="text-right px-4 py-3 font-semibold">{t("செயல்", "Action")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-border">
          {rows.map((r, idx) => {
            const tier = pricingTiers[idx];
            const rate = tier?.rate_per_kg_inr ?? [75, 70, 65, 63, 62][idx]!;
            return (
              <tr key={r.productId} className="hover:bg-brand-cream/60 transition-colors">
                <td className="px-4 py-3.5 font-medium text-brand-text">
                  {t(r.labelTa, r.labelEn)}
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-brand-green">
                  ₹{rate}/kg
                </td>
                <td className="px-4 py-3.5 text-right text-brand-muted hidden sm:table-cell">
                  {r.sampleWeight} kg = {formatInr(rate * r.sampleWeight)}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Button
                    size="sm"
                    variant={idx >= 2 ? "default" : "outline"}
                    onClick={() => openVariantPicker(r.productId, true)}
                  >
                    {t("ஆர்டர்", "Order")}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-xs text-brand-muted px-4 py-2.5 bg-brand-cream border-t border-brand-border">
        {t(
          "*கூடையில் சேர்க்கும் மொத்த எடைக்கேற்ப விலை தானாக குறைக்கப்படும். போக்குவரத்து கட்டணம் தனி.",
          "*Slab discounts apply automatically based on total cart weight. Delivery/freight charges apply separately."
        )}
      </p>
    </div>
  );
}
