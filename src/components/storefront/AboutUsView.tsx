"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";
import { Button } from "@/components/ui/button";

export function AboutUsView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("எங்களைப் பற்றி", "About Us") }
        ]}
        kicker={t("பொம்மன்பட்டி, கவுந்தப்பாடி • ஈரோடு", "Bommanpatti, Kavindapadi • Erode")}
        title={t("JOTHIZ பற்றி", "About JOTHIZ")}
        subtitle={t(
          "நேர்மையான எடை, வெளிப்படையான விலை மற்றும் விவசாயிகள் – வாடிக்கையாளர் மரியாதையுடன் கூடிய கவுந்தப்பாடி நாட்டுச் சர்க்கரை நேரடி சப்ளை.",
          "Direct retail and wholesale supply of Kavundapadi Country Sugar, guided by honest weighing, fair pricing, and respect for buyers and growers."
        )}
      />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1180px] px-4 grid lg:grid-cols-[1.25fr_0.75fr] gap-8 lg:gap-10 items-start">
          <div className="space-y-4 text-sm sm:text-base text-brand-text leading-relaxed">
            <h2 className="text-2xl font-bold text-brand-green">
              {t("எங்கள் தத்துவம் & வேர்கள்", "Our Philosophy & Roots")}
            </h2>
            <p>
              {t(
                "JOTHIZ தமிழ்நாட்டின் ஈரோடு மாவட்டம், கவுந்தப்பாடி (அஞ்சல்), முத்துக்குமாரசாமி கோவில் அருகிலுள்ள பொம்மன்பட்டியில் செயல்படுகிறது. வடலூர் வள்ளலாரின் அருட்பெருஞ்ஜோதி மற்றும் தனிப்பெருங்கருணை நெறியை வழிகாட்டியாகக் கொண்டு, நேர்மையான வணிகம் — தெளிவான கிலோ விலை, ஈரப்பதம் புகாத சீல் செய்யப்பட்ட பேக்குகள், அனுப்புவதற்கு முன் எடை வீடியோ ஆதாரம் — ஆகியவற்றில் கவனம் செலுத்துகிறோம்.",
                "JOTHIZ operates from Bommanpatti, near Muthukumarasamy Temple in Kavindapadi (PO), Erode district, Tamil Nadu. Inspired by the values of compassion and honesty taught by Vadalur Vallalar, we focus on straightforward trade: clear per-kg pricing, sealed moisture-safe packs, and transparent weighing proof before dispatch."
              )}
            </p>
            <p>
              {t(
                "குடும்பங்களுக்காக 1 kg சீல் செய்யப்பட்ட பவுச் பேக்குகள் (குறைந்தபட்சம் 5 kg) மற்றும் டீக்கடை, கஃபே, பேக்கரி, இனிப்பகம், உணவகம், மளிகை கடைகளுக்கான 10 kg, 20 kg, 30 kg, 50 kg மற்றும் 100 kg மொத்த பேக்குகளை வழங்குகிறோம்.",
                "We supply both households (sealed 1 kg pouches, minimum 5 kg) and commercial buyers — tea shops, cafes, bakeries, sweet shops, hotels, and grocery retailers — with 10 kg, 20 kg, 30 kg, 50 kg, and 100 kg bulk options."
              )}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl border border-brand-border bg-white p-4">
                <h3 className="font-bold text-brand-green mb-1">
                  {t("வெளிப்படையான விலை", "Honest Pricing")}
                </h3>
                <p className="text-xs text-brand-muted">
                  {t(
                    "₹75/kg (5–9 kg) முதல் ₹62/kg (100 kg+) வரையிலான வெளிப்படையான விலை அடுக்குகள். அசல் லாரி LR / இந்தியா போஸ்ட் ரசீதுகள் பகிரப்படும்.",
                    "Published slab rates from ₹75/kg (5–9 kg) down to ₹62/kg (100 kg+). Freight/postal receipts are shared transparently."
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-brand-border bg-white p-4">
                <h3 className="font-bold text-brand-green mb-1">
                  {t("டிஜிட்டல் எடை ஆதாரம்", "Digital Weighing Proof")}
                </h3>
                <p className="text-xs text-brand-muted">
                  {t(
                    "மொத்த மூட்டை ஆர்டர்களுக்கு அனுப்புவதற்கு முன் டிஜிட்டல் எடை வீடியோ மற்றும் LR / போஸ்ட் ரசீது நகல் வழங்கப்படும்.",
                    "Bulk sack orders receive weighing video verification and LR or India Post receipt copies prior to transit."
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <Link href="/country-sugar">
                <Button>{t("பேக்குகளைப் பார்க்க", "Browse Packs")}</Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline">{t("JOTHIZ-ஐ தொடர்பு கொள்ள", "Contact JOTHIZ")}</Button>
              </Link>
            </div>
          </div>

          <div className="space-y-3 max-w-sm mx-auto lg:mx-0 lg:ml-auto w-full">
            <div className="rounded-3xl overflow-hidden border border-brand-border bg-black shadow-md">
              <OptimizedPicture
                src="/images/vadalur-vallalar.jpg"
                alt="Vadalur Vallalar — inspiration for honest and compassionate trade"
                width={420}
                height={614}
                priority
                className="w-full h-auto object-contain"
              />
            </div>
            <p className="text-xs text-center text-brand-muted leading-relaxed">
              {t(
                "“அருட்பெருஞ்ஜோதி தனிப்பெருங்கருணை” — எங்கள் நேர்மையான வணிகத்தை வழிநடத்தும் நெறி.",
                "“Arutperunjothi Thanipperunkarunai” — Values guiding our honest trade."
              )}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
