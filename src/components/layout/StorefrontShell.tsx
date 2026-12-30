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
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const { toast, setCartOpen } = useStorefront();

  return (
    <>
      <a className="skip-link" href="#mainContent">
        Skip to content
      </a>
      <SiteHeader />
      <main id="mainContent">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      <SiteFooter />
      <CartDrawer />
      <VariantPickerModal />
      <CheckoutModal />
      <InvoiceModal />
      <TrackOrderModal />
      <MobileStickyWhatsApp />
      <ConsentBanner />
      <ToastNotice message={toast} onViewCart={() => setCartOpen(true)} />
    </>
  );
}
