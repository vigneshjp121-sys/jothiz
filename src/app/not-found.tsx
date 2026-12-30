import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { NotFoundView } from "@/components/storefront/NotFoundView";

export const metadata: Metadata = {
  title: "Page Not Found (404)",
  robots: { index: false, follow: false }
};

export default function NotFound() {
  return (
    <StorefrontShell>
      <NotFoundView />
    </StorefrontShell>
  );
}
