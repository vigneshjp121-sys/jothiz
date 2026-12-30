"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Scale, ShoppingCart, Truck } from "lucide-react";
import type { Product } from "@/types";
import { useStorefront } from "@/context/StorefrontContext";
import { buildWhatsAppUrl } from "@/lib/config";
import { cn, formatInr } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";

export function ProductDetailClient({ product }: { product: Product }) {
  const { lang, t, addToCart, replaceCartAndCheckout } = useStorefront();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? 0);
  const variant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0]!;
  const title = lang === "ta" ? product.name_ta : product.name_en;
  const desc = lang === "ta" ? product.description_ta : product.description_en;
  const perKg = Math.round(variant.price_inr / variant.weight_kg);

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-[1180px] px-4">
        <Link
          href="/country-sugar"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-green hover:underline mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("அனைத்து பேக்குகளுக்கும் திரும்புக", "Back to all packs")}
        </Link>

        <div className="grid lg:grid-cols-2 gap-10 items-start">
          <div className="rounded-3xl overflow-hidden border border-brand-border bg-white shadow-sm">
            <OptimizedPicture
              src={variant.image_url || product.image_url}
              alt={title}
              width={640}
              height={480}
              priority
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold">{lang === "ta" ? product.short_label_ta : product.short_label_en}</Badge>
              <Badge variant="outline">SKU: {product.sku}</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-brand-green leading-tight">{title}</h1>
            <p className="text-sm sm:text-base text-brand-muted leading-relaxed">{desc}</p>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-3xl font-bold text-brand-green">{formatInr(variant.price_inr)}</span>
              <span className="text-sm font-semibold text-brand-brown bg-brand-gold-soft px-3 py-1 rounded-full">
                ₹{perKg}/kg
              </span>
            </div>

            {product.variants.length > 1 ? (
              <div>
                <p className="text-xs font-semibold text-brand-brown mb-2">
                  {t("எடையைத் தேர்ந்தெடுக்கவும்:", "Select Pack Weight:")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={cn(
                        "px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer",
                        v.id === variant.id
                          ? "border-brand-green bg-brand-green text-white"
                          : "border-brand-border bg-white text-brand-text hover:bg-brand-cream"
                      )}
                    >
                      {lang === "ta" ? v.label_ta : v.label_en}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" variant="outline" onClick={() => addToCart(variant.id, 1, true)}>
                <ShoppingCart className="h-4 w-4" />
                {t("கூடையில் சேர்க்க", "Add to Cart")}
              </Button>
              <Button size="lg" onClick={() => replaceCartAndCheckout(variant.id, 1)}>
                {t("இப்போதே ஆர்டர் செய்க", "Order Now")}
              </Button>
              <a
                href={buildWhatsAppUrl(
                  `Hello JOTHIZ, I would like pricing and dispatch details for ${product.name_en} (${variant.label_en}, ${formatInr(variant.price_inr)}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-whatsapp px-5 text-sm font-semibold text-white hover:bg-[#146c43]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-4 border-t border-brand-border text-xs text-brand-muted">
              <div className="flex items-start gap-2">
                <Scale className="h-4 w-4 text-brand-gold shrink-0 mt-0.5" />
                <span>
                  {t(
                    "மொத்த மூட்டைகளுக்கு டிஜிட்டல் எடை வீடியோ ஆதாரம் வழங்கப்படும்.",
                    "Digital weighing video proof shared before dispatch for bulk sacks."
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Truck className="h-4 w-4 text-brand-gold shrink-0 mt-0.5" />
                <span>
                  {t(
                    "10 km நேரடி டெலிவரி (கட்டணம் தனி), இந்தியா போஸ்ட் (5–20 kg), லாரி LR (30 kg+).",
                    "Local 10 km (fee extra), India Post (5–20 kg), Lorry LR (30 kg+)."
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
