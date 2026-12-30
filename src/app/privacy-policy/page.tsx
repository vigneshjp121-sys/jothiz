import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How JOTHIZ handles order details, enquiries, analytics consent, and data protection.",
  alternates: { canonical: `${SITE_CONFIG.domain}/privacy-policy` }
};

export default function PrivacyPolicyPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" }
        ])}
      />
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
        title="Privacy Policy"
        subtitle="Last updated: December 2026"
      />
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-brand-muted">
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">Information We Collect</h2>
              <p>
                When you place an order or submit an enquiry, we collect your name, 10-digit mobile
                number, delivery address, PIN code, and optional email/business name solely to fulfill
                your request, issue receipts, and coordinate delivery.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">Analytics &amp; Cookies</h2>
              <p>
                Analytics scripts (GTM, GA4, Meta Pixel) stay paused until you click Accept Analytics.
                We enforce a strict non-PII allow-list so phone numbers, emails, names, and street
                addresses are never sent to browser analytics tools.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">Data Security &amp; Contact</h2>
              <p>
                Order tracking requires both your Order Reference ID and matching mobile number.
                Admin access uses encrypted PBKDF2 password hashes and HttpOnly sessions. For data
                correction or deletion requests, email{" "}
                <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-brand-green underline">
                  {SITE_CONFIG.contact.email}
                </a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
