"use client";

import React from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/config";

export function ContactView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("தொடர்பு", "Contact") }
        ]}
        kicker={t("நேரடி உதவி", "Direct Support")}
        title={t("JOTHIZ-ஐ தொடர்பு கொள்ள", "Contact JOTHIZ")}
        subtitle={t(
          "சில்லறை பேக், மொத்த விலை, எடை வீடியோ அல்லது அனுப்புகை ரசீது குறித்த கேள்விகளுக்கு நேரடியாகத் தொடர்பு கொள்ளவும்.",
          "Questions about retail packs, bulk wholesale pricing, weighing videos, or dispatch receipts? Reach us directly."
        )}
      />

      <section className="py-12">
        <div className="mx-auto max-w-[1180px] px-4 grid lg:grid-cols-[0.9fr_1.1fr] gap-8">
          <div className="space-y-4">
            <div className="rounded-2xl border border-brand-border bg-white p-6 space-y-5 shadow-sm">
              <h2 className="text-xl font-bold text-brand-green">
                {t("முகவரி & நேரடி எண்கள்", "Business Address & Direct Lines")}
              </h2>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="h-5 w-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">{t("முகவரி", "Location")}</p>
                  <a
                    href={SITE_CONFIG.contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-muted hover:text-brand-green"
                  >
                    {SITE_CONFIG.contact.addressLine1}
                    <br />
                    {SITE_CONFIG.contact.addressLine2}
                    <br />
                    {SITE_CONFIG.contact.cityState}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Phone className="h-5 w-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">{t("தொலைபேசி (விற்பனை)", "Phone (Sales)")}</p>
                  <a href={SITE_CONFIG.contact.phoneHref} className="text-brand-green font-semibold hover:underline">
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <MessageCircle className="h-5 w-5 text-whatsapp shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">
                    {t("WhatsApp ஆர்டர் & அனுப்புகை", "WhatsApp Orders & Dispatch")}
                  </p>
                  <a
                    href={buildWhatsAppUrl("Hello JOTHIZ, I would like to enquire about country sugar.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-whatsapp font-semibold hover:underline"
                  >
                    {SITE_CONFIG.contact.whatsappDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Mail className="h-5 w-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">{t("மின்னஞ்சல்", "Email")}</p>
                  <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-brand-green hover:underline">
                    {SITE_CONFIG.contact.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-brand-green mb-2">
              {t("விசாரணை அனுப்பவும்", "Send an Enquiry")}
            </h2>
            <p className="text-sm text-brand-muted mb-5">
              {t(
                "மொத்த ஆர்டருக்கு உங்கள் ஊர் மற்றும் தேவையான கிலோ அளவைக் குறிப்பிடவும்.",
                "For bulk orders, please share your town and expected quantity in kg."
              )}
            </p>
            <EnquiryForm defaultType="general" showBusinessFields />
          </div>
        </div>
      </section>
    </>
  );
}
