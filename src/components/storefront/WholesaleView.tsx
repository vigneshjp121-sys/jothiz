"use client";

import React from "react";
import { MessageCircle, Truck } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { buildWhatsAppUrl } from "@/lib/config";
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
          "10 kg, 20 kg, 30 kg, 50 kg, 100 kg பேக்குகளுக்கு ₹62–₹70/kg நேரடி விலை மற்றும் டன்+ (1,000 kg+) மொத்த சப்ளைக்கு சிறப்பு விலை. டிஜிட்டல் எடை வீடியோ மற்றும் லாரி பார்சல் (LR) வசதி.",
          "Direct pricing from ₹62 to ₹70/kg across 10–100 kg packs, plus ton+ (1,000 kg+) bulk supply on custom quote with digital weighing video and Lorry Parcel LR dispatch."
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

          <div className="rounded-3xl border border-brand-gold/50 bg-brand-green text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-sm">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-gold-soft">
                <Truck className="h-4 w-4" />
                {t("டன்+ மொத்த ஆர்டர்கள்", "Ton+ Bulk Orders (1,000 kg+)")}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold">
                {t(
                  "1 டன் முதல் பல டன் வரை நேரடி சப்ளை",
                  "1 Ton to Multi-Ton Direct Factory Supply"
                )}
              </h3>
              <p className="text-sm text-brand-cream/85 leading-relaxed">
                {t(
                  "விநியோகஸ்தர்கள், தொழிற்சாலைகள், கேட்டரிங் மற்றும் பெரும் கடைகளுக்கு 1,000 kg+ (டன்+) ஆர்டர்களுக்கு சிறப்பு விலை மற்றும் நேரடி லாரி/வண்டி லோடு ஏற்பாடு செய்யப்படும்.",
                  "Custom bulk rates and dedicated lorry/load dispatch for distributors, food manufacturers, caterers, and wholesale traders ordering 1,000 kg+ (1 ton+)."
                )}
              </p>
            </div>
            <a
              href={buildWhatsAppUrl("Hello JOTHIZ, I need a wholesale quote for 1+ ton Kavundapadi Country Sugar. Please share bulk pricing and dispatch schedule.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-whatsapp px-6 text-sm font-semibold text-white hover:bg-[#146c43] shadow-sm transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              {t("டன்+ விலை கேட்க", "Get Ton+ Quote")}
            </a>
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
