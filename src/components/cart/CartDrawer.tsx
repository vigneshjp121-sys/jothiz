"use client";

import React, { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { formatInr } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";

export function CartDrawer() {
  const {
    lang,
    t,
    cartOpen,
    setCartOpen,
    cartSummary,
    updateCartQty,
    removeFromCart,
    openCheckout
  } = useStorefront();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const w = cartSummary.totalWeightKg;
  let progressPct = 0;
  let tierHint = t(
    "10 kg+ = ₹70/kg • 30 kg+ = ₹65/kg • 50 kg+ = ₹63/kg • 100 kg+ = ₹62/kg",
    "Auto discounts: 10 kg+ ₹70/kg • 30 kg+ ₹65/kg • 50 kg+ ₹63/kg • 100 kg+ ₹62/kg"
  );
  if (w >= 100) {
    progressPct = 100;
    tierHint = t(
      "100 kg+ மொத்த விலை தானாக சேர்க்கப்பட்டது (₹62/kg)!",
      "100 kg+ bulk rate automatically applied (₹62/kg)!"
    );
  } else if (w >= 50) {
    progressPct = 50 + ((w - 50) / 50) * 50;
    tierHint = t(
      `50 kg+ விலை (₹63/kg)! மேலும் ${100 - w} kg சேர்த்தால் ₹62/kg.`,
      `50 kg+ rate applied (₹63/kg). Add ${100 - w} kg for ₹62/kg.`
    );
  } else if (w >= 30) {
    progressPct = 30 + ((w - 30) / 20) * 20;
    tierHint = t(
      `30 kg+ விலை (₹65/kg)! மேலும் ${50 - w} kg சேர்த்தால் ₹63/kg.`,
      `30 kg+ rate applied (₹65/kg). Add ${50 - w} kg for ₹63/kg.`
    );
  } else if (w >= 10) {
    progressPct = 10 + ((w - 10) / 20) * 20;
    tierHint = t(
      `10 kg+ விலை (₹70/kg)! மேலும் ${30 - w} kg சேர்த்தால் ₹65/kg.`,
      `10 kg+ rate applied (₹70/kg). Add ${30 - w} kg for ₹65/kg.`
    );
  } else {
    progressPct = Math.min(10, (w / 10) * 10);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-brand-green" />
            <h2 className="text-lg font-bold text-brand-green">
              {t("உங்கள் கூடை", "Your Cart")} ({cartSummary.totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-cream cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-3 bg-brand-gold-soft/60 border-b border-brand-border">
          <p className="text-xs font-medium text-brand-brown mb-1.5">{tierHint}</p>
          <div className="h-2 w-full rounded-full bg-brand-border overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-green transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cartSummary.lines.length === 0 ? (
            <div className="text-center py-14">
              <ShoppingBag className="h-10 w-10 text-brand-border mx-auto mb-3" />
              <p className="text-sm font-medium text-brand-muted">
                {t("உங்கள் கூடை காலியாக உள்ளது.", "Your cart is empty.")}
              </p>
              <p className="text-xs text-brand-muted/80 mt-1">
                {t("குறைந்தபட்ச ஆர்டர் 5 kg.", "Minimum order quantity is 5 kg.")}
              </p>
            </div>
          ) : (
            cartSummary.lines.map((line) => {
              const title = lang === "ta" ? line.product.name_ta : line.product.name_en;
              const vLabel = lang === "ta" ? line.variant.label_ta : line.variant.label_en;
              return (
                <div
                  key={line.variant.id}
                  className="flex gap-3 rounded-xl border border-brand-border p-3 bg-brand-cream/40"
                >
                  <OptimizedPicture
                    src={line.product.image_url}
                    alt={title}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-lg object-cover shrink-0 border border-brand-border"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-brand-text line-clamp-2">{title}</p>
                    <p className="text-[11px] text-brand-muted mt-0.5">
                      {vLabel} • {formatInr(line.appliedUnit)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => updateCartQty(line.variant.id, line.qty - 1)}
                        aria-label="Decrease quantity"
                        className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-brand-border bg-white text-brand-green hover:bg-brand-green-soft cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-sm font-semibold min-w-[20px] text-center">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(line.variant.id, line.qty + 1)}
                        aria-label="Increase quantity"
                        className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-brand-border bg-white text-brand-green hover:bg-brand-green-soft cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <span className="ml-auto text-sm font-bold text-brand-brown">
                        {formatInr(line.lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(line.variant.id)}
                        aria-label="Remove item"
                        className="p-1 text-brand-muted hover:text-[#b42318] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-brand-border px-5 py-4 bg-brand-cream/60 space-y-2">
          <div className="flex justify-between text-xs text-brand-muted">
            <span>{t("மொத்த எடை", "Total Weight")}</span>
            <strong className="text-brand-text">{cartSummary.totalWeightKg} kg</strong>
          </div>
          <div className="flex justify-between text-sm">
            <span>{t("அடிப்படை தொகை", "Base Subtotal")}</span>
            <span>{formatInr(cartSummary.baseSubtotal)}</span>
          </div>
          {cartSummary.discount > 0 ? (
            <div className="flex justify-between text-sm font-semibold text-whatsapp">
              <span>{t("மொத்த தள்ளுபடி", "Bulk Discount")}</span>
              <span>−{formatInr(cartSummary.discount)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-base font-bold text-brand-green pt-1 border-t border-brand-border/70">
            <span>{t("சர்க்கரை தொகை", "Estimated Total")}</span>
            <span>{formatInr(cartSummary.subtotal)}</span>
          </div>
          <Button
            className="w-full mt-2"
            size="lg"
            disabled={!cartSummary.meetsMoq || cartSummary.lines.length === 0}
            onClick={openCheckout}
          >
            {t("ஆர்டர் உறுதிப்படுத்துக", "Proceed to Checkout")}
          </Button>
          {!cartSummary.meetsMoq && cartSummary.lines.length > 0 ? (
            <p className="text-xs text-[#b42318] text-center">
              {t("குறைந்தபட்ச ஆர்டர் 5 kg.", "Minimum order quantity is 5 kg.")}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
