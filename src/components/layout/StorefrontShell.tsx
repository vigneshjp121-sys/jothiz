"use client";

import React from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { ConsentBanner, MobileStickyWhatsApp, ToastNotice } from "./FloatingUi";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { VariantPickerModal } from "@/components/cart/VariantPickerModal";
import { CheckoutModal } from "@/components/cart/CheckoutModal";
import { InvoiceModal } from "@/components/cart/InvoiceModal";
import { TrackOrderModal } from "@/components/cart/TrackOrderModal";
import { useStorefront } from "@/context/StorefrontContext";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const { toast } = useStorefront();

  return (
    <>
      <a className="skip-link" href="#mainContent">
        Skip to content
      </a>
      <SiteHeader />
      <main id="mainContent">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <VariantPickerModal />
      <CheckoutModal />
      <InvoiceModal />
      <TrackOrderModal />
      <MobileStickyWhatsApp />
      <ConsentBanner />
      <ToastNotice message={toast} />
    </>
  );
}
