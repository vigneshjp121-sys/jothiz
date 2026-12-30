import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { ProductCatalog } from "@/components/storefront/ProductCatalog";
import { PricingSlabTable } from "@/components/storefront/PricingSlabTable";
import { BulkSavingsCalculator } from "@/components/storefront/BulkSavingsCalculator";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildProductAggregateSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Country Sugar Wholesale Tamil Nadu | B2B Supply (Erode)",
  description:
    "Wholesale Kavundapadi Country Sugar (Nattu Sakkarai) for tea shops, bakeries, sweet shops, hotels, and grocery stores. 10 kg (₹70/kg), 30 kg (₹65/kg), 50 kg (₹63/kg), 100 kg (₹62/kg).",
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

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Wholesale Supply" }]}
        kicker="B2B Bulk Supply — Tamil Nadu"
        title="Wholesale Country Sugar for Tea Shops, Bakeries & Distributors"
        subtitle="Direct pricing from ₹62 to ₹70/kg across 10 kg, 20 kg, 30 kg, 50 kg, and 100 kg packs with digital weighing video and Lorry Parcel LR dispatch."
      />

      <ProductCatalog
        defaultFilter="bulk"
        heading={{ ta: "மொத்த & வணிக பேக்குகள்", en: "Commercial & Wholesale Packs" }}
      />

      <section className="py-12 bg-brand-cream-alt/50">
        <div className="mx-auto max-w-[1180px] px-4 space-y-10">
          <div>
            <h2 className="text-2xl font-bold text-brand-green mb-5">Wholesale Rate Slabs</h2>
            <PricingSlabTable />
          </div>

          <BulkSavingsCalculator />

          <div className="rounded-3xl border border-brand-border bg-white p-6 sm:p-10 shadow-sm">
            <h2 className="text-2xl font-bold text-brand-green mb-2">
              Request Wholesale Quote / Recurring Supply
            </h2>
            <p className="text-sm text-brand-muted mb-6">
              Share your business type, town, and expected kg requirement. We respond on WhatsApp or phone.
            </p>
            <EnquiryForm defaultType="wholesale" showBusinessFields />
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
