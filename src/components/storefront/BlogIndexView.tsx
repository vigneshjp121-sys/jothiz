"use client";

import React from "react";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { BlogListClient } from "@/components/storefront/BlogListClient";

export function BlogIndexView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("வழிகாட்டி / Blog", "Blog") }
        ]}
        kicker={t("வழிகாட்டிகள் & தகவல்கள்", "Guides & Knowledge")}
        title={t("நாட்டுச் சர்க்கரை வழிகாட்டி (தமிழ் & English)", "Country Sugar Guides (Tamil & English)")}
        subtitle={t(
          "குடும்பங்கள், டீக்கடைகள், பேக்கரிகள், இனிப்பகங்கள் மற்றும் மொத்த வாங்குபவர்களுக்கான பயனுள்ள கட்டுரைகள்.",
          "Practical, factual articles for households, tea shops, bakeries, sweet shops, and wholesale buyers."
        )}
      />
      <section className="py-12">
        <div className="mx-auto max-w-[1180px] px-4">
          <BlogListClient />
        </div>
      </section>
    </>
  );
}
