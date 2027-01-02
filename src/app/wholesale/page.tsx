import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { WholesaleView } from "@/components/storefront/WholesaleView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildProductAggregateSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Country Sugar Wholesale Tamil Nadu | B2B Supply (Erode)",
  description:
    "Wholesale Kavundapadi Country Sugar (Nattu Sakkarai) for tea shops, bakeries, sweet shops, hotels, and distributors. 10 kg (₹70/kg), 30 kg (₹65/kg), 50 kg (₹63/kg), 100 kg (₹62/kg), and ton+ (1,000 kg+) bulk supply on custom quote.",
  alternates: { canonical: `${SITE_CONFIG.domain}/wholesale` }
};

export default function WholesalePage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Wholesale", path: "/wholesale" }
        ])}
      />
      <JsonLd data={{ "@context": "https://schema.org", ...buildProductAggregateSchema() }} />
      <WholesaleView />
    </StorefrontShell>
  );
}
