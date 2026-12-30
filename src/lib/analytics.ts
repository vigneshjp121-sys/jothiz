"use client";

import type { UtmData } from "@/types";
import { SITE_CONFIG } from "./config";

export const CONSENT_KEY = "jothiz_consent_v1";
const UTM_KEY = "jothiz_utm_v1";
const seenEvents = new Set<string>();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[][];
      push?: (...args: unknown[]) => void;
      loaded?: boolean;
      version?: string;
    };
    _fbq?: unknown;
  }
}

const ALLOWED_KEYS = new Set([
  "currency",
  "value",
  "transaction_id",
  "item_id",
  "item_name",
  "item_category",
  "quantity",
  "items",
  "flow",
  "method",
  "inquiry_type",
  "page_path",
  "lang",
  "delivery_method",
  "tier_name",
  "total_weight_kg"
]);

export function initConsentDefaults(): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    wait_for_update: 500
  });
}

export function captureUtmParams(): void {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("utm_source");
    const medium = params.get("utm_medium");
    const campaign = params.get("utm_campaign");
    if (source || medium || campaign) {
      const utm: UtmData = {
        source: (source || "").slice(0, 80),
        medium: (medium || "").slice(0, 80),
        campaign: (campaign || "").slice(0, 100),
        content: (params.get("utm_content") || "").slice(0, 100),
        term: (params.get("utm_term") || "").slice(0, 100),
        capturedAt: new Date().toISOString()
      };
      sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
    }
  } catch {
    // ignore storage errors
  }
}

export function getStoredUtm(): UtmData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    return raw ? (JSON.parse(raw) as UtmData) : null;
  } catch {
    return null;
  }
}

export function getConsent(): "granted" | "denied" | "unknown" {
  if (typeof window === "undefined") return "unknown";
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    if (v === "granted" || v === "denied") return v;
    return "unknown";
  } catch {
    return "unknown";
  }
}

export function loadTrackingScripts(): void {
  if (typeof window === "undefined") return;
  if (SITE_CONFIG.gtmId && !document.getElementById("jothiz-gtm-script")) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.id = "jothiz-gtm-script";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(SITE_CONFIG.gtmId)}`;
    document.head.appendChild(s);
  }
  if (SITE_CONFIG.ga4MeasurementId && !document.getElementById("jothiz-ga4-script")) {
    const s = document.createElement("script");
    s.id = "jothiz-ga4-script";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(SITE_CONFIG.ga4MeasurementId)}`;
    document.head.appendChild(s);
    window.gtag?.("js", new Date());
    window.gtag?.("config", SITE_CONFIG.ga4MeasurementId, { anonymize_ip: true, send_page_view: true });
  }
  if (SITE_CONFIG.metaPixelId && !window.fbq) {
    const n: NonNullable<Window["fbq"]> = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue?.push(args);
    };
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    window.fbq = n;
    if (!window._fbq) window._fbq = n;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    window.fbq("init", SITE_CONFIG.metaPixelId);
    window.fbq("track", "PageView");
  }
}

export function setConsent(value: "granted" | "denied"): void {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // ignore
  }
  window.gtag?.("consent", "update", {
    analytics_storage: value === "granted" ? "granted" : "denied",
    ad_storage: value === "granted" ? "granted" : "denied"
  });
  if (value === "granted") {
    loadTrackingScripts();
  }
}

export function trackEvent(
  eventName: string,
  params: Record<string, unknown> = {},
  options: { eventId?: string; deduplicate?: boolean } = {}
): void {
  if (typeof window === "undefined") return;
  const dedupKey = options.eventId || `${eventName}:${String(params.transaction_id || params.item_id || "")}`;
  if (options.deduplicate && seenEvents.has(dedupKey)) return;
  if (options.deduplicate) seenEvents.add(dedupKey);

  if (getConsent() !== "granted") return;

  const cleanParams: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) {
    if (ALLOWED_KEYS.has(k) && v !== undefined) cleanParams[k] = v;
  }
  const utm = getStoredUtm();
  if (utm) {
    cleanParams.utm_source = utm.source;
    cleanParams.utm_medium = utm.medium;
    cleanParams.utm_campaign = utm.campaign;
  }

  try {
    window.dataLayer?.push({ event: eventName, event_id: options.eventId, ...cleanParams });
    if (SITE_CONFIG.ga4MeasurementId && typeof window.gtag === "function") {
      window.gtag("event", eventName, cleanParams);
    }
    if (window.fbq) {
      const metaMap: Record<string, string> = {
        page_view: "PageView",
        view_item: "ViewContent",
        add_to_cart: "AddToCart",
        begin_checkout: "InitiateCheckout",
        purchase: "Purchase",
        wholesale_enquiry: "Lead",
        generate_lead: "Lead",
        whatsapp_click: "Contact",
        phone_click: "Contact"
      };
      const fbEvent = metaMap[eventName];
      if (fbEvent) {
        const payload: Record<string, unknown> = {};
        if (cleanParams.value !== undefined) payload.value = cleanParams.value;
        if (cleanParams.currency) payload.currency = cleanParams.currency;
        if (cleanParams.item_name) payload.content_name = cleanParams.item_name;
        if (cleanParams.item_category) payload.content_category = cleanParams.item_category;
        window.fbq("track", fbEvent, payload, options.eventId ? { eventID: options.eventId } : undefined);
      }
    }
  } catch {
    // never break UX
  }
}
