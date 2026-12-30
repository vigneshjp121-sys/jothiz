/**
 * JOTHIZ — Centralized Public Frontend Configuration
 * NEVER place secrets, API keys, or passwords in this file.
 */
export const SITE_CONFIG = {
  brandName: "JOTHIZ",
  domain: process.env.NEXT_PUBLIC_SITE_URL || "https://jothiz.com",
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, ""),
  formspreeFallbackUrl:
    process.env.NEXT_PUBLIC_FORMSPREE_FALLBACK_URL || "https://formspree.io/f/mykwjrjq",
  recaptchaSiteKey:
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6Ld5L1gsAAAAANznU_17Wn9cbvPO3OSeWy-Z1RZn",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "GTM-5JNL8R27",
  ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",

  contact: {
    phoneDisplay: "+91 89033 26883",
    phoneHref: "tel:+918903326883",
    whatsappDisplay: "+91 88386 62641",
    whatsappDigits: "918838662641",
    email: "jothizproducts@gmail.com",
    addressLine1: "1A, Annamar Koil Street, Bommanpatti",
    addressLine2: "Near Muthukumarasamy Temple, Kavindapadi (PO)",
    cityState: "Erode, Tamil Nadu, India",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=1A,+Annamar+Koil+Street,+Bommanpatti,+Near+Muthukumarasamy+Temple,+Kavindapadi,+Erode"
  },

  // Pending Verification Items (strictly null/false — hidden from public UI until confirmed)
  pending: {
    pincode: null as string | null,
    fssaiNumber: null as string | null,
    gstStatus: null as string | null,
    giCertified: false,
    organicCertified: false,
    shelfLife: null as string | null,
    storageInstructions: null as string | null,
    facebookUrl: null as string | null,
    instagramUrl: null as string | null
  },

  minOrderWeightKg: 5,
  monthlyMarketingBudgetInr: 2000
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.contact.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
