"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogPostSummary } from "@/types";
import { FALLBACK_BLOG_POSTS } from "@/lib/blog-fallback";
import { SITE_CONFIG } from "@/lib/config";
import { cn, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useStorefront } from "@/context/StorefrontContext";

export function BlogListClient() {
  const { t } = useStorefront();
  const [posts, setPosts] = useState<BlogPostSummary[]>(FALLBACK_BLOG_POSTS);
  const [langFilter, setLangFilter] = useState<"all" | "en" | "ta">("all");
  const staticSlugs = new Set(FALLBACK_BLOG_POSTS.map((p) => p.slug));

  useEffect(() => {
    if (!SITE_CONFIG.apiBaseUrl) return;
    let cancelled = false;
    fetch(`${SITE_CONFIG.apiBaseUrl}/api/blog`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { ok?: boolean; posts?: BlogPostSummary[] } | null) => {
        if (!cancelled && data?.ok && Array.isArray(data.posts) && data.posts.length > 0) {
          setPosts(data.posts);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = posts.filter((p) => langFilter === "all" || p.lang === langFilter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", t("அனைத்து கட்டுரைகள்", "All Articles")],
            ["en", "English"],
            ["ta", "தமிழ்"]
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setLangFilter(k)}
            className={cn(
              "px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer",
              langFilter === k
                ? "bg-brand-green text-white border-brand-green"
                : "bg-white text-brand-brown border-brand-border hover:bg-brand-cream-alt"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((post) => {
          const href = staticSlugs.has(post.slug)
            ? `/blog/${post.slug}`
            : `/blog/article?slug=${encodeURIComponent(post.slug)}`;
          return (
            <article
              key={post.slug}
              className="rounded-2xl border border-brand-border bg-white p-6 flex flex-col shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="gold">{post.category}</Badge>
                <Badge variant="outline">{post.lang === "ta" ? "தமிழ்" : "English"}</Badge>
              </div>
              <h2 className="text-lg font-bold text-brand-green leading-snug mb-2">
                <Link href={href} className="hover:underline">
                  {post.title}
                </Link>
              </h2>
              <p className="text-sm text-brand-muted leading-relaxed mb-4">{post.excerpt}</p>
              <div className="mt-auto flex items-center justify-between pt-3 border-t border-brand-border/60 text-xs">
                <span className="text-brand-muted">{formatDate(post.published_at)}</span>
                <Link
                  href={href}
                  className="inline-flex items-center gap-1 font-semibold text-brand-green hover:underline"
                >
                  {t("கட்டுரையைப் படிக்க", "Read Article")} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
