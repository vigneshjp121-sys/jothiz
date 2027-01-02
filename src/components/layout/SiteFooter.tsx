"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

export function SiteFooter() {
  const { t, openTrack } = useStorefront();

  return (
    <footer className="bg-brand-green-dark text-brand-cream/90 pt-14 pb-24 sm:pb-10 mt-12">
      <div className="mx-auto max-w-[1180px] px-4 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <img
              src="/jothiz_logo.png"
              alt="JOTHIZ Logo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full bg-white p-0.5 object-contain"
            />
            <div>
              <p className="text-lg font-bold text-white leading-tight">JOTHIZ</p>
              <p className="text-[11px] text-brand-gold-soft">
                {t("கவுந்தப்பாடி நாட்டுச் சர்க்கரை", "Kavundapadi Country Sugar")}
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-brand-cream/75">
            {t(
              "கவுந்தப்பாடி, ஈரோடு மாவட்டத்திலிருந்து சில்லறை (5–9 kg), மொத்தம் (10–100 kg) மற்றும் டன்+ (1,000 kg+) பாரம்பரிய நாட்டுச் சர்க்கரை சப்ளை.",
              "Direct retail (5–9 kg), wholesale (10–100 kg), and ton+ (1,000 kg+) bulk supply of traditional Kavundapadi country sugar from Erode, Tamil Nadu."
            )}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            {t("இணைப்புகள்", "Quick Links")}
          </h3>
          <ul className="space-y-2 text-sm text-brand-cream/80">
            <li><Link href="/" className="hover:text-white">{t("முகப்பு", "Home")}</Link></li>
            <li><Link href="/country-sugar" className="hover:text-white">{t("நாட்டுச் சர்க்கரை", "Country Sugar")}</Link></li>
            <li><Link href="/retail" className="hover:text-white">{t("சில்லறை ஆர்டர்", "Retail Packs")}</Link></li>
            <li><Link href="/wholesale" className="hover:text-white">{t("மொத்த விற்பனை", "Wholesale Supply")}</Link></li>
            <li><Link href="/faq" className="hover:text-white">{t("அடிக்கடி கேட்கப்படும் கேள்விகள்", "FAQs")}</Link></li>
            <li><Link href="/blog" className="hover:text-white">{t("வழிகாட்டி / Blog", "Blog & Guides")}</Link></li>
            <li>
              <button type="button" onClick={openTrack} className="hover:text-white cursor-pointer">
                {t("ஆர்டர் நிலை", "Track Order")}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            {t("தொடர்பு விவரங்கள்", "Contact Details")}
          </h3>
          <ul className="space-y-2.5 text-sm text-brand-cream/80">
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-brand-gold" />
              <a
                href={SITE_CONFIG.contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                {SITE_CONFIG.contact.addressLine1}, {SITE_CONFIG.contact.addressLine2},{" "}
                {SITE_CONFIG.contact.cityState}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-brand-gold" />
              <a href={SITE_CONFIG.contact.phoneHref} className="hover:text-white">
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 shrink-0 text-whatsapp-bright" />
              <a
                href={buildWhatsAppUrl("Hello JOTHIZ, I would like pricing details.")}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                {SITE_CONFIG.contact.whatsappDisplay}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-brand-gold" />
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="hover:text-white">
                {SITE_CONFIG.contact.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            {t("அறுவடை & விலை அறிவிப்புகள்", "Rate & Harvest Updates")}
          </h3>
          <NewsletterForm />
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-4 mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-cream/70">
        <span>© {new Date().getFullYear()} JOTHIZ • Kavindapadi, Erode, Tamil Nadu</span>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/about-us" className="hover:text-white">{t("எங்களைப் பற்றி", "About Us")}</Link>
          <Link href="/delivery-policy" className="hover:text-white">{t("டெலிவரி கொள்கை", "Delivery Policy")}</Link>
          <Link href="/privacy-policy" className="hover:text-white">{t("தனியுரிமைக் கொள்கை", "Privacy Policy")}</Link>
          <Link href="/terms" className="hover:text-white">{t("விதிமுறைகள்", "Terms")}</Link>
        </div>
      </div>
    </footer>
  );
}
