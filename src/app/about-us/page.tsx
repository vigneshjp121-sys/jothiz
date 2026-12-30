import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildOrganizationSchema } from "@/lib/seo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About JOTHIZ | Vadalur Vallalar Values & Kavundapadi Country Sugar",
  description:
    "Learn about JOTHIZ, rooted in Bommanpatti, Kavindapadi (Erode, Tamil Nadu), guided by honest trade, transparent weighing, and the compassionate values of Vadalur Vallalar.",
  alternates: { canonical: `${SITE_CONFIG.domain}/about-us` }
};

export default function AboutUsPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about-us" }
        ])}
      />
      <JsonLd data={{ "@context": "https://schema.org", ...buildOrganizationSchema() }} />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
        kicker="Bommanpatti, Kavindapadi • Erode"
        title="About JOTHIZ"
        subtitle="Direct retail and wholesale supply of Kavundapadi Country Sugar, guided by honest weighing, fair pricing, and respect for buyers and growers."
      />

      <section className="py-14">
        <div className="mx-auto max-w-[1180px] px-4 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
          <div className="space-y-4 text-sm sm:text-base text-brand-text leading-relaxed">
            <h2 className="text-2xl font-bold text-brand-green">Our Philosophy &amp; Roots</h2>
            <p>
              JOTHIZ operates from Bommanpatti, near Muthukumarasamy Temple in Kavindapadi (PO),
              Erode district, Tamil Nadu. Inspired by the values of compassion and honesty taught by
              Vadalur Vallalar, we focus on straightforward trade: clear per-kg pricing, sealed
              moisture-safe packs, and transparent weighing proof before dispatch.
            </p>
            <p>
              We supply both households (sealed 1 kg pouches, minimum 5 kg) and commercial buyers —
              tea shops, cafes, bakeries, sweet shops, hotels, and grocery retailers — with 10 kg,
              20 kg, 30 kg, 50 kg, and 100 kg bulk options.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-3">
              <div className="rounded-xl border border-brand-border bg-white p-4">
                <h3 className="font-bold text-brand-green mb-1">Honest Pricing</h3>
                <p className="text-xs text-brand-muted">
                  Published slab rates from ₹75/kg (5–9 kg) down to ₹62/kg (100 kg+). Freight/postal
                  receipts are shared transparently.
                </p>
              </div>
              <div className="rounded-xl border border-brand-border bg-white p-4">
                <h3 className="font-bold text-brand-green mb-1">Digital Weighing Proof</h3>
                <p className="text-xs text-brand-muted">
                  Bulk sack orders receive weighing video verification and LR or India Post receipt
                  copies prior to transit.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-4">
              <Link href="/country-sugar"><Button>Browse Packs</Button></Link>
              <Link href="/contact"><Button variant="outline">Contact JOTHIZ</Button></Link>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl overflow-hidden border border-brand-border bg-white shadow-md">
              <img
                src="/images/vadalur-vallalar.jpg"
                alt="Vadalur Vallalar — inspiration for honest and compassionate trade"
                width={500}
                height={500}
                className="w-full h-auto object-cover"
              />
            </div>
            <p className="text-xs text-center text-brand-muted">
              “அருட்பெருஞ்ஜோதி தனிப்பெருங்கருணை” — Values guiding our honest trade.
            </p>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
