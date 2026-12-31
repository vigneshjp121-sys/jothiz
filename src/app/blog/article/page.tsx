"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { BlogPost } from "@/types";
import { FALLBACK_BLOG_POSTS } from "@/lib/blog-fallback";
import { SITE_CONFIG } from "@/lib/config";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { SafeMarkdown } from "@/components/seo/SafeMarkdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

function DynamicArticleReader() {
  const params = useSearchParams();
  const slug = params.get("slug") || "what-is-nattu-sakkarai";
  return <ArticleContent key={slug} slug={slug} />;
}

function ArticleContent({ slug }: { slug: string }) {
  const [post, setPost] = useState<BlogPost | null>(
    () => FALLBACK_BLOG_POSTS.find((p) => p.slug === slug) || null
  );
  const [loading, setLoading] = useState(!post && Boolean(SITE_CONFIG.apiBaseUrl));

  useEffect(() => {
    if (!SITE_CONFIG.apiBaseUrl) return;
    let cancelled = false;
    fetch(`${SITE_CONFIG.apiBaseUrl}/api/blog/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { ok?: boolean; post?: BlogPost } | null) => {
        if (!cancelled && data?.ok && data.post) setPost(data.post);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="rounded-3xl border border-brand-border bg-white p-10 text-center text-sm text-brand-muted">
        Loading article...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="rounded-3xl border border-brand-border bg-white p-10 text-center space-y-4">
        <h1 className="text-2xl font-bold text-brand-green">Article Not Found</h1>
        <Link href="/blog">
          <Button>Return to Blog</Button>
        </Link>
      </div>
    );
  }

  return (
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
      <div className="mt-8 pt-6 border-t border-brand-border">
        <Link href="/country-sugar">
          <Button>Browse Packs &amp; Pricing</Button>
        </Link>
      </div>
    </article>
  );
}

export default function DynamicBlogArticlePage() {
  return (
    <StorefrontShell>
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-green hover:underline mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all articles
          </Link>
          <Suspense
            fallback={
              <div className="rounded-3xl border border-brand-border bg-white p-10 text-center text-sm text-brand-muted">
                Loading article...
              </div>
            }
          >
            <DynamicArticleReader />
          </Suspense>
        </div>
      </section>
    </StorefrontShell>
  );
}
