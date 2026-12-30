import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import { buildBreadcrumbSchema, buildOrganizationSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact JOTHIZ | Bommanpatti, Kavindapadi, Erode",
  description:
    "Reach JOTHIZ for retail and wholesale country sugar orders. Phone: +91 89033 26883, WhatsApp: +91 88386 62641, Email: jothizproducts@gmail.com.",
  alternates: { canonical: `${SITE_CONFIG.domain}/contact` }
};

export default function ContactPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" }
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: `${SITE_CONFIG.domain}/contact`,
          mainEntity: buildOrganizationSchema()
        }}
      />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        kicker="Direct Support"
        title="Contact JOTHIZ"
        subtitle="Questions about retail packs, bulk wholesale pricing, weighing videos, or dispatch receipts? Reach us directly."
      />

      <section className="py-12">
        <div className="mx-auto max-w-[1180px] px-4 grid lg:grid-cols-[0.9fr_1.1fr] gap-8">
          <div className="space-y-4">
            <div className="rounded-2xl border border-brand-border bg-white p-6 space-y-5 shadow-sm">
              <h2 className="text-xl font-bold text-brand-green">Business Address &amp; Direct Lines</h2>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="h-5 w-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">Location</p>
                  <a
                    href={SITE_CONFIG.contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-muted hover:text-brand-green"
                  >
                    {SITE_CONFIG.contact.addressLine1}
                    <br />
                    {SITE_CONFIG.contact.addressLine2}
                    <br />
                    {SITE_CONFIG.contact.cityState}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Phone className="h-5 w-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">Phone (Sales)</p>
                  <a href={SITE_CONFIG.contact.phoneHref} className="text-brand-green font-semibold hover:underline">
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <MessageCircle className="h-5 w-5 text-whatsapp shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">WhatsApp Orders &amp; Dispatch</p>
                  <a
                    href={buildWhatsAppUrl("Hello JOTHIZ, I would like to enquire about country sugar.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-whatsapp font-semibold hover:underline"
                  >
                    {SITE_CONFIG.contact.whatsappDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Mail className="h-5 w-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">Email</p>
                  <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-brand-green hover:underline">
                    {SITE_CONFIG.contact.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-brand-green mb-2">Send an Enquiry</h2>
            <p className="text-sm text-brand-muted mb-5">
              For bulk orders, please share your town and expected quantity in kg.
            </p>
            <EnquiryForm defaultType="general" showBusinessFields />
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
