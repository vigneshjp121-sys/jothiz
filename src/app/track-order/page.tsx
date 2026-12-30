import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { TrackOrderView } from "@/components/storefront/TrackOrderView";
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
      <TrackOrderView />
    </StorefrontShell>
  );
}
