import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms governing orders, pricing confirmation, dispatch, cancellations, and website usage for JOTHIZ.",
  alternates: { canonical: `${SITE_CONFIG.domain}/terms` }
};

export default function TermsPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms" }
        ])}
      />
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
        title="Terms & Conditions"
        subtitle="Last updated: December 2026"
      />
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-brand-muted">
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">1. Pricing &amp; Order Confirmation</h2>
              <p>
                Displayed prices reflect listed slab rates (₹62–₹75/kg) excluding transport/freight
                charges. Final order totals are verified by the JOTHIZ backend pricing engine and
                confirmed along with stock availability via WhatsApp or phone prior to dispatch.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">2. Minimum Order &amp; Cancellations</h2>
              <p>
                Minimum order quantity is 5 kg. Orders may be modified or cancelled before dispatch
                by contacting {SITE_CONFIG.contact.phoneDisplay} or WhatsApp{" "}
                {SITE_CONFIG.contact.whatsappDisplay}.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">3. Product Information Accuracy</h2>
              <p>
                Because country sugar is an agricultural product, natural colour tone and grain
                texture may vary slightly across seasonal batches. We do not make medical, cure, or
                unverified certification claims.
              </p>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
