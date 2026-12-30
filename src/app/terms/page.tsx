import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { TermsView } from "@/components/storefront/PolicyViews";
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
      <TermsView />
    </StorefrontShell>
  );
}
