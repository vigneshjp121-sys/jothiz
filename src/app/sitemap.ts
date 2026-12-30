import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/config";
import { FALLBACK_PRODUCTS } from "@/lib/catalog-fallback";
import { FALLBACK_BLOG_POSTS } from "@/lib/blog-fallback";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-30");
  const staticPages: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/country-sugar", changeFrequency: "monthly", priority: 0.9 },
    { path: "/retail", changeFrequency: "weekly", priority: 0.9 },
    { path: "/wholesale", changeFrequency: "weekly", priority: 0.9 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
    { path: "/about-us", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
    { path: "/track-order", changeFrequency: "monthly", priority: 0.5 },
    { path: "/delivery-policy", changeFrequency: "monthly", priority: 0.6 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.4 }
  ];

  const productPages = FALLBACK_PRODUCTS.map((p) => ({
    url: `${SITE_CONFIG.domain}/products/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8
  }));

  const blogPages = FALLBACK_BLOG_POSTS.map((b) => ({
    url: `${SITE_CONFIG.domain}/blog/${b.slug}`,
    lastModified: b.published_at ? new Date(b.published_at) : now,
    changeFrequency: "monthly" as const,
    priority: 0.75
  }));

  return [
    ...staticPages.map((p) => ({
      url: `${SITE_CONFIG.domain}${p.path}`,
      lastModified: now,
      changeFrequency: p.changeFrequency,
      priority: p.priority
    })),
    ...productPages,
    ...blogPages
  ];
}
