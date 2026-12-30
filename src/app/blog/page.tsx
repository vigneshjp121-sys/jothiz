import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { BlogIndexView } from "@/components/storefront/BlogIndexView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Country Sugar Guides & Blog (Tamil & English)",
  description:
    "Factual guides on Nattu Sakkarai (country sugar): preparation, wholesale buying tips, storage methods, and retail pack comparison for Tamil Nadu buyers.",
  alternates: { canonical: `${SITE_CONFIG.domain}/blog` }
};

export default function BlogIndexPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" }
        ])}
      />
      <BlogIndexView />
    </StorefrontShell>
  );
}
