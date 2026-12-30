import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CountrySugarView } from "@/components/storefront/CountrySugarView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildProductAggregateSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Kavundapadi Country Sugar (Nattu Sakkarai) | JOTHIZ Erode",
  description:
    "Complete guide and pack pricing for traditional Kavundapadi Country Sugar (Nattu Sakkarai) from Erode. Compare 5 kg retail pouches to 100 kg wholesale sacks (₹62–₹75/kg).",
  alternates: { canonical: `${SITE_CONFIG.domain}/country-sugar` }
};

export default function CountrySugarPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Country Sugar", path: "/country-sugar" }
        ])}
      />
      <JsonLd data={{ "@context": "https://schema.org", ...buildProductAggregateSchema() }} />
      <CountrySugarView />
    </StorefrontShell>
  );
}
