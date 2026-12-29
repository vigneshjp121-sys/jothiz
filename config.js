/**
 * JOTHIZ — Centralized Public Frontend Configuration
 *
 * IMPORTANT:
 * - Do NOT place private secrets, API keys, or passwords in this file.
 * - Pending business details stay `null` and are hidden from public UI until
 *   explicitly verified by the business owner.
 */
window.JOTHIZ_CONFIG = Object.freeze({
  brandName: "JOTHIZ",
  domain: "https://jothiz.com",
  apiBaseUrl: "", // Set after deploying Cloudflare Worker, e.g. "https://api.jothiz.com"
  formspreeFallbackUrl: "https://formspree.io/f/mykwjrjq",
  recaptchaSiteKey: "6Ld5L1gsAAAAANznU_17Wn9cbvPO3OSeWy-Z1RZn",

  // Analytics & Marketing (configure IDs once ready; keep empty to stay dormant)
  gtmId: "GTM-5JNL8R27",
  ga4MeasurementId: "", // Pending owner configuration (e.g. "G-XXXXXXXXXX")
  metaPixelId: "",      // Pending owner configuration (e.g. "123456789012345")

  // Verified Contact Details (preserved from existing project)
  contact: {
    phoneDisplay: "+91 89033 26883",
    phoneHref: "tel:+918903326883",
    whatsappDisplay: "+91 88386 62641",
    whatsappDigits: "918838662641",
    email: "jothizproducts@gmail.com",
    addressLine1: "1A, Annamar Koil Street, Bommanpatti",
    addressLine2: "Near Muthukumarasamy Temple, Kavindapadi (PO)",
    cityState: "Erode, Tamil Nadu, India",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=1A,+Annamar+Koil+Street,+Bommanpatti,+Near+Muthukumarasamy+Temple,+Kavindapadi,+Erode"
  },

  // Pending Verification Items (kept null — NOT displayed publicly until verified)
  pending: {
    pincode: null,               // Pending owner verification
    fssaiNumber: null,           // Pending owner confirmation
    gstStatus: null,             // Pending owner confirmation
    giCertified: false,          // Not verified
    organicCertified: false,     // Not verified
    shelfLife: null,             // Pending supplier confirmation
    storageInstructions: null,   // Pending supplier confirmation
    facebookUrl: null,           // Pending confirmation
    instagramUrl: null           // Pending confirmation
  },

  // Pricing fallback (mirrors D1 migrations/0002_seed_data.sql for offline/pre-API preview)
  minOrderWeightKg: 5,
  pricingTiers: [
    { tierName: "Retail 5–9 kg", minWeightKg: 5, maxWeightKg: 9.999, ratePerKg: 75 },
    { tierName: "Starter 10–29 kg", minWeightKg: 10, maxWeightKg: 29.999, ratePerKg: 70 },
    { tierName: "Commercial 30–49 kg", minWeightKg: 30, maxWeightKg: 49.999, ratePerKg: 65 },
    { tierName: "Farm Sack 50–99 kg", minWeightKg: 50, maxWeightKg: 99.999, ratePerKg: 63 },
    { tierName: "Mega Bulk 100 kg+", minWeightKg: 100, maxWeightKg: null, ratePerKg: 62 }
  ]
});
