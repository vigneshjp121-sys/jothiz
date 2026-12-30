"use client";

import React, { useState } from "react";
import { GALLERY_PHOTOS } from "@/lib/catalog-fallback";
import { useStorefront } from "@/context/StorefrontContext";
import { Modal } from "@/components/ui/modal";
import { OptimizedPicture } from "@/components/ui/OptimizedPicture";

export function GalleryLightbox() {
  const { lang, t } = useStorefront();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const active = selectedIdx !== null ? GALLERY_PHOTOS[selectedIdx] : null;

  return (
    <section className="py-12 sm:py-16 bg-brand-cream-alt/60">
      <div className="mx-auto max-w-[1180px] px-4">
        <div className="text-center max-w-xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-green">
            {t("உண்மையான பேக்கிங் புகைப்படங்கள்", "Authentic Product & Pack Gallery")}
          </h2>
          <p className="text-sm text-brand-muted mt-2">
            {t(
              "படத்தைத் தொட்டு பெரிதாக பார்க்கலாம்.",
              "Tap any photo to view pack and texture details."
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          {GALLERY_PHOTOS.map((photo, idx) => {
            const cap = lang === "ta" ? photo.ta : photo.en;
            return (
              <button
                key={photo.src}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="group rounded-xl overflow-hidden border border-brand-border bg-white text-left hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-brand-cream">
                  <OptimizedPicture
                    src={photo.src}
                    alt={cap}
                    width={400}
                    height={300}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="px-3 py-2 text-[11px] font-medium text-brand-brown line-clamp-1">
                  {cap}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {active ? (
        <Modal
          open={Boolean(active)}
          onClose={() => setSelectedIdx(null)}
          title={lang === "ta" ? active.ta : active.en}
          maxWidthClass="max-w-2xl"
        >
          <img
            src={active.src}
            alt={lang === "ta" ? active.ta : active.en}
            className="w-full rounded-xl object-contain max-h-[70vh] mx-auto"
          />
        </Modal>
      ) : null}
    </section>
  );
}
