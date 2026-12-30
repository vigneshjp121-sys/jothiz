"use client";

import React, { useEffect, useState } from "react";
import { MessageSquareQuote } from "lucide-react";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import { useStorefront } from "@/context/StorefrontContext";
import type { Testimonial } from "@/types";

export function TestimonialsSection() {
  const { lang, t } = useStorefront();
  const [items, setItems] = useState<Testimonial[]>([]);

  useEffect(() => {
    if (!SITE_CONFIG.apiBaseUrl) return;
    let cancelled = false;
    fetch(`${SITE_CONFIG.apiBaseUrl}/api/testimonials`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { ok?: boolean; testimonials?: Testimonial[] } | null) => {
        if (!cancelled && data?.ok && Array.isArray(data.testimonials)) {
          setItems(data.testimonials);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1180px] px-4">
        <div className="text-center max-w-xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-green">
            {t("சரிபார்க்கப்பட்ட வாடிக்கையாளர் கருத்துகள்", "Verified Customer Feedback")}
          </h2>
        </div>

        {items.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => {
              const quote = lang === "ta" && item.quote_ta ? item.quote_ta : item.quote_en;
              const meta = [item.customer_role, item.city].filter(Boolean).join(" • ");
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm"
                >
                  <MessageSquareQuote className="h-5 w-5 text-brand-gold mb-3" />
                  <p className="text-sm text-brand-text leading-relaxed">“{quote}”</p>
                  <p className="mt-4 text-sm font-bold text-brand-green">{item.customer_name}</p>
                  {meta ? <p className="text-xs text-brand-muted">{meta}</p> : null}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-brand-border bg-white p-8 text-center max-w-2xl mx-auto">
            <p className="text-sm text-brand-muted leading-relaxed">
              {t(
                "நாங்கள் வாடிக்கையாளர் அனுமதியுடன் கூடிய உண்மையான கருத்துகளை மட்டுமே வெளியிடுகிறோம். எங்களிடம் ஆர்டர் செய்திருந்தால், உங்கள் அனுபவத்தை WhatsApp-ல் பகிரலாம்.",
                "We publish only verified customer reviews collected with explicit consent. Already ordered from JOTHIZ? Share your honest feedback with us on WhatsApp."
              )}
            </p>
            <a
              href={buildWhatsAppUrl("Hello JOTHIZ, here is my feedback on my country sugar order:")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex mt-4 text-sm font-semibold text-whatsapp hover:underline"
            >
              {t("WhatsApp-ல் கருத்து பகிர்க →", "Share Feedback on WhatsApp →")}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
