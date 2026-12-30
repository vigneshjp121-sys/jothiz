import type { Metadata, Viewport } from "next";
import { Poppins, Noto_Sans_Tamil } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { SITE_CONFIG } from "@/lib/config";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap"
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-tamil",
  display: "swap"
});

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
    "Buy Kavundapadi Country Sugar (Nattu Sakkarai) directly from JOTHIZ, Erode. Retail 1 kg pouches (min 5 kg at ₹75/kg) and wholesale 10 kg, 20 kg, 30 kg, 50 kg & 100 kg sacks (₹62–₹75/kg).",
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
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ta" className={`${poppins.variable} ${notoTamil.variable}`}>
      <body className="min-h-screen antialiased bg-brand-cream text-brand-text">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
