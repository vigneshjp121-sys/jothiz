import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { PricingSlabTable } from "@/components/storefront/PricingSlabTable";
import { ProductCatalog } from "@/components/storefront/ProductCatalog";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildProductAggregateSchema } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";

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

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Country Sugar" }]}
        kicker="கவுந்தப்பாடி நாட்டுச் சர்க்கரை"
        title="Kavundapadi Country Sugar (Nattu Sakkarai)"
        subtitle="Traditional unrefined cane sweetener supplied directly from Kavindapadi, Erode in sealed retail pouches and lined bulk sacks."
      />

      <section className="py-12">
        <div className="mx-auto max-w-[1180px] px-4 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4 text-sm sm:text-base text-brand-text leading-relaxed">
            <h2 className="text-2xl font-bold text-brand-green">What Is Traditional Country Sugar?</h2>
            <p>
              Nattu Sakkarai (country sugar / cane jaggery powder) is made by extracting sugarcane
              juice, concentrating it in wide open pans, cooling the thickened syrup, and grinding
              it into golden-brown granules. Unlike refined white sugar, it retains the natural
              molasses aroma and colour traditionally preferred across Tamil Nadu kitchens.
            </p>
            <h3 className="text-lg font-semibold text-brand-brown pt-2">Common Culinary Uses</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm">
              <li>Filter coffee, tea, milk, and traditional malt drinks</li>
              <li>Payasam, pongal, adhirasam, paniyaram, and festive sweets</li>
              <li>Bakery items, sweet shops, tea stalls, and hotel kitchens</li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-3">
              <Link href="/retail"><Button variant="outline">Retail Packs (5–9 kg)</Button></Link>
              <Link href="/wholesale"><Button>Wholesale Supply (10–100+ kg)</Button></Link>
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden border border-brand-border shadow-md">
            <OptimizedPicture
              src="/images/jothiz-pouches-4.jpg"
              alt="Kavundapadi Country Sugar golden-brown granular texture"
              width={600}
              height={450}
              priority
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-10 bg-brand-cream-alt/50">
        <div className="mx-auto max-w-[1180px] px-4">
          <h2 className="text-2xl font-bold text-brand-green mb-6">Pack-Wise Rate Comparison</h2>
          <PricingSlabTable />
        </div>
      </section>

      <ProductCatalog />
    </StorefrontShell>
  );
}
