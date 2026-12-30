"use client";

import React from "react";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { ProductCatalog } from "@/components/storefront/ProductCatalog";
import { PricingSlabTable } from "@/components/storefront/PricingSlabTable";

export function RetailView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("சில்லறை பேக்குகள்", "Retail Packs") }
        ]}
        kicker={t("குடும்பம் & சோதனை ஆர்டர்கள்", "Family & Trial Orders")}
        title={t(
          "நாட்டுச் சர்க்கரை ஆன்லைன் — சில்லறை 5–9 kg பவுச் பேக்குகள்",
          "Buy Country Sugar Online — Retail 5–9 kg Pouches"
        )}
        subtitle={t(
          "குடும்ப உபயோகத்திற்கு ஏற்ற ஈரப்பதம் புகாத சீல் செய்யப்பட்ட 1 kg பவுச் பேக்குகள். குறைந்தபட்ச ஆர்டர் 5 kg (₹75/kg). 10 kg எடுத்தால் ₹70/kg!",
          "Individual moisture-sealed 1 kg pouches packed fresh for households and trial buyers. Minimum order 5 kg (₹75/kg). Upgrade to 10 kg for ₹70/kg."
        )}
      />

      <ProductCatalog defaultFilter="retail" />

      <section className="py-12 bg-brand-cream-alt/50">
        <div className="mx-auto max-w-[1180px] px-4">
          <h2 className="text-2xl font-bold text-brand-green mb-6">
            {t("அதிக எடை எடுத்தால் கூடுதல் சேமிப்பு", "Save More With Higher Weight Slabs")}
          </h2>
          <PricingSlabTable />
        </div>
      </section>
    </>
  );
}
