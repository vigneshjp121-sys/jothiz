"use client";

import React from "react";
import { useStorefront } from "@/context/StorefrontContext";
import { PageHero } from "@/components/layout/PageHero";
import { SITE_CONFIG } from "@/lib/config";

export function DeliveryPolicyView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("டெலிவரி கொள்கை", "Delivery Policy") }
        ]}
        title={t("டெலிவரி, ஷிப்பிங் & திரும்பப் பெறும் கொள்கை", "Delivery, Shipping & Return Policy")}
        subtitle={t(
          "பொம்மன்பட்டி, கவுந்தப்பாடியிலிருந்து வெளிப்படையான அனுப்புகை முறைகள் & ரசீது அடிப்படை கட்டணம்.",
          "Transparent shipping modes and receipt-based freight charges from Bommanpatti, Kavindapadi."
        )}
      />
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 space-y-5 text-sm leading-relaxed">
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("1. டெலிவரி முறைகள்", "1. Delivery Modes")}
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-brand-muted">
                <li>
                  <strong className="text-brand-text">
                    {t("நேரடி கொள்முதல் (பொம்மன்பட்டி, கவுந்தப்பாடி):", "Direct Farm Pick-up (Bommanpatti, Kavindapadi):")}
                  </strong>{" "}
                  {t(
                    "டெலிவரி கட்டணம் இல்லை. வருவதற்கு முன் கையிருப்பு நேரத்தை உறுதி செய்யவும்.",
                    "No delivery fee. Confirm stock timing before visiting."
                  )}
                </li>
                <li>
                  <strong className="text-brand-text">
                    {t("10 கி.மீ சுற்றளவு நேரடி டெலிவரி:", "Within 10 km Local Delivery:")}
                  </strong>{" "}
                  {t(
                    "தூரம் மற்றும் எடையைப் பொறுத்து கட்டணம் WhatsApp-ல் உறுதி செய்யப்படும்.",
                    "Distance and weight-based fee confirmed via WhatsApp before dispatch."
                  )}
                </li>
                <li>
                  <strong className="text-brand-text">
                    {t("இந்தியா போஸ்ட் பார்சல் (5–20 kg):", "India Post Parcel (5–20 kg):")}
                  </strong>{" "}
                  {t(
                    "அசல் இந்தியா போஸ்ட் ரசீது கட்டணம் மட்டுமே.",
                    "Actual India Post receipt charges apply."
                  )}
                </li>
                <li>
                  <strong className="text-brand-text">
                    {t("லாரி பார்சல் (30 kg+):", "Lorry Parcel Transport (30 kg+):")}
                  </strong>{" "}
                  {t(
                    "VRL / ABT / ARC / Kranti (அல்லது வாடிக்கையாளர் விரும்பும் லாரி) மூலம் அருகிலுள்ள நகர குடோனுக்கு அசல் LR வாடகையில் அனுப்பப்படும்.",
                    "Dispatched via VRL / ABT / ARC / Kranti (or buyer-preferred carrier) to the nearest town godown at actual LR freight charges."
                  )}
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("2. அனுப்புகை சரிபார்ப்பு", "2. Dispatch Verification")}
              </h2>
              <p className="text-brand-muted">
                {t(
                  "மொத்த மூட்டை ஆர்டர்களுக்கு அனுப்புவதற்கு முன் டிஜிட்டல் எடை வீடியோ மற்றும் இந்தியா போஸ்ட் ரசீது அல்லது லாரி LR நகல் WhatsApp-ல் பகிரப்படும்.",
                  "Before dispatch, bulk sack orders receive a digital weighing video and a copy of the India Post receipt or Lorry Receipt (LR) via WhatsApp."
                )}
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("3. சேதமடைந்த பார்சல் / புகார்கள்", "3. Damaged Transit / Issues")}
              </h2>
              <p className="text-brand-muted">
                {t(
                  `பவுச் அல்லது மூட்டை கிழிந்தோ ஈரமாகவோ வந்தால், 48 மணி நேரத்திற்குள் புகைப்படம் அல்லது வீடியோ எடுத்து WhatsApp (${SITE_CONFIG.contact.whatsappDisplay})-ல் பகிரவும். விரைந்து பரிசீலித்து உதவுவோம்.`,
                  `If a pouch or sack arrives torn or wet during transit, please take an unboxing photo or short video immediately and share it on WhatsApp (${SITE_CONFIG.contact.whatsappDisplay}) within 48 hours of delivery so we can review and assist promptly.`
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function PrivacyPolicyView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("தனியுரிமைக் கொள்கை", "Privacy Policy") }
        ]}
        title={t("தனியுரிமைக் கொள்கை", "Privacy Policy")}
        subtitle={t("கடைசி புதுப்பிப்பு: டிசம்பர் 2026", "Last updated: December 2026")}
      />
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-brand-muted">
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("நாங்கள் சேகரிக்கும் தகவல்கள்", "Information We Collect")}
              </h2>
              <p>
                {t(
                  "ஆர்டர் அல்லது விசாரணை சமர்ப்பிக்கும்போது உங்கள் பெயர், 10 இலக்க மொபைல் எண், டெலிவரி முகவரி, பின்கோடு மற்றும் விருப்ப மின்னஞ்சல்/கடை பெயர் ஆகியவற்றை உங்கள் ஆர்டரை நிறைவேற்ற மட்டுமே சேகரிக்கிறோம்.",
                  "When you place an order or submit an enquiry, we collect your name, 10-digit mobile number, delivery address, PIN code, and optional email/business name solely to fulfill your request, issue receipts, and coordinate delivery."
                )}
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("பகுப்பாய்வு & குக்கீகள்", "Analytics & Cookies")}
              </h2>
              <p>
                {t(
                  "நீங்கள் Accept Analytics என்பதை அழுத்தும் வரை GTM, GA4, Meta Pixel ஆகியவை இயக்கப்படாது. மொபைல் எண், மின்னஞ்சல், பெயர் மற்றும் முகவரி போன்ற தனிப்பட்ட தகவல்கள் ஒருபோதும் விளம்பர தளங்களுக்கு அனுப்பப்படாது.",
                  "Analytics scripts (GTM, GA4, Meta Pixel) stay paused until you click Accept Analytics. We enforce a strict non-PII allow-list so phone numbers, emails, names, and street addresses are never sent to browser analytics tools."
                )}
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("தரவு பாதுகாப்பு & தொடர்பு", "Data Security & Contact")}
              </h2>
              <p>
                {t(
                  "ஆர்டர் நிலையை அறிய ஆர்டர் எண் மற்றும் மொபைல் எண் இரண்டும் தேவை. தரவு திருத்தம் அல்லது நீக்க கோரிக்கைக்கு: ",
                  "Order tracking requires both your Order Reference ID and matching mobile number. Admin access uses encrypted PBKDF2 password hashes and HttpOnly sessions. For data correction or deletion requests, email "
                )}
                <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-brand-green underline">
                  {SITE_CONFIG.contact.email}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function TermsView() {
  const { t } = useStorefront();

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: t("முகப்பு", "Home"), href: "/" },
          { label: t("விதிமுறைகள்", "Terms & Conditions") }
        ]}
        title={t("விதிமுறைகள் & நிபந்தனைகள்", "Terms & Conditions")}
        subtitle={t("கடைசி புதுப்பிப்பு: டிசம்பர் 2026", "Last updated: December 2026")}
      />
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-brand-muted">
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("1. விலை & ஆர்டர் உறுதிப்படுத்தல்", "1. Pricing & Order Confirmation")}
              </h2>
              <p>
                {t(
                  "காட்டப்படும் விலைகள் போக்குவரத்து கட்டணம் இல்லாத அடுக்கு விலைகள் (₹62–₹75/kg). இறுதி தொகை JOTHIZ சர்வர் விலை இயந்திரத்தால் சரிபார்க்கப்பட்டு WhatsApp / தொலைபேசியில் உறுதி செய்யப்படும்.",
                  "Displayed prices reflect listed slab rates (₹62–₹75/kg) excluding transport/freight charges. Final order totals are verified by the JOTHIZ backend pricing engine and confirmed along with stock availability via WhatsApp or phone prior to dispatch."
                )}
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("2. குறைந்தபட்ச ஆர்டர் & ரத்து", "2. Minimum Order & Cancellations")}
              </h2>
              <p>
                {t(
                  `குறைந்தபட்ச ஆர்டர் 5 kg. அனுப்புவதற்கு முன் ${SITE_CONFIG.contact.phoneDisplay} அல்லது WhatsApp ${SITE_CONFIG.contact.whatsappDisplay} மூலம் ஆர்டரை மாற்றலாம் அல்லது ரத்து செய்யலாம்.`,
                  `Minimum order quantity is 5 kg. Orders may be modified or cancelled before dispatch by contacting ${SITE_CONFIG.contact.phoneDisplay} or WhatsApp ${SITE_CONFIG.contact.whatsappDisplay}.`
                )}
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-green mb-2">
                {t("3. தயாரிப்பு தகவல் துல்லியம்", "3. Product Information Accuracy")}
              </h2>
              <p>
                {t(
                  "நாட்டுச் சர்க்கரை ஒரு இயற்கை விவசாயப் பொருள் என்பதால், அறுவடைப் பருவத்திற்கேற்ப நிறமும் மணமும் சிறிதளவு மாறுபடலாம். உறுதிப்படுத்தப்படாத மருத்துவ அல்லது சான்றிதழ் உரிமைகோரல்களை நாங்கள் செய்வதில்லை.",
                  "Because country sugar is an agricultural product, natural colour tone and grain texture may vary slightly across seasonal batches. We do not make medical, cure, or unverified certification claims."
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
