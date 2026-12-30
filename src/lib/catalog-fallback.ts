import type { DeliveryZone, PricingTier, Product } from "@/types";

/**
 * Static fallback mirror of `migrations/0002_seed_data.sql` for SSG & offline preview.
 * Authoritative runtime pricing and stock always come from Cloudflare Worker + D1.
 */
export const FALLBACK_PRICING_TIERS: PricingTier[] = [
  { id: 1, tier_name: "Retail 5–9 kg", min_weight_kg: 5, max_weight_kg: 9.999, rate_per_kg_inr: 75 },
  { id: 2, tier_name: "Starter 10–29 kg", min_weight_kg: 10, max_weight_kg: 29.999, rate_per_kg_inr: 70 },
  { id: 3, tier_name: "Commercial 30–49 kg", min_weight_kg: 30, max_weight_kg: 49.999, rate_per_kg_inr: 65 },
  { id: 4, tier_name: "Farm Sack 50–99 kg", min_weight_kg: 50, max_weight_kg: 99.999, rate_per_kg_inr: 63 },
  { id: 5, tier_name: "Mega Bulk 100 kg+", min_weight_kg: 100, max_weight_kg: null, rate_per_kg_inr: 62 }
];

export const FALLBACK_DELIVERY_ZONES: DeliveryZone[] = [
  {
    zone_code: "local_10km",
    label_ta: "10 கி.மீ சுற்றளவு நேரடி டெலிவரி (கட்டணம் தனி)",
    label_en: "Within 10 km Direct Delivery (charge extra)",
    min_weight_kg: 5,
    max_weight_kg: null,
    flat_fee_inr: 0,
    per_kg_fee_inr: 0,
    fee_note_ta: "தூரம் மற்றும் எடையைப் பொறுத்து டெலிவரி கட்டணம் WhatsApp-ல் உறுதி செய்யப்படும்.",
    fee_note_en: "Local delivery charge depends on distance and weight; confirmed via WhatsApp before dispatch."
  },
  {
    zone_code: "india_post",
    label_ta: "இந்தியா போஸ்ட் பார்சல் (5–20 kg)",
    label_en: "India Post Parcel (5–20 kg)",
    min_weight_kg: 5,
    max_weight_kg: 20,
    flat_fee_inr: 0,
    per_kg_fee_inr: 0,
    fee_note_ta: "அசல் இந்தியா போஸ்ட் ரசீது கட்டணம் மட்டுமே.",
    fee_note_en: "Actual India Post receipt charges apply."
  },
  {
    zone_code: "lorry_parcel",
    label_ta: "லாரி பார்சல் (30 kg+)",
    label_en: "Lorry Parcel Transport (30 kg+)",
    min_weight_kg: 30,
    max_weight_kg: null,
    flat_fee_inr: 0,
    per_kg_fee_inr: 0,
    fee_note_ta: "அசல் லாரி LR வாடகை மட்டுமே (VRL / ABT / ARC / Kranti).",
    fee_note_en: "Actual Lorry Receipt (LR) freight charges apply (VRL / ABT / ARC / Kranti)."
  },
  {
    zone_code: "farm_pickup",
    label_ta: "நேரடி கொள்முதல் (பொம்மன்பட்டி, கவுந்தப்பாடி)",
    label_en: "Direct Farm Pick-up (Bommanpatti)",
    min_weight_kg: 5,
    max_weight_kg: null,
    flat_fee_inr: 0,
    per_kg_fee_inr: 0,
    fee_note_ta: "டெலிவரி கட்டணம் இல்லை.",
    fee_note_en: "No delivery fee for direct pick-up."
  }
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    sku: "JTZ-CS-1KG",
    slug: "country-sugar-1kg-pouch",
    category: "retail",
    name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 1 kg பவுச் (குறைந்தபட்சம் 5 kg)",
    name_en: "Kavundapadi Country Sugar — 1 kg Pouch (Min 5 kg)",
    short_label_ta: "குடும்பம் & சோதனை பேக்",
    short_label_en: "Family & Trial Pack",
    description_ta:
      "குடும்ப உபயோகம் மற்றும் சோதனை ஆர்டர்களுக்கு ஏற்ற தனித்தனி 1 kg சீல் செய்யப்பட்ட பவுச் பேக்குகள். குறைந்தபட்ச ஆர்டர் 5 kg (₹75/kg).",
    description_en:
      "Individual 1 kg sealed pouches suitable for households and trial orders. Minimum order quantity is 5 kg (₹75/kg).",
    image_url: "/images/jothiz-pouches-2.jpg",
    in_stock: true,
    is_featured: 0,
    variants: [
      { id: 1, label_ta: "5 kg (5 × 1 kg பவுச்)", label_en: "5 kg (5 × 1 kg Pouches)", weight_kg: 5, price_inr: 375 },
      { id: 2, label_ta: "6 kg (6 × 1 kg பவுச்)", label_en: "6 kg (6 × 1 kg Pouches)", weight_kg: 6, price_inr: 450 },
      { id: 3, label_ta: "7 kg (7 × 1 kg பவுச்)", label_en: "7 kg (7 × 1 kg Pouches)", weight_kg: 7, price_inr: 525 },
      { id: 4, label_ta: "8 kg (8 × 1 kg பவுச்)", label_en: "8 kg (8 × 1 kg Pouches)", weight_kg: 8, price_inr: 600 },
      { id: 5, label_ta: "9 kg (9 × 1 kg பவுச்)", label_en: "9 kg (9 × 1 kg Pouches)", weight_kg: 9, price_inr: 675 }
    ]
  },
  {
    id: 2,
    sku: "JTZ-CS-10KG",
    slug: "country-sugar-10kg-starter",
    category: "commercial",
    is_featured: 1,
    in_stock: true,
    name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 10 kg பேக்",
    name_en: "Kavundapadi Country Sugar — 10 kg Starter Pack",
    short_label_ta: "ஆரம்ப வணிக பேக்",
    short_label_en: "Starter Commercial Pack",
    description_ta: "சிறிய டீக்கடைகள், கஃபேக்கள் மற்றும் பெரிய குடும்பங்களுக்கு ஏற்ற 10 kg தொகுப்பு (₹70/kg).",
    description_en: "10 kg pack suited for small tea shops, cafes, and joint families (₹70/kg).",
    image_url: "/images/jothiz-pouches-1.jpg",
    variants: [{ id: 6, label_ta: "10 kg பேக்", label_en: "10 kg Starter Pack", weight_kg: 10, price_inr: 700 }]
  },
  {
    id: 3,
    sku: "JTZ-CS-20KG",
    slug: "country-sugar-20kg-commercial",
    category: "commercial",
    is_featured: 1,
    in_stock: true,
    name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 20 kg வணிக பேக்",
    name_en: "Kavundapadi Country Sugar — 20 kg Commercial Pack",
    short_label_ta: "டீக்கடை & பேக்கரி பேக்",
    short_label_en: "Tea Shop & Bakery Pack",
    description_ta: "தினசரி டீக்கடைகள், பேக்கரிகள் மற்றும் இனிப்பகங்களுக்கான 20 kg வணிக பேக் (₹70/kg).",
    description_en: "20 kg commercial pack designed for daily tea shops, bakeries, and sweet shops (₹70/kg).",
    image_url: "/images/jothiz-pouches-3.jpg",
    variants: [{ id: 7, label_ta: "20 kg வணிக பேக்", label_en: "20 kg Commercial Pack", weight_kg: 20, price_inr: 1400 }]
  },
  {
    id: 4,
    sku: "JTZ-CS-30KG",
    slug: "country-sugar-30kg-sack",
    category: "wholesale",
    is_featured: 1,
    in_stock: true,
    name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 30 kg மூட்டை",
    name_en: "Kavundapadi Country Sugar — 30 kg Branded Sack",
    short_label_ta: "சிறப்பு மொத்த மூட்டை",
    short_label_en: "30 kg Wholesale Sack",
    description_ta:
      "டீக்கடைகள், பேக்கரிகள், உணவகங்கள் மற்றும் மளிகை கடைகளுக்கான 30 kg நெசவு சாக்கு மூட்டை (₹65/kg = ₹1,950).",
    description_en:
      "30 kg woven sack with inner liner for tea stalls, bakeries, restaurants, and grocery stores (₹65/kg = ₹1,950).",
    image_url: "/images/jothiz-30kg-sack.jpg",
    variants: [{ id: 8, label_ta: "30 kg சாக்கு மூட்டை", label_en: "30 kg Branded Sack", weight_kg: 30, price_inr: 1950 }]
  },
  {
    id: 5,
    sku: "JTZ-CS-50KG",
    slug: "country-sugar-50kg-sack",
    category: "wholesale",
    in_stock: true,
    name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 50 kg மூட்டை",
    name_en: "Kavundapadi Country Sugar — 50 kg Farm Sack",
    short_label_ta: "மொத்த பண்ணை மூட்டை",
    short_label_en: "50 kg Wholesale Sack",
    description_ta:
      "பேக்கரிகள், இனிப்பகங்கள் மற்றும் மொத்த விநியோகஸ்தர்களுக்கான 50 kg சாக்கு மூட்டை (₹63/kg = ₹3,150).",
    description_en:
      "50 kg sack suited for bakeries, sweet makers, catering, and grocery distributors (₹63/kg = ₹3,150).",
    image_url: "/images/jothiz-50kg-sack.jpg",
    variants: [{ id: 9, label_ta: "50 kg சாக்கு மூட்டை", label_en: "50 kg Farm Sack", weight_kg: 50, price_inr: 3150 }]
  },
  {
    id: 6,
    sku: "JTZ-CS-100KG",
    slug: "country-sugar-100kg-mega",
    category: "wholesale",
    in_stock: true,
    name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 100 kg (2 × 50 kg)",
    name_en: "Kavundapadi Country Sugar — 100 kg Mega Pack (2 × 50 kg)",
    short_label_ta: "மெகா மொத்த சப்ளை",
    short_label_en: "100 kg Bulk Supply",
    description_ta:
      "மொத்த விநியோகஸ்தர்கள், உணவகங்கள் மற்றும் விசேஷ தேவைகளுக்கான 2 × 50 kg மூட்டைகள் (₹62/kg = ₹6,200).",
    description_en:
      "Two 50 kg sacks for distributors, sweet manufacturers, hotels, and large events (₹62/kg = ₹6,200).",
    image_url: "/images/jothiz-100kg-sack.jpg",
    variants: [
      { id: 10, label_ta: "100 kg (2 × 50 kg மூட்டை)", label_en: "100 kg (2 × 50 kg Sacks)", weight_kg: 100, price_inr: 6200 }
    ]
  }
];

export const GALLERY_PHOTOS = [
  { src: "/images/jothiz-30kg-sack.jpg", ta: "JOTHIZ 30 kg நெசவு சாக்கு மூட்டை", en: "JOTHIZ 30 kg Woven Sack" },
  { src: "/images/jothiz-50kg-sack.jpg", ta: "JOTHIZ 50 kg மொத்த சாக்கு மூட்டை", en: "JOTHIZ 50 kg Wholesale Sack" },
  { src: "/images/jothiz-100kg-sack.jpg", ta: "JOTHIZ 100 kg தொகுப்பு (2 × 50 kg)", en: "JOTHIZ 100 kg Pack (2 × 50 kg Sacks)" },
  { src: "/images/jothiz-30kg-promo.jpg", ta: "30 kg மூட்டை — ₹1,950 (₹65/kg)", en: "30 kg Sack — ₹1,950 (₹65/kg)" },
  { src: "/images/jothiz-pouches-1.jpg", ta: "சீல் செய்யப்பட்ட பவுச் பேக்குகள்", en: "Sealed Pouch Packs" },
  { src: "/images/jothiz-pouches-2.jpg", ta: "1 kg பவுச் பேக் (குறைந்தபட்சம் 5 kg)", en: "1 kg Pouch Pack (Min 5 kg Order)" },
  { src: "/images/jothiz-pouches-3.jpg", ta: "டீக்கடை & பேக்கரி பவுச் தொகுப்பு", en: "Tea Shop & Bakery Multi-Pouch Pack" },
  { src: "/images/jothiz-pouches-4.jpg", ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை தோற்றம்", en: "Kavundapadi Country Sugar Texture" }
];
