"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Package,
  Scale,
  ShieldCheck,
  Truck,
  MessageCircle
} from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { buildWhatsAppUrl } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { ProductCatalog } from "@/components/storefront/ProductCatalog";
import { PricingSlabTable } from "@/components/storefront/PricingSlabTable";
import { BulkSavingsCalculator } from "@/components/storefront/BulkSavingsCalculator";
import { GalleryLightbox } from "@/components/storefront/GalleryLightbox";
import { TestimonialsSection } from "@/components/storefront/TestimonialsSection";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";

export function HomeView() {
  const { t, openVariantPicker } = useStorefront();

  return (
    <>
      {/* Hero */}
      <section className="relative bg-brand-green text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/hero-bg-pro.jpg')] bg-cover bg-center opacity-15 pointer-events-none" />
        <div className="relative mx-auto max-w-[1180px] px-4 py-12 sm:py-20 grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-block rounded-full border border-brand-gold/50 bg-brand-gold/15 px-3.5 py-1 text-xs font-semibold text-brand-gold-soft">
              {t("ஈரோடு • கவுந்தப்பாடி நாட்டுச் சர்க்கரை", "Erode • Traditional Country Sugar")}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.18] tracking-tight">
              {t(
                "பாரம்பரிய கவுந்தப்பாடி நாட்டுச் சர்க்கரை — சில்லறை & மொத்த விற்பனை",
                "Traditional Kavundapadi Country Sugar — Retail & Wholesale"
              )}
            </h1>
            <p className="text-sm sm:text-base text-brand-cream/85 max-w-xl leading-relaxed">
              {t(
                "குடும்ப உபயோக 1 kg பவுச் (குறைந்தபட்சம் 5 kg • ₹75/kg) முதல் டீக்கடை, பேக்கரி மற்றும் விநியோகஸ்தர்களுக்கான 100 kg மூட்டை (₹62/kg) மற்றும் டன்+ (1,000 kg+) மொத்த சப்ளை வரை நேரடி விற்பனை.",
                "Sealed 1 kg retail pouches (min 5 kg at ₹75/kg), 10–100 kg wholesale sacks (down to ₹62/kg), and ton+ (1,000 kg+) bulk supply directly from Kavindapadi, Erode."
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button size="lg" variant="secondary" onClick={() => openVariantPicker(4, true)}>
                {t("30 kg ஆர்டர் — ₹1,950", "Order 30 kg — ₹1,950")}
              </Button>
              <a
                href={buildWhatsAppUrl("Hello JOTHIZ, I would like current country sugar rates and dispatch info.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-whatsapp px-6 text-sm sm:text-base font-semibold text-white hover:bg-[#146c43] shadow-sm transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
                {t("WhatsApp விலை விசாரணை", "WhatsApp Rate Enquiry")}
              </a>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-xs text-brand-cream/80">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-brand-gold" />
                {t("டிஜிட்டல் எடை வீடியோ ஆதாரம்", "Digital weighing video proof")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-brand-gold" />
                {t("இந்தியா போஸ்ட் & லாரி பார்சல்", "India Post & Lorry Parcel")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-gold" />
                {t("வெளிப்படையான விலை ₹62–₹75/kg", "Transparent rates ₹62–₹75/kg")}
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden border-2 border-brand-gold/40 shadow-2xl bg-brand-cream">
              <OptimizedPicture
                src="/images/jothiz-30kg-promo.jpg"
                alt="JOTHIZ Kavundapadi Country Sugar 30 kg sack"
                width={640}
                height={640}
                priority
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="py-10 bg-white border-b border-brand-border">
        <div className="mx-auto max-w-[1180px] px-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Package,
              ta: "சில்லறை & மொத்த பேக்",
              en: "Retail & Bulk Packs",
              descTa: "5 kg பவுச் முதல் 100 kg மூட்டை & டன்+ மொத்த ஆர்டர் வரை.",
              descEn: "5 kg pouches, 100 kg sacks & ton+ bulk orders."
            },
            {
              icon: Scale,
              ta: "நேர்மையான எடை",
              en: "Transparent Weighing",
              descTa: "மொத்த ஆர்டருக்கு முன் எடை வீடியோ.",
              descEn: "Digital weighing video before dispatch."
            },
            {
              icon: Truck,
              ta: "நம்பகமான போக்குவரத்து",
              en: "Reliable Dispatch",
              descTa: "10 km நேரடி டெலிவரி, இந்தியா போஸ்ட், லாரி LR.",
              descEn: "Local 10 km, India Post & Lorry LR."
            },
            {
              icon: MapPin,
              ta: "கவுந்தப்பாடி, ஈரோடு",
              en: "Kavindapadi, Erode",
              descTa: "பொம்மன்பட்டியில் இருந்து நேரடி அனுப்புகை.",
              descEn: "Dispatched directly from Bommanpatti."
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.en} className="flex items-start gap-3.5 p-3">
                <div className="h-10 w-10 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-brand-text">{t(item.ta, item.en)}</h2>
                  <p className="text-xs text-brand-muted mt-0.5">{t(item.descTa, item.descEn)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Product Catalog */}
      <ProductCatalog
        heading={{
          ta: "எங்கள் நாட்டுச் சர்க்கரை பேக்குகள்",
          en: "Country Sugar Packs & Pricing"
        }}
      />

      {/* Transparent Pricing Slabs */}
      <section className="py-12 sm:py-16 bg-brand-cream-alt/50">
        <div className="mx-auto max-w-[1180px] px-4">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-green">
              {t("எடைக்கேற்ப குறைந்த கிலோ விலை", "Transparent Quantity-Based Pricing")}
            </h2>
            <p className="text-sm text-brand-muted mt-2">
              {t(
                "கலப்பு ஆர்டர் செய்தாலும் மொத்த எடைக்கேற்ப விலை தானாக கணக்கிடப்படும்.",
                "Automatic slab discounts apply across combined cart weight."
              )}
            </p>
          </div>
          <PricingSlabTable />
        </div>
      </section>

      {/* Interactive Bulk Price & Savings Calculator */}
      <BulkSavingsCalculator />

      {/* How Ordering Works */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-green text-center mb-10">
            {t("ஆர்டர் செய்யும் எளிய முறை", "How Ordering Works")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: "01", ta: "பேக்கைத் தேர்ந்தெடுக்கவும்", en: "Choose Pack Size", dTa: "5 kg முதல் 100 kg வரை கூடையில் சேர்க்கவும்; டன்+ ஆர்டருக்கு WhatsApp-ல் கேட்கவும்.", dEn: "Add 5 kg–100 kg packs to cart, or enquire on WhatsApp for ton+ supply." },
              { step: "02", ta: "ஆர்டரை உறுதிப்படுத்தவும்", en: "Place Order Online", dTa: "முகவரி, பின்கோடு மற்றும் டெலிவரி முறையை உள்ளிடவும்.", dEn: "Submit your address, PIN code, and delivery mode." },
              { step: "03", ta: "எடை வீடியோ & கட்டணம்", en: "Weighing & Confirmation", dTa: "WhatsApp-ல் எடை வீடியோ & டெலிவரி கட்டணத்தை உறுதி செய்க.", dEn: "Receive weighing video and confirm LR/postal charges on WhatsApp." },
              { step: "04", ta: "வேகமான அனுப்புகை", en: "Dispatch & Track", dTa: "அனுப்பியபின் ஆர்டர் எண் & LR ரசீது மூலம் கண்காணிக்கலாம்.", dEn: "Track status online with your Order ID and mobile number." }
            ].map((s) => (
              <div key={s.step} className="rounded-2xl border border-brand-border bg-white p-5">
                <span className="text-2xl font-bold text-brand-gold">{s.step}</span>
                <h3 className="text-base font-bold text-brand-green mt-2">{t(s.ta, s.en)}</h3>
                <p className="text-xs sm:text-sm text-brand-muted mt-1.5 leading-relaxed">{t(s.dTa, s.dEn)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <GalleryLightbox />

      {/* Wholesale Banner */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-4">
          <div className="rounded-3xl bg-brand-brown text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-gold-soft mb-2">
                {t("வணிக & மொத்த விற்பனை", "B2B & Wholesale Supply")}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold">
                {t(
                  "டீக்கடை, பேக்கரி, இனிப்பகம் & மளிகை கடைகளுக்கான தொடர் சப்ளை",
                  "Regular Supply for Tea Shops, Bakeries, Sweet Shops & Retailers"
                )}
              </h2>
              <p className="text-sm text-brand-cream/85 mt-2 leading-relaxed">
                {t(
                  "10 kg (₹70/kg), 30 kg (₹65/kg), 50 kg (₹63/kg), 100 kg (₹62/kg) மற்றும் டன்+ (1,000 kg+) மொத்த சப்ளைக்கு தமிழ்நாடு முழுவதும் லாரி பார்சல் வசதி.",
                  "10 kg (₹70/kg), 30 kg (₹65/kg), 50 kg (₹63/kg), 100 kg (₹62/kg), and ton+ (1,000 kg+) bulk supply with lorry parcel dispatch across Tamil Nadu."
                )}
              </p>
            </div>
            <Link href="/wholesale">
              <Button size="lg" variant="secondary">
                {t("மொத்த விலை விவரம்", "Explore Wholesale")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Verified Testimonials */}
      <TestimonialsSection />
    </>
  );
}
