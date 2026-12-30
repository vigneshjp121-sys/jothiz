import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PrivacyPolicyView } from "@/components/storefront/PolicyViews";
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
      <PrivacyPolicyView />
    </StorefrontShell>
  );
}
