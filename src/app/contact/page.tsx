import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ContactView } from "@/components/storefront/ContactView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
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
      <ContactView />
    </StorefrontShell>
  );
}
