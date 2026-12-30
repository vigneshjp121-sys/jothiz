"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface PageHeroProps {
  breadcrumbs: Array<{ label: string; href?: string }>;
  kicker?: string;
  title: string;
  subtitle?: string;
}

export function PageHero({ breadcrumbs, kicker, title, subtitle }: PageHeroProps) {
  return (
    <section className="bg-brand-green text-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1180px] px-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-brand-gold-soft mb-4">
          {breadcrumbs.map((b, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 ? <ChevronRight className="h-3.5 w-3.5 opacity-70" /> : null}
              {b.href ? (
                <Link href={b.href} className="hover:text-white underline-offset-2 hover:underline">
                  {b.label}
                </Link>
              ) : (
                <span className="text-white/90">{b.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
        {kicker ? (
          <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-gold-soft mb-3">
            {kicker}
          </p>
        ) : null}
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight max-w-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-3 text-sm sm:text-base text-brand-cream/85 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        ) : null}
      </div>
    </section>
  );
}
