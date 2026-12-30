"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { PricingSlabTable } from "@/components/storefront/PricingSlabTable";
import { ProductCatalog } from "@/components/storefront/ProductCatalog";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";
import { Button } from "@/components/ui/button";

export function CountrySugarView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("நாட்டுச் சர்க்கரை", "Country Sugar") }
        ]}
        kicker={t("கவுந்தப்பாடி நாட்டுச் சர்க்கரை", "Traditional Nattu Sakkarai")}
        title={t(
          "கவுந்தப்பாடி நாட்டுச் சர்க்கரை (Nattu Sakkarai)",
          "Kavundapadi Country Sugar (Nattu Sakkarai)"
        )}
        subtitle={t(
          "ஈரோடு, கவுந்தப்பாடியிலிருந்து சீல் செய்யப்பட்ட சில்லறை பவுச் பேக்குகள் மற்றும் உள் லைனர் கொண்ட மொத்த மூட்டைகளில் நேரடி சப்ளை.",
          "Traditional unrefined cane sweetener supplied directly from Kavindapadi, Erode in sealed retail pouches and lined bulk sacks."
        )}
      />

      <section className="py-12">
        <div className="mx-auto max-w-[1180px] px-4 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4 text-sm sm:text-base text-brand-text leading-relaxed">
            <h2 className="text-2xl font-bold text-brand-green">
              {t("பாரம்பரிய நாட்டுச் சர்க்கரை என்றால் என்ன?", "What Is Traditional Country Sugar?")}
            </h2>
            <p>
              {t(
                "நாட்டுச் சர்க்கரை என்பது கரும்புச் சாற்றை அகன்ற கொப்பரைகளில் பாரம்பரிய முறையில் காய்ச்சி, ஆறவைத்து, பொன்னிற துகள்களாக சலித்து தயாரிக்கப்படும் சுத்திகரிக்கப்படாத இனிப்பாகும். வெள்ளை சர்க்கரையைப் போலல்லாமல், இது கரும்பின் இயற்கை நிறத்தையும் மணத்தையும் தக்க வைத்துக் கொள்கிறது.",
                "Nattu Sakkarai (country sugar / cane jaggery powder) is made by extracting sugarcane juice, concentrating it in wide open pans, cooling the thickened syrup, and grinding it into golden-brown granules. Unlike refined white sugar, it retains the natural molasses aroma and colour traditionally preferred across Tamil Nadu kitchens."
              )}
            </p>
            <h3 className="text-lg font-semibold text-brand-brown pt-2">
              {t("பொதுவான சமையல் பயன்பாடுகள்", "Common Culinary Uses")}
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm">
              <li>
                {t(
                  "பில்டர் காபி, டீ, பால் மற்றும் பாரம்பரிய பானங்கள்",
                  "Filter coffee, tea, milk, and traditional malt drinks"
                )}
              </li>
              <li>
                {t(
                  "பாயாசம், பொங்கல், அதிரசம், பணியாரம் மற்றும் விசேஷ இனிப்புகள்",
                  "Payasam, pongal, adhirasam, paniyaram, and festive sweets"
                )}
              </li>
              <li>
                {t(
                  "பேக்கரி பொருட்கள், இனிப்பகங்கள், டீக்கடைகள் மற்றும் உணவக சமையலறைகள்",
                  "Bakery items, sweet shops, tea stalls, and hotel kitchens"
                )}
              </li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-3">
              <Link href="/retail">
                <Button variant="outline">{t("சில்லறை பேக்குகள் (5–9 kg)", "Retail Packs (5–9 kg)")}</Button>
              </Link>
              <Link href="/wholesale">
                <Button>{t("மொத்த சப்ளை (10–100+ kg)", "Wholesale Supply (10–100+ kg)")}</Button>
              </Link>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-brand-border shadow-md">
            <OptimizedPicture
              src="/images/jothiz-pouches-4.jpg"
              alt="Kavundapadi Country Sugar golden-brown granular texture"
              width={600}
              height={450}
              priority
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-10 bg-brand-cream-alt/50">
        <div className="mx-auto max-w-[1180px] px-4">
          <h2 className="text-2xl font-bold text-brand-green mb-6">
            {t("பேக் வாரியான விலை ஒப்பீடு", "Pack-Wise Rate Comparison")}
          </h2>
          <PricingSlabTable />
        </div>
      </section>

      <ProductCatalog />
    </>
  );
}
