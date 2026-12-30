"use client";

import React, { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, MessageCircle, X } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { buildWhatsAppUrl } from "@/lib/config";
import { formatInr, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/card";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";

interface ProductCatalogProps {
  defaultFilter?: "all" | "retail" | "commercial" | "wholesale" | "bulk";
  showFilters?: boolean;
  heading?: { ta: string; en: string };
}

export function ProductCatalog({
  defaultFilter = "all",
  showFilters = true,
  heading
}: ProductCatalogProps) {
  const { lang, t, products, openVariantPicker } = useStorefront();
  const [filter, setFilter] = useState(defaultFilter);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const filtered = useMemo(() => {
    const q = deferredSearch.toLowerCase().trim();
    return products.filter((p) => {
      const matchCat =
        filter === "all" ||
        p.category === filter ||
        (filter === "bulk" && (p.category === "commercial" || p.category === "wholesale"));
      if (!matchCat) return false;
      if (!q) return true;
      return (
        p.name_en.toLowerCase().includes(q) ||
        p.name_ta.toLowerCase().includes(q) ||
        p.description_en.toLowerCase().includes(q) ||
        p.variants.some((v) => `${v.weight_kg} kg`.includes(q))
      );
    });
  }, [filter, products, deferredSearch]);

  const filterButtons: Array<{ key: typeof filter; ta: string; en: string }> = [
    { key: "all", ta: "அனைத்தும்", en: "All Packs" },
    { key: "retail", ta: "சில்லறை (5–9 kg)", en: "Retail (5–9 kg)" },
    { key: "commercial", ta: "வணிகம் (10–20 kg)", en: "Commercial (10–20 kg)" },
    { key: "wholesale", ta: "மொத்தம் (30–100 kg)", en: "Wholesale (30–100 kg)" }
  ];

  return (
    <section id="products" className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1180px] px-4">
        {heading ? (
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-green">
              {t(heading.ta, heading.en)}
            </h2>
          </div>
        ) : null}

        {showFilters ? (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product category filter">
              {filterButtons.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === b.key}
                  onClick={() => setFilter(b.key)}
                  className={cn(
                    "px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer",
                    filter === b.key
                      ? "bg-brand-green text-white border-brand-green"
                      : "bg-white text-brand-brown border-brand-border hover:bg-brand-cream-alt"
                  )}
                >
                  {t(b.ta, b.en)}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="h-4 w-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("பேக் அளவு தேடு (எ.கா. 30 kg)", "Search packs (e.g. 30 kg)")}
                aria-label="Search country sugar packs"
                className="pl-9 pr-8"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-text cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-brand-border bg-white p-10 text-center space-y-3">
            <p className="text-brand-muted">
              {t("தேடிய பேக் கிடைக்கவில்லை.", "No matching packs found.")}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFilter("all");
                setSearch("");
              }}
            >
              {t("வடிகட்டிகளை அழி", "Clear Filters")}
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => {
              const title = lang === "ta" ? p.name_ta : p.name_en;
              const desc = lang === "ta" ? p.description_ta : p.description_en;
              const cat = lang === "ta" ? p.short_label_ta : p.short_label_en;
              const firstV = p.variants[0];
              if (!firstV) return null;
              const perKg = Math.round(firstV.price_inr / firstV.weight_kg);
              const waText =
                lang === "ta"
                  ? `வணக்கம் JOTHIZ, "${p.name_ta}" (${formatInr(firstV.price_inr)}) பற்றிய விலை & டெலிவரி விவரங்கள் தேவை.`
                  : `Hello JOTHIZ, I would like pricing and delivery details for "${p.name_en}" (${formatInr(firstV.price_inr)}).`;

              return (
                <article
                  key={p.id}
                  className="group rounded-2xl border border-brand-border bg-white overflow-hidden shadow-[0_2px_10px_rgba(24,51,33,0.05)] hover:shadow-[0_12px_28px_rgba(24,51,33,0.11)] transition-all flex flex-col"
                >
                  <Link href={`/products/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-brand-cream-alt">
                    <OptimizedPicture
                      src={p.image_url}
                      alt={title}
                      width={480}
                      height={360}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <Badge variant={p.is_featured ? "gold" : "default"}>
                        {p.is_featured ? t("பிரபலம்", "Popular") : `${firstV.weight_kg} kg`}
                      </Badge>
                      {p.in_stock === false ? (
                        <Badge variant="danger">{t("கையிருப்பு இல்லை", "Out of Stock")}</Badge>
                      ) : null}
                    </div>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-gold-dark mb-1">
                      {cat}
                    </p>
                    <h3 className="text-base font-bold text-brand-text leading-snug mb-2">
                      <Link href={`/products/${p.slug}`} className="hover:text-brand-green transition-colors">
                        {title}
                      </Link>
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-muted leading-relaxed mb-4 line-clamp-3">
                      {desc}
                    </p>

                    <div className="mt-auto space-y-3">
                      <div className="flex items-baseline justify-between pt-3 border-t border-brand-border/70">
                        <span className="text-xl font-bold text-brand-green">
                          {formatInr(firstV.price_inr)}
                          {p.variants.length > 1 ? "+" : ""}
                        </span>
                        <span className="text-xs font-semibold text-brand-brown bg-brand-gold-soft px-2 py-0.5 rounded-full">
                          ₹{perKg}/kg
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={p.in_stock === false}
                          onClick={() => openVariantPicker(p.id, false)}
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          {t("கூடையில் சேர்க்க", "Add to Cart")}
                        </Button>
                        <Button
                          size="sm"
                          disabled={p.in_stock === false}
                          onClick={() => openVariantPicker(p.id, true)}
                        >
                          {t("ஆர்டர் செய்க", "Order Now")}
                        </Button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-brand-muted pt-1">
                        <span>{t("நேரடி கட்டணம் / COD", "Direct Pay / COD")}</span>
                        <a
                          href={buildWhatsAppUrl(waText)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-whatsapp hover:underline"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {t("WhatsApp விசாரணை", "WhatsApp Enquiry")}
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
