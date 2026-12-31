"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/config";
import { getConsent, setConsent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { useStorefront } from "@/context/StorefrontContext";

export function MobileStickyWhatsApp() {
  return (
    <a
      href={buildWhatsAppUrl("Hello JOTHIZ, I would like country sugar pricing and delivery details.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="mobile-sticky-wa fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#146c43] transition-transform hover:scale-[1.03]"
    >
      <MessageCircle className="h-5 w-5" />
      <span>WhatsApp</span>
    </a>
  );
}

function subscribeConsent(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getConsentSnapshot() {
  return getConsent() === "unknown";
}

function getServerConsentSnapshot() {
  return false;
}

export function ConsentBanner() {
  const { t } = useStorefront();
  const [dismissed, setDismissed] = useState(false);
  const needsConsent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot
  );

  if (dismissed || !needsConsent) return null;

  return (
    <div
      role="dialog"
      aria-label="Privacy and analytics consent"
      className="consent-banner fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 rounded-2xl border border-brand-border bg-white p-4 shadow-2xl"
    >
      <p className="text-xs text-brand-text leading-relaxed">
        {t(
          "தளத்தை மேம்படுத்த தனியுரிமை-நட்பு பகுப்பாய்வு குக்கீகளை மட்டுமே பயன்படுத்துகிறோம். தொலைபேசி எண், மின்னஞ்சல் அல்லது முகவரி விளம்பரதாரர்களுடன் பகிரப்படாது. ",
          "We use privacy-friendly cookies for analytics to improve JOTHIZ. No phone numbers, emails, or personal addresses are shared with advertisers. "
        )}
        <Link href="/privacy-policy" className="font-semibold text-brand-green underline">
          {t("தனியுரிமைக் கொள்கை", "Privacy Policy")}
        </Link>
      </p>
      <div className="flex items-center gap-2 mt-3">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setConsent("denied");
            setDismissed(true);
          }}
        >
          {t("அத்தியாவசியம் மட்டும்", "Essential Only")}
        </Button>
        <Button
          size="sm"
          onClick={() => {
            setConsent("granted");
            setDismissed(true);
          }}
        >
          {t("ஏற்கவும்", "Accept Analytics")}
        </Button>
      </div>
    </div>
  );
}

export function ToastNotice({
  message,
  onViewCart
}: {
  message: string | null;
  onViewCart?: () => void;
}) {
  const { t } = useStorefront();
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] rounded-xl bg-brand-green-dark text-white px-4 py-2.5 text-sm font-medium shadow-xl max-w-[92vw] flex items-center gap-3"
    >
      <span>{message}</span>
      {onViewCart ? (
        <button
          type="button"
          onClick={onViewCart}
          className="text-xs font-bold text-brand-gold-soft underline whitespace-nowrap cursor-pointer hover:text-white"
        >
          {t("கூடையைப் பார்க்க", "View Cart")}
        </button>
      ) : null}
    </div>
  );
}
