"use client";

import React from "react";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { TrackOrderForm } from "@/components/cart/TrackOrderModal";

export function TrackOrderView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("ஆர்டர் நிலை", "Track Order") }
        ]}
        kicker={t("பாதுகாப்பான தேடல்", "Verified Lookup")}
        title={t("உங்கள் JOTHIZ ஆர்டர் நிலையை அறிக", "Track Your JOTHIZ Order")}
        subtitle={t(
          "உங்கள் ஆர்டர் எண் மற்றும் ஆர்டரில் பயன்படுத்திய 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
          "Enter your Order Reference ID and the 10-digit mobile number used at checkout."
        )}
      />
      <section className="py-12">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm">
            <TrackOrderForm />
          </div>
        </div>
      </section>
    </>
  );
}
