"use client";

import React, { useState } from "react";
import type { Product } from "@/types";
import { useStorefront } from "@/context/StorefrontContext";
import { formatInr, cn } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

export function VariantPickerModal() {
  const { variantModalProduct } = useStorefront();
  return variantModalProduct
    ? <VariantPickerContent key={variantModalProduct.id} variantModalProduct={variantModalProduct} />
    : null;
}

function VariantPickerContent({ variantModalProduct }: { variantModalProduct: Product }) {
  const {
    lang,
    t,
    variantGoCheckout,
    closeVariantPicker,
    addToCart,
    replaceCartAndCheckout
  } = useStorefront();

  const [selectedId, setSelectedId] = useState<number | null>(
    () => variantModalProduct.variants[0]?.id ?? null
  );

  return (
    <Modal
      open={Boolean(variantModalProduct)}
      onClose={closeVariantPicker}
      title={t("எடையைத் தேர்வு செய்யவும்", "Select Pack Weight")}
      description={lang === "ta" ? variantModalProduct.name_ta : variantModalProduct.name_en}
    >
      <div className="space-y-2.5">
        {variantModalProduct.variants.map((v) => {
          const active = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedId(v.id)}
              className={cn(
                "w-full flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer",
                active
                  ? "border-brand-green bg-brand-green-soft text-brand-green"
                  : "border-brand-border bg-white hover:bg-brand-cream"
              )}
            >
              <span className="text-sm font-medium">{lang === "ta" ? v.label_ta : v.label_en}</span>
              <strong className="text-sm">{formatInr(v.price_inr)}</strong>
            </button>
          );
        })}
      </div>

      <Button
        className="w-full mt-5"
        size="lg"
        disabled={!selectedId}
        onClick={() => {
          if (!selectedId) return;
          closeVariantPicker();
          if (variantGoCheckout) replaceCartAndCheckout(selectedId, 1);
          else addToCart(selectedId, 1, true);
        }}
      >
        {variantGoCheckout ? t("ஆர்டர் செய்க", "Order Now") : t("கூடையில் சேர்க்க", "Add to Cart")}
      </Button>
    </Modal>
  );
}
