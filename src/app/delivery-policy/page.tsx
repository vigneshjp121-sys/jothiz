import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { DeliveryPolicyView } from "@/components/storefront/PolicyViews";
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
      <DeliveryPolicyView />
    </StorefrontShell>
  );
}
