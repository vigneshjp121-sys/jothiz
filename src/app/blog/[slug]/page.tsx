import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { SafeMarkdown } from "@/components/seo/SafeMarkdown";
import { JsonLd } from "@/components/seo/JsonLd";
import { FALLBACK_BLOG_POSTS } from "@/lib/blog-fallback";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function generateStaticParams() {
  return FALLBACK_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = FALLBACK_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.meta_description,
    alternates: { canonical: `${SITE_CONFIG.domain}/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.meta_description,
      publishedTime: post.published_at || undefined
    }
  };
}

export default async function BlogArticleStaticPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = FALLBACK_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.meta_description,
    inLanguage: post.lang,
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    author: { "@type": "Organization", name: post.author_name },
    publisher: {
      "@type": "Organization",
      name: "JOTHIZ",
      logo: { "@type": "ImageObject", url: `${SITE_CONFIG.domain}/jothiz_logo.png` }
    },
    mainEntityOfPage: `${SITE_CONFIG.domain}/blog/${post.slug}`
  };

  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.category, path: `/blog/${post.slug}` }
        ])}
      />
      <JsonLd data={articleSchema} />

      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-green hover:underline mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all articles
          </Link>

          <article className="rounded-3xl border border-brand-border bg-white p-6 sm:p-10 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge variant="gold">{post.category}</Badge>
              <Badge variant="outline">{post.lang === "ta" ? "தமிழ்" : "English"}</Badge>
              <span className="text-xs text-brand-muted">
                {post.author_name} • {formatDate(post.published_at)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-brand-green leading-snug mb-6">
              {post.title}
            </h1>
            <SafeMarkdown content={post.content_markdown} />
            <div className="mt-8 pt-6 border-t border-brand-border flex flex-wrap gap-3">
              <Link href="/country-sugar">
                <Button>Browse Packs &amp; Pricing</Button>
              </Link>
              <Link href="/wholesale">
                <Button variant="outline">Wholesale Supply</Button>
              </Link>
            </div>
          </article>
        </div>
      </section>
    </StorefrontShell>
  );
}
