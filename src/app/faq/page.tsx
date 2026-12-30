import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildFaqSchema } from "@/lib/seo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) | JOTHIZ Country Sugar",
  description:
    "Answers to common questions on minimum order quantity, wholesale pricing slabs, India Post & lorry parcel dispatch, weighing proof, and payment options.",
  alternates: { canonical: `${SITE_CONFIG.domain}/faq` }
};

const FAQS = [
  {
    q: "What is the minimum order quantity (MOQ)?",
    a: "The minimum order quantity is 5 kg (5 × 1 kg sealed pouches at ₹75/kg = ₹375)."
  },
  {
    q: "How do the wholesale pricing tiers work?",
    a: "Pricing decreases automatically based on total cart weight: 5–9 kg at ₹75/kg, 10–29 kg at ₹70/kg, 30–49 kg at ₹65/kg, 50–99 kg at ₹63/kg, and 100 kg+ at ₹62/kg."
  },
  {
    q: "Is delivery free?",
    a: "Direct farm pick-up at Bommanpatti, Kavindapadi has no delivery fee. Direct local delivery within 10 km carries a distance/weight-based charge. Outstation orders are sent via India Post (5–20 kg) or Lorry Parcel (30 kg+) at actual receipt charges."
  },
  {
    q: "Do you share weighing proof before dispatching bulk sacks?",
    a: "Yes. For 30 kg, 50 kg, and 100 kg orders, we share a digital weighing video along with the India Post receipt or Lorry Receipt (LR) copy on WhatsApp."
  },
  {
    q: "Which transport carriers do you use for wholesale orders?",
    a: "For 30 kg and above outstation orders across Tamil Nadu, we dispatch through lorry parcel services such as VRL, ABT, ARC, or Kranti to your nearest town godown."
  },
  {
    q: "How can I track my order?",
    a: "Use the Track Order tool in the navigation bar or visit /track-order. For privacy, both your Order Reference ID (e.g., JTZ-20261230-XXXXX) and the 10-digit mobile number used for the order are required."
  },
  {
    q: "Are your products GI-tagged or organic certified?",
    a: "We do not publish unverified certification claims. Only verified and documented details are listed on JOTHIZ pages and product labels."
  }
];

export default function FaqPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq" }
        ])}
      />
      <JsonLd data={buildFaqSchema(FAQS)} />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
        kicker="Helpful Answers"
        title="Frequently Asked Questions"
        subtitle="Clear, factual answers about ordering Kavundapadi Country Sugar from JOTHIZ."
      />

      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4 space-y-4">
          {FAQS.map((f, idx) => (
            <details
              key={idx}
              open={idx < 2}
              className="group rounded-2xl border border-brand-border bg-white p-5 shadow-sm"
            >
              <summary className="font-semibold text-brand-green cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{f.q}</span>
                <span className="text-brand-gold text-lg leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-sm text-brand-muted leading-relaxed">{f.a}</p>
            </details>
          ))}

          <div className="pt-6 text-center">
            <p className="text-sm text-brand-muted mb-3">Have another question?</p>
            <Link href="/contact"><Button>Contact JOTHIZ</Button></Link>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
