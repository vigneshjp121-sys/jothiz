"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";

export interface BilingualFaqItem {
  qTa: string;
  aTa: string;
  q: string;
  a: string;
}

export function FaqView({ faqs }: { faqs: BilingualFaqItem[] }) {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("கேள்விகள் (FAQ)", "FAQ") }
        ]}
        kicker={t("பயனுள்ள பதில்கள்", "Helpful Answers")}
        title={t("அடிக்கடி கேட்கப்படும் கேள்விகள்", "Frequently Asked Questions")}
        subtitle={t(
          "JOTHIZ கவுந்தப்பாடி நாட்டுச் சர்க்கரை ஆர்டர் குறித்த தெளிவான பதில்கள்.",
          "Clear, factual answers about ordering Kavundapadi Country Sugar from JOTHIZ."
        )}
      />

      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4 space-y-4">
          {faqs.map((f, idx) => (
            <details
              key={idx}
              open={idx < 2}
              className="group rounded-2xl border border-brand-border bg-white p-5 shadow-sm"
            >
              <summary className="font-semibold text-brand-green cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{t(f.qTa, f.q)}</span>
                <span className="text-brand-gold text-lg leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-brand-muted leading-relaxed">{t(f.aTa, f.a)}</p>
            </details>
          ))}

          <div className="pt-6 text-center">
            <p className="text-sm text-brand-muted mb-3">
              {t("வேறு ஏதேனும் கேள்வி உள்ளதா?", "Have another question?")}
            </p>
            <Link href="/contact">
              <Button>{t("JOTHIZ-ஐ தொடர்பு கொள்ள", "Contact JOTHIZ")}</Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
