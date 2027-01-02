import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { HomeView } from "@/components/storefront/HomeView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildOrganizationSchema, buildProductAggregateSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "JOTHIZ | Kavundapadi Country Sugar (நாட்டுச் சர்க்கரை) — Retail & Wholesale",
  description:
    "Buy Kavundapadi Country Sugar (Nattu Sakkarai) directly from JOTHIZ, Erode. Retail 1 kg pouches (min 5 kg at ₹75/kg), wholesale 10–100 kg sacks (₹62–₹70/kg), and ton+ (1,000 kg+) bulk supply.",
  alternates: { canonical: `${SITE_CONFIG.domain}/` }
};

export default function HomePage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      {
        "@type": "WebSite",
        "@id": `${SITE_CONFIG.domain}/#website`,
        url: `${SITE_CONFIG.domain}/`,
        name: "JOTHIZ — Kavundapadi Country Sugar",
        inLanguage: ["ta", "en"],
        publisher: { "@id": `${SITE_CONFIG.domain}/#organization` }
      },
      buildProductAggregateSchema()
    ]
  };

  return (
    <StorefrontShell>
      <JsonLd data={schema} />
      <HomeView />
    </StorefrontShell>
  );
}
