import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Delivery, Shipping & Return Policy",
  description:
    "Shipping modes (10 km direct delivery, India Post 5–20 kg, Lorry Parcel 30 kg+, direct pick-up), weighing proof, and return policy for JOTHIZ Country Sugar.",
  alternates: { canonical: `${SITE_CONFIG.domain}/delivery-policy` }
};

export default function DeliveryPolicyPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Delivery Policy", path: "/delivery-policy" }
        ])}
      />
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Delivery Policy" }]}
        title="Delivery, Shipping & Return Policy"
        subtitle="Transparent shipping modes and receipt-based freight charges from Bommanpatti, Kavindapadi."
      />
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4 space-y-6">
          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 space-y-5 text-sm leading-relaxed">
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">1. Delivery Modes</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-brand-muted">
                <li><strong className="text-brand-text">Direct Farm Pick-up (Bommanpatti, Kavindapadi):</strong> No delivery fee. Confirm stock timing before visiting.</li>
                <li><strong className="text-brand-text">Within 10 km Local Delivery:</strong> Distance and weight-based fee confirmed via WhatsApp before dispatch.</li>
                <li><strong className="text-brand-text">India Post Parcel (5–20 kg):</strong> Actual India Post receipt charges apply.</li>
                <li><strong className="text-brand-text">Lorry Parcel Transport (30 kg+):</strong> Dispatched via VRL / ABT / ARC / Kranti (or buyer-preferred carrier) to the nearest town godown at actual LR freight charges.</li>
              </ul>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">2. Dispatch Verification</h2>
              <p className="text-brand-muted">
                Before dispatch, bulk sack orders receive a digital weighing video and a copy of the
                India Post receipt or Lorry Receipt (LR) via WhatsApp.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">3. Damaged Transit / Issues</h2>
              <p className="text-brand-muted">
                If a pouch or sack arrives torn or wet during transit, please take an unboxing photo
                or short video immediately and share it on WhatsApp ({SITE_CONFIG.contact.whatsappDisplay})
                within 48 hours of delivery so we can review and assist promptly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
