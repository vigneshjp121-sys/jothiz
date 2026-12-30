import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { TrackOrderForm } from "@/components/cart/TrackOrderModal";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check the dispatch status and LR/India Post reference for your JOTHIZ country sugar order using your Order ID and mobile number.",
  alternates: { canonical: `${SITE_CONFIG.domain}/track-order` }
};

export default function TrackOrderPage() {
  return (
    <StorefrontShell>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Track Order" }]}
        kicker="Verified Lookup"
        title="Track Your JOTHIZ Order"
        subtitle="Enter your Order Reference ID and the 10-digit mobile number used at checkout."
      />
      <section className="py-12">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm">
            <TrackOrderForm />
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
