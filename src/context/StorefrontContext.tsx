"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type {
  CartItem,
  CartSummary,
  DeliveryZone,
  Lang,
  OrderConfirmation,
  PricingTier,
  Product
} from "@/types";
import {
  FALLBACK_DELIVERY_ZONES,
  FALLBACK_PRICING_TIERS,
  FALLBACK_PRODUCTS
} from "@/lib/catalog-fallback";
import { calculateCartSummary } from "@/lib/pricing";
import { SITE_CONFIG } from "@/lib/config";
import {
  captureUtmParams,
  initConsentDefaults,
  loadTrackingScripts,
  getConsent,
  trackEvent
} from "@/lib/analytics";
import { newIdempotencyKey } from "@/lib/utils";

const LANG_KEY = "jothiz_lang_v1";
const CART_KEY = "jothiz_cart_v4";

interface BrowserSnapshot {
  lang: Lang;
  cart: CartItem[];
  hydrated: boolean;
}

function parseStoredCart(raw: string): CartItem[] | null {
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) return null;
  return parsed.filter(
    (i): i is CartItem =>
      Boolean(i) &&
      Number.isInteger((i as CartItem).variantId) &&
      Number.isInteger((i as CartItem).qty) &&
      (i as CartItem).qty > 0
  );
}

// One store per provider. The server snapshot never reads browser APIs.
// The client restores localStorage only when React subscribes after hydration.
function createBrowserStore() {
  const initialSnapshot: BrowserSnapshot = { lang: "ta", cart: [], hydrated: false };
  let snapshot = initialSnapshot;
  let hydrated = false;
  const listeners = new Set<() => void>();

  function publish(next: BrowserSnapshot) {
    if (snapshot.lang === next.lang && snapshot.cart === next.cart && snapshot.hydrated === next.hydrated) return;
    snapshot = next;
    listeners.forEach((listener) => listener());
  }

  function hydrate() {
    let lang = snapshot.lang;
    let cart = snapshot.cart;
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      const saved = localStorage.getItem(LANG_KEY);
      if (q === "en" || q === "ta") {
        lang = q;
        localStorage.setItem(LANG_KEY, q);
        document.documentElement.lang = q;
      } else if (saved === "en" || saved === "ta") {
        lang = saved;
        document.documentElement.lang = saved;
      }
    } catch {
      // Storage may be unavailable.
    }
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) cart = parseStoredCart(raw) ?? cart;
    } catch {
      // Ignore malformed storage.
    }
    publish({ lang, cart, hydrated: true });
  }

  function onStorage(e: StorageEvent) {
    try {
      if (e.key === LANG_KEY && (e.newValue === "ta" || e.newValue === "en")) {
        document.documentElement.lang = e.newValue;
        publish({ ...snapshot, lang: e.newValue });
      } else if (e.key === CART_KEY && e.newValue) {
        const cart = parseStoredCart(e.newValue);
        if (cart) publish({ ...snapshot, cart });
      }
    } catch {
      // Ignore malformed cross-tab data.
    }
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) {
      window.addEventListener("storage", onStorage);
      if (!hydrated) {
        hydrated = true;
        hydrate();
      }
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  }

  function setLang(lang: Lang) {
    publish({ ...snapshot, lang });
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Keep the in-memory setting.
    }
    if (typeof document !== "undefined") document.documentElement.lang = lang;
  }

  function persistCart(cart: CartItem[]) {
    publish({ ...snapshot, cart });
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Keep the in-memory cart.
    }
  }

  return {
    subscribe,
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initialSnapshot,
    setLang,
    persistCart
  };
}

interface StorefrontContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (ta: string, en: string) => string;

  products: Product[];
  pricingTiers: PricingTier[];
  deliveryZones: DeliveryZone[];
  enforceInventory: boolean;
  catalogLoading: boolean;

  cart: CartItem[];
  cartSummary: CartSummary;
  addToCart: (variantId: number, qty?: number, openDrawer?: boolean) => void;
  updateCartQty: (variantId: number, qty: number) => void;
  removeFromCart: (variantId: number) => void;
  clearCart: () => void;
  replaceCartAndCheckout: (variantId: number, qty?: number) => void;

  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;

  variantModalProduct: Product | null;
  variantGoCheckout: boolean;
  openVariantPicker: (productId: number, goCheckout?: boolean) => void;
  closeVariantPicker: () => void;

  checkoutOpen: boolean;
  checkoutIdempotencyKey: string | null;
  openCheckout: () => void;
  closeCheckout: () => void;

  invoiceOrder: OrderConfirmation | null;
  showInvoice: (order: OrderConfirmation) => void;
  closeInvoice: () => void;

  trackOpen: boolean;
  openTrack: () => void;
  closeTrack: () => void;

  toast: string | null;
  showToast: (msg: string) => void;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const [browserStore] = useState(createBrowserStore);
  const { lang, cart, hydrated: browserHydrated } = useSyncExternalStore(
    browserStore.subscribe,
    browserStore.getSnapshot,
    browserStore.getServerSnapshot
  );
  const { setLang, persistCart } = browserStore;
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>(FALLBACK_PRICING_TIERS);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(FALLBACK_DELIVERY_ZONES);
  const [enforceInventory, setEnforceInventory] = useState(false);
  const [catalogSettled, setCatalogSettled] = useState(false);
  const catalogLoading = browserHydrated && Boolean(SITE_CONFIG.apiBaseUrl) && !catalogSettled;

  const [cartOpen, setCartOpen] = useState(false);
  const [variantModalProduct, setVariantModalProduct] = useState<Product | null>(null);
  const [variantGoCheckout, setVariantGoCheckout] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutIdempotencyKey, setCheckoutIdempotencyKey] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderConfirmation | null>(null);
  const [trackOpen, setTrackOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Initialize analytics consent & UTM on client mount
  useEffect(() => {
    initConsentDefaults();
    captureUtmParams();
    if (getConsent() === "granted") {
      loadTrackingScripts();
    }

    // Global delegated analytics tracking for tel:/WhatsApp clicks
    const onDocClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('a[href^="tel:"], a[href*="wa.me"]');
      if (!target) return;
      const href = target.getAttribute("href") || "";
      trackEvent(href.startsWith("tel:") ? "phone_click" : "whatsapp_click", {
        method: href.startsWith("tel:") ? "phone" : "whatsapp",
        page_path: window.location.pathname
      });
    };
    document.addEventListener("click", onDocClick);
    return () => {
      document.removeEventListener("click", onDocClick);
    };
  }, []);

  // Hydrate live catalog from Cloudflare Worker API when configured
  useEffect(() => {
    if (!SITE_CONFIG.apiBaseUrl) return;
    let cancelled = false;
    fetch(`${SITE_CONFIG.apiBaseUrl}/api/catalog`, { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            enforce_inventory?: boolean;
            products?: Product[];
            pricing_tiers?: PricingTier[];
            delivery_zones?: DeliveryZone[];
          } | null
        ) => {
          if (cancelled || !data?.ok) return;
          if (Array.isArray(data.products) && data.products.length > 0) setProducts(data.products);
          if (Array.isArray(data.pricing_tiers) && data.pricing_tiers.length > 0) {
            setPricingTiers(data.pricing_tiers);
          }
          if (Array.isArray(data.delivery_zones) && data.delivery_zones.length > 0) {
            setDeliveryZones(data.delivery_zones);
          }
          setEnforceInventory(Boolean(data.enforce_inventory));
        }
      )
      .catch(() => {
        // gracefully keep static fallback catalog
      })
      .finally(() => {
        if (!cancelled) setCatalogSettled(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const t = useCallback((ta: string, en: string) => (lang === "ta" ? ta : en), [lang]);

  const cartSummary = useMemo(
    () => calculateCartSummary(cart, products, pricingTiers),
    [cart, products, pricingTiers]
  );

  const addToCart = useCallback(
    (variantId: number, qty = 1, openDrawer = false) => {
      const product = products.find((p) => p.variants.some((v) => v.id === variantId));
      const variant = product?.variants.find((v) => v.id === variantId);
      if (!product || !variant) return;

      const existing = cart.find((i) => i.variantId === variantId);
      const next = existing
        ? cart.map((i) => (i.variantId === variantId ? { ...i, qty: i.qty + qty } : i))
        : [...cart, { variantId, qty }];
      persistCart(next);

      trackEvent("add_to_cart", {
        currency: "INR",
        value: variant.price_inr * qty,
        item_id: product.sku,
        item_name: product.name_en,
        item_category: product.category,
        quantity: qty
      });

      showToast(
        lang === "ta"
          ? `${variant.label_ta} கூடையில் சேர்க்கப்பட்டது.`
          : `${variant.label_en} added to cart.`
      );
      if (openDrawer) setCartOpen(true);
    },
    [cart, lang, persistCart, products, showToast]
  );

  const updateCartQty = useCallback(
    (variantId: number, qty: number) => {
      const next =
        qty <= 0
          ? cart.filter((i) => i.variantId !== variantId)
          : cart.map((i) => (i.variantId === variantId ? { ...i, qty } : i));
      persistCart(next);
    },
    [cart, persistCart]
  );

  const removeFromCart = useCallback(
    (variantId: number) => {
      persistCart(cart.filter((i) => i.variantId !== variantId));
    },
    [cart, persistCart]
  );

  const clearCart = useCallback(() => persistCart([]), [persistCart]);

  const openCheckout = useCallback(() => {
    const summary = calculateCartSummary(cart, products, pricingTiers);
    if (!summary.lines.length || !summary.meetsMoq) {
      showToast(
        lang === "ta" ? "குறைந்தபட்ச ஆர்டர் 5 kg." : "Minimum order quantity is 5 kg."
      );
      return;
    }
    setCheckoutIdempotencyKey(newIdempotencyKey());
    setCartOpen(false);
    setCheckoutOpen(true);
    trackEvent("begin_checkout", {
      currency: "INR",
      value: summary.subtotal,
      total_weight_kg: summary.totalWeightKg
    });
  }, [cart, lang, pricingTiers, products, showToast]);

  const replaceCartAndCheckout = useCallback(
    (variantId: number, qty = 1) => {
      persistCart([{ variantId, qty }]);
      setCheckoutIdempotencyKey(newIdempotencyKey());
      setCartOpen(false);
      setCheckoutOpen(true);
    },
    [persistCart]
  );

  const openVariantPicker = useCallback(
    (productId: number, goCheckout = false) => {
      const p = products.find((x) => x.id === productId);
      if (!p || !p.variants.length) return;
      const first = p.variants[0]!;
      trackEvent("view_item", {
        currency: "INR",
        value: first.price_inr,
        item_id: p.sku,
        item_name: p.name_en,
        item_category: p.category
      });

      if (p.variants.length === 1) {
        if (goCheckout) replaceCartAndCheckout(first.id, 1);
        else addToCart(first.id, 1, true);
        return;
      }
      setVariantGoCheckout(goCheckout);
      setVariantModalProduct(p);
    },
    [addToCart, products, replaceCartAndCheckout]
  );

  const value: StorefrontContextValue = {
    lang,
    setLang,
    t,
    products,
    pricingTiers,
    deliveryZones,
    enforceInventory,
    catalogLoading,
    cart,
    cartSummary,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    replaceCartAndCheckout,
    cartOpen,
    setCartOpen,
    variantModalProduct,
    variantGoCheckout,
    openVariantPicker,
    closeVariantPicker: () => setVariantModalProduct(null),
    checkoutOpen,
    checkoutIdempotencyKey,
    openCheckout,
    closeCheckout: () => setCheckoutOpen(false),
    invoiceOrder,
    showInvoice: (order) => {
      setCheckoutOpen(false);
      setInvoiceOrder(order);
    },
    closeInvoice: () => setInvoiceOrder(null),
    trackOpen,
    openTrack: () => setTrackOpen(true),
    closeTrack: () => setTrackOpen(false),
    toast,
    showToast
  };

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) throw new Error("useStorefront must be used inside StorefrontProvider");
  return ctx;
}
