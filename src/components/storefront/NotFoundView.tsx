"use client";

import React from "react";
import Link from "next/link";
import { useStorefront } from "@/context/StorefrontContext";
import { Button } from "@/components/ui/button";

export function NotFoundView() {
  const { t } = useStorefront();

  return (
    <section className="py-24 px-4">
      <div className="mx-auto max-w-lg text-center space-y-5">
        <p className="text-xs font-bold tracking-[0.2em] text-brand-gold-dark uppercase">
          {t("பிழை 404", "Error 404")}
        </p>
        <h1 className="text-3xl font-bold text-brand-green">
          {t("பக்கம் கிடைக்கவில்லை", "Page Not Found")}
        </h1>
        <p className="text-sm text-brand-muted leading-relaxed">
          {t(
            "நீங்கள் தேடிய பக்கம் மாற்றப்பட்டிருக்கலாம். கீழேயுள்ள இணைப்புகளில் சில்லறை மற்றும் மொத்த பேக்குகளைப் பார்க்கவும்.",
            "The page you requested may have moved. Browse our Kavundapadi country sugar retail and wholesale packs below."
          )}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/">
            <Button>{t("முகப்புக்குச் செல்ல", "Go to Homepage")}</Button>
          </Link>
          <Link href="/wholesale">
            <Button variant="outline">{t("மொத்த விற்பனை", "Wholesale Supply")}</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline">{t("தொடர்பு கொள்ள", "Contact Us")}</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
