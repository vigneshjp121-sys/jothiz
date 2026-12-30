"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingCart, X, MessageCircle } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", ta: "முகப்பு", en: "Home" },
  { href: "/country-sugar", ta: "நாட்டுச் சர்க்கரை", en: "Country Sugar" },
  { href: "/retail", ta: "சில்லறை", en: "Retail" },
  { href: "/wholesale", ta: "மொத்த விற்பனை", en: "Wholesale" },
  { href: "/blog", ta: "வழிகாட்டி", en: "Blog" },
  { href: "/about-us", ta: "எங்களைப் பற்றி", en: "About" },
  { href: "/contact", ta: "தொடர்பு", en: "Contact" }
];

export function SiteHeader() {
  const pathname = usePathname();
  const { lang, setLang, t, cartSummary, setCartOpen, openTrack } = useStorefront();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <div className="utility-bar bg-brand-green-dark text-white text-xs py-2 px-4">
        <div className="mx-auto max-w-[1180px] flex flex-wrap items-center justify-center sm:justify-between gap-2 text-center">
          <span>
            {t(
              "நேரடி பண்ணை விலை ₹62 – ₹75/kg • குறைந்தபட்ச ஆர்டர் 5 kg",
              "Direct rates ₹62 – ₹75/kg • Minimum order 5 kg"
            )}
          </span>
          <a
            href={buildWhatsAppUrl("Hello JOTHIZ, I would like country sugar pricing details.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-gold-soft hover:text-white transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp: {SITE_CONFIG.contact.whatsappDisplay}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-brand-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1180px] h-16 px-4 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setMobileOpen(false)}>
            <img
              src="/jothiz_logo.png"
              alt="JOTHIZ Logo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-contain border border-brand-border/60"
            />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-bold tracking-wide text-brand-green">JOTHIZ</span>
              <span className="text-[10px] font-medium text-brand-brown hidden sm:block">
                {t("கவுந்தப்பாடி நாட்டுச் சர்க்கரை", "Kavundapadi Country Sugar")}
              </span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-brand-green-soft text-brand-green font-semibold"
                      : "text-brand-text hover:text-brand-green hover:bg-brand-cream"
                  )}
                >
                  {t(item.ta, item.en)}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={openTrack}
              className="px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-brand-text hover:text-brand-green hover:bg-brand-cream transition-colors whitespace-nowrap cursor-pointer"
            >
              {t("ஆர்டர் நிலை", "Track Order")}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex rounded-lg border border-brand-border bg-brand-cream p-0.5"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => setLang("ta")}
                aria-pressed={lang === "ta"}
                className={cn(
                  "px-2 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer",
                  lang === "ta" ? "bg-brand-green text-white" : "text-brand-brown hover:text-brand-green"
                )}
              >
                TA
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={cn(
                  "px-2 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer",
                  lang === "en" ? "bg-brand-green text-white" : "text-brand-brown hover:text-brand-green"
                )}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-green hover:bg-brand-green-soft transition-colors cursor-pointer"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-gold px-1 text-[11px] font-bold text-white shadow">
                {cartSummary.totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-green cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-brand-border bg-white px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block px-3 py-2.5 rounded-lg text-sm font-medium",
                    active
                      ? "bg-brand-green-soft text-brand-green font-semibold"
                      : "text-brand-text hover:bg-brand-cream"
                  )}
                >
                  {t(item.ta, item.en)}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openTrack();
              }}
              className="w-full text-left block px-3 py-2.5 rounded-lg text-sm font-medium text-brand-text hover:bg-brand-cream cursor-pointer"
            >
              {t("ஆர்டர் நிலை", "Track Order")}
            </button>
          </nav>
        ) : null}
      </header>
    </>
  );
}
