"use client";

import React from "react";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { ProductCatalog } from "@/components/storefront/ProductCatalog";
import { PricingSlabTable } from "@/components/storefront/PricingSlabTable";
import { BulkSavingsCalculator } from "@/components/storefront/BulkSavingsCalculator";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export function WholesaleView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("மொத்த விற்பனை", "Wholesale Supply") }
        ]}
        kicker={t("வணிக மொத்த சப்ளை — தமிழ்நாடு", "B2B Bulk Supply — Tamil Nadu")}
        title={t(
          "டீக்கடை, பேக்கரி & விநியோகஸ்தர்களுக்கான மொத்த நாட்டுச் சர்க்கரை",
          "Wholesale Country Sugar for Tea Shops, Bakeries & Distributors"
        )}
        subtitle={t(
          "10 kg, 20 kg, 30 kg, 50 kg மற்றும் 100 kg பேக்குகளுக்கு ₹62–₹70/kg நேரடி விலை. டிஜிட்டல் எடை வீடியோ மற்றும் லாரி பார்சல் (LR) வசதி.",
          "Direct pricing from ₹62 to ₹70/kg across 10 kg, 20 kg, 30 kg, 50 kg, and 100 kg packs with digital weighing video and Lorry Parcel LR dispatch."
        )}
      />

      <ProductCatalog
        defaultFilter="bulk"
        heading={{ ta: "மொத்த & வணிக பேக்குகள்", en: "Commercial & Wholesale Packs" }}
      />

      <section className="py-12 bg-brand-cream-alt/50">
        <div className="mx-auto max-w-[1180px] px-4 space-y-10">
          <div>
            <h2 className="text-2xl font-bold text-brand-green mb-5">
              {t("மொத்த விலை அடுக்குகள்", "Wholesale Rate Slabs")}
            </h2>
            <PricingSlabTable />
          </div>

          <BulkSavingsCalculator />

          <div className="rounded-3xl border border-brand-border bg-white p-6 sm:p-10 shadow-sm">
            <h2 className="text-2xl font-bold text-brand-green mb-2">
              {t("மொத்த விலை பட்டியல் / தொடர் சப்ளை விசாரணை", "Request Wholesale Quote / Recurring Supply")}
            </h2>
            <p className="text-sm text-brand-muted mb-6">
              {t(
                "உங்கள் கடை வகை, ஊர் மற்றும் தேவையான கிலோ அளவைப் பகிரவும். WhatsApp அல்லது தொலைபேசியில் விரைவில் தொடர்பு கொள்வோம்.",
                "Share your business type, town, and expected kg requirement. We respond on WhatsApp or phone."
              )}
            </p>
            <EnquiryForm defaultType="wholesale" showBusinessFields />
          </div>
        </div>
      </section>
    </>
  );
}
