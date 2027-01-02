import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/noto-sans-tamil/400.css";
import "@fontsource/noto-sans-tamil/500.css";
import "@fontsource/noto-sans-tamil/600.css";
import "@fontsource/noto-sans-tamil/700.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { SITE_CONFIG } from "@/lib/config";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#254B32",
  width: "device-width",
  initialScale: 1
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: {
    default: "JOTHIZ | Kavundapadi Country Sugar (நாட்டுச் சர்க்கரை) — Retail & Wholesale",
    template: "%s | JOTHIZ"
  },
  description:
    "Buy Kavundapadi Country Sugar (Nattu Sakkarai) directly from JOTHIZ, Erode. Retail 1 kg pouches (min 5 kg at ₹75/kg), wholesale 10–100 kg sacks (₹62–₹70/kg), and ton+ (1,000 kg+) bulk supply.",
  authors: [{ name: "JOTHIZ" }],
  openGraph: {
    type: "website",
    siteName: "JOTHIZ",
    locale: "en_IN",
    images: [{ url: "/images/jothiz-30kg-promo.jpg", alt: "JOTHIZ Kavundapadi Country Sugar 30 kg sack" }]
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/jothiz-30kg-promo.jpg"]
  },
  icons: {
    icon: "/jothiz_logo.png"
  },
  other: {
    google: "notranslate"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ta" translate="no" className="notranslate">
      <body className="min-h-screen antialiased bg-brand-cream text-brand-text">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
