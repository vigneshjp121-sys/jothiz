import type { Metadata } from "next";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { FaqView, type BilingualFaqItem } from "@/components/storefront/FaqView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { buildBreadcrumbSchema, buildFaqSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) | JOTHIZ Country Sugar",
  description:
    "Answers to common questions on minimum order quantity, wholesale pricing slabs, India Post & lorry parcel dispatch, weighing proof, and payment options.",
  alternates: { canonical: `${SITE_CONFIG.domain}/faq` }
};

const FAQS: BilingualFaqItem[] = [
  {
    q: "What is the minimum order quantity (MOQ)?",
    a: "The minimum order quantity is 5 kg (5 × 1 kg sealed pouches at ₹75/kg = ₹375).",
    qTa: "குறைந்தபட்ச ஆர்டர் அளவு (MOQ) எவ்வளவு?",
    aTa: "குறைந்தபட்ச ஆர்டர் அளவு 5 kg (5 × 1 kg சீல் செய்யப்பட்ட பவுச் • ₹75/kg = ₹375)."
  },
  {
    q: "How do the wholesale pricing tiers work?",
    a: "Pricing decreases automatically based on total cart weight: 5–9 kg at ₹75/kg, 10–29 kg at ₹70/kg, 30–49 kg at ₹65/kg, 50–99 kg at ₹63/kg, and 100 kg+ at ₹62/kg. For 1 ton+ (1,000 kg+) bulk orders, contact us on WhatsApp for a custom quote.",
    qTa: "மொத்த விலை அடுக்குகள் எவ்வாறு கணக்கிடப்படுகின்றன?",
    aTa: "கூடையில் உள்ள மொத்த எடைக்கேற்ப விலை தானாக குறையும்: 5–9 kg ₹75/kg, 10–29 kg ₹70/kg, 30–49 kg ₹65/kg, 50–99 kg ₹63/kg, 100 kg+ ₹62/kg. 1 டன்+ (1,000 kg+) ஆர்டர்களுக்கு சிறப்பு விலைக்கு WhatsApp-ல் தொடர்பு கொள்ளவும்."
  },
  {
    q: "Is delivery free?",
    a: "Direct farm pick-up at Bommanpatti, Kavindapadi has no delivery fee. Direct local delivery within 10 km carries a distance/weight-based charge. Outstation orders are sent via India Post (5–20 kg) or Lorry Parcel (30 kg+) at actual receipt charges.",
    qTa: "டெலிவரி இலவசமா?",
    aTa: "பொம்மன்பட்டி, கவுந்தப்பாடியில் நேரடி கொள்முதலுக்கு டெலிவரி கட்டணம் இல்லை. 10 km சுற்றளவு நேரடி டெலிவரிக்கு தூரம் மற்றும் எடைக்கேற்ப கட்டணம் தனி. வெளி ஊர்களுக்கு இந்தியா போஸ்ட் (5–20 kg) அல்லது லாரி பார்சல் (30 kg+) அசல் ரசீது கட்டணத்தில் அனுப்பப்படும்."
  },
  {
    q: "Do you share weighing proof before dispatching bulk sacks?",
    a: "Yes. For 30 kg, 50 kg, and 100 kg orders, we share a digital weighing video along with the India Post receipt or Lorry Receipt (LR) copy on WhatsApp.",
    qTa: "மொத்த மூட்டை அனுப்புவதற்கு முன் எடை வீடியோ ஆதாரம் வழங்கப்படுமா?",
    aTa: "ஆம். 30 kg, 50 kg மற்றும் 100 kg ஆர்டர்களுக்கு டிஜிட்டல் எடை வீடியோ மற்றும் இந்தியா போஸ்ட் ரசீது / லாரி LR நகல் WhatsApp-ல் பகிரப்படும்."
  },
  {
    q: "Which transport carriers do you use for wholesale orders?",
    a: "For 30 kg and above outstation orders across Tamil Nadu, we dispatch through lorry parcel services such as VRL, ABT, ARC, or Kranti to your nearest town godown.",
    qTa: "மொத்த ஆர்டர்களுக்கு எந்த போக்குவரத்து சேவையைப் பயன்படுத்துகிறீர்கள்?",
    aTa: "30 kg மற்றும் அதற்கு மேற்பட்ட ஆர்டர்களுக்கு தமிழ்நாடு முழுவதும் VRL, ABT, ARC அல்லது Kranti போன்ற லாரி பார்சல் சேவைகள் மூலம் அருகிலுள்ள நகர குடோனுக்கு அனுப்பப்படுகிறது."
  },
  {
    q: "How can I track my order?",
    a: "Use the Track Order tool in the navigation bar or visit /track-order. For privacy, both your Order Reference ID (e.g., JTZ-20261230-XXXXX) and the 10-digit mobile number used for the order are required.",
    qTa: "எனது ஆர்டர் நிலையை எவ்வாறு அறிவது?",
    aTa: "மேல் பட்டியலில் உள்ள 'ஆர்டர் நிலை' அல்லது /track-order பக்கத்தைப் பயன்படுத்தவும். பாதுகாப்பிற்காக ஆர்டர் எண் மற்றும் 10 இலக்க மொபைல் எண் இரண்டும் தேவை."
  },
  {
    q: "Are your products GI-tagged or organic certified?",
    a: "We do not publish unverified certification claims. Only verified and documented details are listed on JOTHIZ pages and product labels.",
    qTa: "உங்கள் தயாரிப்பில் GI டேக் அல்லது ஆர்கானிக் சான்றிதழ் உள்ளதா?",
    aTa: "உறுதிப்படுத்தப்படாத சான்றிதழ் உரிமைகோரல்களை நாங்கள் வெளியிடுவதில்லை. ஆவணப்படுத்தப்பட்ட மற்றும் சரிபார்க்கப்பட்ட விவரங்களை மட்டுமே JOTHIZ பக்கங்களில் குறிப்பிடுகிறோம்."
  }
];

export default function FaqPage() {
  return (
    <StorefrontShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq" }
        ])}
      />
      <JsonLd data={buildFaqSchema(FAQS.map(({ q, a }) => ({ q, a })))} />
      <FaqView faqs={FAQS} />
    </StorefrontShell>
  );
}
