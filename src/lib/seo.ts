import { SITE_CONFIG } from "./config";

export function buildOrganizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${SITE_CONFIG.domain}/#organization`,
    name: SITE_CONFIG.brandName,
    url: `${SITE_CONFIG.domain}/`,
    logo: `${SITE_CONFIG.domain}/jothiz_logo.png`,
    telephone: "+91-8903326883",
    email: SITE_CONFIG.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "1A, Annamar Koil Street, Bommanpatti, Near Muthukumarasamy Temple",
      addressLocality: "Kavindapadi",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN"
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-8903326883",
        contactType: "sales",
        availableLanguage: ["Tamil", "English"]
      },
      {
        "@type": "ContactPoint",
        telephone: "+91-8838662641",
        contactType: "customer service",
        availableLanguage: ["Tamil", "English"]
      }
    ]
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : `${SITE_CONFIG.domain}${item.path}`
    }))
  };
}

export function buildProductAggregateSchema() {
  return {
    "@type": "Product",
    name: "Kavundapadi Country Sugar (Nattu Sakkarai)",
    image: [
      `${SITE_CONFIG.domain}/images/jothiz-30kg-promo.jpg`,
      `${SITE_CONFIG.domain}/images/jothiz-30kg-sack.jpg`,
      `${SITE_CONFIG.domain}/images/jothiz-pouches-2.jpg`
    ],
    description:
      "Traditional unrefined country sugar (Nattu Sakkarai) supplied in sealed 1 kg pouches (min 5 kg), 10 kg, 20 kg, 30 kg, 50 kg, and 100 kg packs from Erode, Tamil Nadu.",
    brand: { "@type": "Brand", name: "JOTHIZ" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: 375,
      highPrice: 6200,
      offerCount: 6,
      availability: "https://schema.org/InStock",
      url: `${SITE_CONFIG.domain}/country-sugar`
    }
  };
}

export function buildFaqSchema(faqs: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a
      }
    }))
  };
}
