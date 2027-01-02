"use client";

import React, { useMemo, useState } from "react";
import { Calculator, MessageCircle, ShoppingCart, Sparkles, Truck } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { resolveTier } from "@/lib/pricing";
import { buildWhatsAppUrl } from "@/lib/config";
import { formatInr, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PRESETS = [5, 10, 20, 30, 50, 100, 200, 1000];

function recommendPack(weightKg: number): { variantId: number; qty: number; labelEn: string; labelTa: string } {
  if (weightKg >= 100) {
    const qty = Math.max(1, Math.round(weightKg / 100));
    const totalKg = qty * 100;
    const tonNote = totalKg >= 1000 ? ` (${(totalKg / 1000).toFixed(totalKg % 1000 === 0 ? 0 : 1)} ton)` : "";
    return {
      variantId: 10,
      qty,
      labelEn: `${qty} × 100 kg Mega Pack (${totalKg} kg${tonNote})`,
      labelTa: `${qty} × 100 kg மெகா பேக் (${totalKg} kg${tonNote})`
    };
  }
  if (weightKg >= 50) {
    return { variantId: 9, qty: 1, labelEn: "1 × 50 kg Farm Sack", labelTa: "1 × 50 kg பண்ணை மூட்டை" };
  }
  if (weightKg >= 30) {
    return { variantId: 8, qty: 1, labelEn: "1 × 30 kg Branded Sack", labelTa: "1 × 30 kg சாக்கு மூட்டை" };
  }
  if (weightKg >= 20) {
    return { variantId: 7, qty: 1, labelEn: "1 × 20 kg Commercial Pack", labelTa: "1 × 20 kg வணிக பேக்" };
  }
  if (weightKg >= 10) {
    return { variantId: 6, qty: 1, labelEn: "1 × 10 kg Starter Pack", labelTa: "1 × 10 kg பேக்" };
  }
  const idx = Math.min(5, Math.max(1, weightKg - 4)); // 5kg->id1 .. 9kg->id5
  return {
    variantId: idx,
    qty: 1,
    labelEn: `${weightKg} kg (${weightKg} × 1 kg Pouches)`,
    labelTa: `${weightKg} kg (${weightKg} × 1 kg பவுச்)`
  };
}

export function BulkSavingsCalculator() {
  const { t, pricingTiers, addToCart } = useStorefront();
  const [weightKg, setWeightKg] = useState(30);

  const calc = useMemo(() => {
    const tier = resolveTier(weightKg, pricingTiers);
    const retailRate = pricingTiers[0]?.rate_per_kg_inr ?? 75;
    const rate = tier?.rate_per_kg_inr ?? retailRate;
    const baseTotal = weightKg * retailRate;
    const total = weightKg * rate;
    const savings = Math.max(0, baseTotal - total);
    const savingsPct = baseTotal > 0 ? Math.round((savings / baseTotal) * 100) : 0;

    const dispatchTa =
      weightKg >= 1000
        ? "நேரடி லோடு / லாரி பார்சல் (VRL / ABT / ARC / Kranti) — டன்+ சிறப்பு விலை WhatsApp-ல்"
        : weightKg >= 30
          ? "லாரி பார்சல் (VRL / ABT / ARC / Kranti) அல்லது நேரடி கொள்முதல்"
          : weightKg <= 20
            ? "இந்தியா போஸ்ட் பார்சல் (5–20 kg) அல்லது 10 km நேரடி டெலிவரி"
            : "லாரி பார்சல் / 10 km நேரடி டெலிவரி (கட்டணம் தனி)";
    const dispatchEn =
      weightKg >= 1000
        ? "Dedicated Lorry / Load or Lorry Parcel LR — request custom ton+ rate on WhatsApp"
        : weightKg >= 30
          ? "Lorry Parcel LR (VRL / ABT / ARC / Kranti) or Direct Pick-up"
          : weightKg <= 20
            ? "India Post Parcel (5–20 kg) or Local 10 km Delivery (fee extra)"
            : "Local 10 km Delivery (fee extra) or Direct Farm Pick-up";

    return {
      tierName: tier?.tier_name || "Retail 5–9 kg",
      rate,
      retailRate,
      baseTotal,
      total,
      savings,
      savingsPct,
      dispatchTa,
      dispatchEn,
      rec: recommendPack(weightKg)
    };
  }, [pricingTiers, weightKg]);

  const waMessage =
    weightKg >= 1000
      ? `Hello JOTHIZ, I need a custom bulk quote for ${weightKg} kg (${(weightKg / 1000).toFixed(weightKg % 1000 === 0 ? 0 : 1)} ton) Kavundapadi Country Sugar. Please share ton+ pricing & dispatch details.`
      : `Hello JOTHIZ, I checked the price calculator for ${weightKg} kg Kavundapadi Country Sugar (est. ₹${calc.rate}/kg = ${formatInr(calc.total)}). Please share current stock & dispatch details.`;

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1180px] px-4">
        <div className="rounded-3xl border border-brand-border bg-white shadow-md overflow-hidden">
          <div className="bg-brand-green text-white px-6 py-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center">
                <Calculator className="h-5 w-5 text-brand-gold-soft" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold">
                  {t("மொத்த விலை & சேமிப்பு கணிப்பான்", "Bulk Price & Savings Calculator")}
                </h2>
                <p className="text-xs text-brand-cream/80">
                  {t(
                    "தேவையான எடையைத் தேர்ந்தெடுத்து உடனடி கிலோ விலை & சேமிப்பைப் பார்க்கவும்.",
                    "Slide your required weight to calculate slab rate, savings, and dispatch mode."
                  )}
                </p>
              </div>
            </div>
            <Badge variant="gold" className="bg-brand-gold text-white border-none text-xs px-3 py-1">
              {calc.tierName}
            </Badge>
          </div>

          <div className="p-6 sm:p-8 grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center">
            <div className="space-y-5">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="bulk-weight-slider" className="text-sm font-semibold text-brand-brown">
                  {t("தேவையான அளவு (கிலோ)", "Order Quantity (kg)")}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={5}
                    max={10000}
                    step={1}
                    value={weightKg}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (!Number.isNaN(v)) setWeightKg(Math.min(10000, Math.max(5, v)));
                    }}
                    aria-label="Enter weight in kg"
                    className="w-24 rounded-lg border border-brand-border px-2.5 py-1 text-right text-lg font-bold text-brand-green focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
                  />
                  <span className="text-sm font-semibold text-brand-muted">
                    {weightKg >= 1000
                      ? `kg (${(weightKg / 1000).toFixed(weightKg % 1000 === 0 ? 0 : 2)} ton)`
                      : "kg"}
                  </span>
                </div>
              </div>

              <input
                id="bulk-weight-slider"
                type="range"
                min={5}
                max={1000}
                step={5}
                value={Math.min(1000, weightKg)}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full h-2.5 rounded-lg appearance-none cursor-pointer bg-brand-cream-alt accent-[#254B32]"
              />

              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setWeightKg(p)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer",
                      weightKg === p
                        ? "bg-brand-green text-white border-brand-green"
                        : "bg-brand-cream text-brand-brown border-brand-border hover:bg-brand-gold-soft"
                    )}
                  >
                    {p === 1000 ? "1 Ton" : `${p} kg`}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-brand-cream border border-brand-border p-4 flex items-start gap-3 text-xs sm:text-sm">
                <Truck className="h-4 w-4 text-brand-gold-dark shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">
                    {t("பரிந்துரைக்கப்படும் டெலிவரி:", "Eligible Dispatch Mode:")}
                  </p>
                  <p className="text-brand-muted mt-0.5">{t(calc.dispatchTa, calc.dispatchEn)}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-border bg-brand-cream/60 p-6 space-y-4">
              <div className="flex items-end justify-between border-b border-brand-border pb-3">
                <div>
                  <p className="text-xs text-brand-muted">{t("பொருந்தும் கிலோ விலை", "Applied Rate")}</p>
                  <p className="text-3xl font-bold text-brand-green">₹{calc.rate}/kg</p>
                </div>
                {calc.savings > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ecfdf3] px-3 py-1 text-xs font-bold text-[#1d633a]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t(`சேமிப்பு ${calc.savingsPct}%`, `Save ${calc.savingsPct}%`)}
                  </span>
                ) : null}
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-brand-muted">
                    {t(`சில்லறை அடிப்படை (₹${calc.retailRate}/kg)`, `Retail Base (₹${calc.retailRate}/kg)`)}
                  </span>
                  <span className={calc.savings > 0 ? "line-through text-brand-muted" : ""}>
                    {formatInr(calc.baseTotal)}
                  </span>
                </div>
                {calc.savings > 0 ? (
                  <div className="flex justify-between font-semibold text-whatsapp">
                    <span>{t("மொத்த தள்ளுபடி", "Bulk Discount")}</span>
                    <span>−{formatInr(calc.savings)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-lg font-bold text-brand-green pt-2 border-t border-brand-border">
                  <span>{t("மதிப்பிடப்பட்ட தொகை", "Estimated Total")}</span>
                  <span>{formatInr(calc.total)}</span>
                </div>
                <p className="text-[11px] text-brand-muted pt-1">
                  {weightKg >= 1000
                    ? t(
                        "*1 டன்+ ஆர்டர்களுக்கு இது ₹62/kg அடிப்படை மதிப்பீடு மட்டுமே; சிறப்பு டன்+ விலைக்கு WhatsApp-ல் தொடர்பு கொள்ளவும்.",
                        "*Shown at ₹62/kg slab baseline; contact us on WhatsApp for custom ton+ bulk rates. Freight excluded."
                      )
                    : t("*டெலிவரி / LR வாடகை தனி.", "*Excludes actual delivery/LR freight charges.")}
                </p>
              </div>

              <div className="pt-2 space-y-2">
                <Button
                  className="w-full"
                  onClick={() => addToCart(calc.rec.variantId, calc.rec.qty, true)}
                >
                  <ShoppingCart className="h-4 w-4" />
                  {t(calc.rec.labelTa, `Add ${calc.rec.labelEn}`)}
                </Button>
                <a
                  href={buildWhatsAppUrl(waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-whatsapp/30 bg-white px-4 text-sm font-semibold text-whatsapp hover:bg-[#ecfdf3] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t("WhatsApp-ல் விலை கேட்க", "Request Rate on WhatsApp")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
