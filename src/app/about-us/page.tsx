import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { AboutUsView } from "@/components/storefront/AboutUsView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildOrganizationSchema } from "@/lib/seo";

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
      <AboutUsView />
    </StorefrontShell>
  );
}
