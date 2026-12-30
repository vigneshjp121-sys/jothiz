import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { RetailView } from "@/components/storefront/RetailView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildProductAggregateSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Buy Country Sugar Online (Retail 5–9 kg Pouches)",
  description:
    "Order Kavundapadi Country Sugar (Nattu Sakkarai) in sealed 1 kg pouches (minimum 5 kg order at ₹75/kg). Home delivery within 10 km (fee extra) or India Post parcel.",
  alternates: { canonical: `${SITE_CONFIG.domain}/retail` }
};

export default function RetailPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Retail", path: "/retail" }
        ])}
      />
      <JsonLd data={{ "@context": "https://schema.org", ...buildProductAggregateSchema() }} />
      <RetailView />
    </StorefrontShell>
  );
}
