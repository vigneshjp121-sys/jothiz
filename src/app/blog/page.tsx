import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { PageHero } from "@/components/layout/PageHero";
import { BlogListClient } from "@/components/storefront/BlogListClient";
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
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        kicker="Guides & Knowledge"
        title="Country Sugar Guides (Tamil & English)"
        subtitle="Practical, factual articles for households, tea shops, bakeries, sweet shops, and wholesale buyers."
      />
      <section className="py-12">
        <div className="mx-auto max-w-[1180px] px-4">
          <BlogListClient />
        </div>
      </section>
    </StorefrontShell>
  );
}
