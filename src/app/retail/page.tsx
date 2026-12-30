import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { ProductCatalog } from "@/components/storefront/ProductCatalog";
import { PricingSlabTable } from "@/components/storefront/PricingSlabTable";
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

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Retail Packs" }]}
        kicker="Family & Trial Orders"
        title="Buy Country Sugar Online — Retail 5–9 kg Pouches"
        subtitle="Individual moisture-sealed 1 kg pouches packed fresh for households and trial buyers. Minimum order 5 kg (₹75/kg). Upgrade to 10 kg for ₹70/kg."
      />

      <ProductCatalog defaultFilter="retail" />

      <section className="py-12 bg-brand-cream-alt/50">
        <div className="mx-auto max-w-[1180px] px-4">
          <h2 className="text-2xl font-bold text-brand-green mb-6">Save More With Higher Weight Slabs</h2>
          <PricingSlabTable />
        </div>
      </section>
    </StorefrontShell>
  );
}
