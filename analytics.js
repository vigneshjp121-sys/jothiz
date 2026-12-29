/**
 * JOTHIZ — Privacy-Aware Analytics, Meta Pixel & UTM Tracking Module
 * - Supports GTM, GA4, and Meta Pixel once IDs are configured in config.js.
 * - Respects user consent choice stored in localStorage ('jothiz_consent_v1').
 * - Deduplicates events via event_id.
 * - Never transmits phone numbers, emails, names, or addresses to analytics.
 */
(() => {
  "use strict";

  const cfg = window.JOTHIZ_CONFIG || {};
  const CONSENT_KEY = "jothiz_consent_v1";
  const UTM_KEY = "jothiz_utm_v1";
  const seenEvents = new Set();

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  function captureUtmParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const source = params.get("utm_source");
      const medium = params.get("utm_medium");
      const campaign = params.get("utm_campaign");
      const content = params.get("utm_content");
      const term = params.get("utm_term");
      if (source || medium || campaign) {
        const utm = {
          source: (source || "").slice(0, 80),
          medium: (medium || "").slice(0, 80),
          campaign: (campaign || "").slice(0, 100),
          content: (content || "").slice(0, 100),
          term: (term || "").slice(0, 100),
          capturedAt: new Date().toISOString()
        };
        sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
      }
    } catch { /* ignore storage errors */ }
  }

  function getStoredUtm() {
    try {
      const raw = sessionStorage.getItem(UTM_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY) || "unknown"; } catch { return "unknown"; }
  }

  function loadGtmAndGa4() {
    if (cfg.gtmId && !document.getElementById("jothiz-gtm-script")) {
      window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      const s = document.createElement("script");
      s.id = "jothiz-gtm-script";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(cfg.gtmId)}`;
      document.head.appendChild(s);
    }

    if (cfg.ga4MeasurementId && !document.getElementById("jothiz-ga4-script")) {
      const s = document.createElement("script");
      s.id = "jothiz-ga4-script";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4MeasurementId)}`;
      document.head.appendChild(s);
      gtag("js", new Date());
      gtag("config", cfg.ga4MeasurementId, { anonymize_ip: true, send_page_view: true });
    }
  }

  function loadMetaPixel() {
    if (!cfg.metaPixelId || window.fbq) return;
    const f = window;
    const n = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    window.fbq("init", cfg.metaPixelId);
    window.fbq("track", "PageView");
  }

  function setConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch {}
    const banner = document.getElementById("consentBanner");
    if (banner) banner.remove();

    gtag("consent", "update", {
      analytics_storage: value === "granted" ? "granted" : "denied",
      ad_storage: value === "granted" ? "granted" : "denied"
    });
    if (value === "granted") {
      loadGtmAndGa4();
      loadMetaPixel();
    }
  }

  function renderConsentBanner() {
    if (getConsent() !== "unknown") return;
    const el = document.createElement("div");
    el.id = "consentBanner";
    el.className = "consent-banner";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Privacy and analytics consent");
    const inSubdir = /\/(blog|admin)(\/|$)/.test(window.location.pathname);
    const privacyHref = (inSubdir ? "../" : "") + "privacy-policy.html";
    el.innerHTML =
      '<div class="consent-inner">' +
      '<p>We use privacy-friendly cookies for analytics to improve JOTHIZ. No personal contact details are shared with advertisers. ' +
      `<a href="${privacyHref}">Privacy Policy</a></p>` +
      '<div class="consent-actions">' +
      '<button type="button" class="btn btn-outline btn-sm" id="consentDeclineBtn">Essential Only</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="consentAcceptBtn">Accept Analytics</button>' +
      '</div></div>';
    document.body.appendChild(el);
    document.getElementById("consentAcceptBtn")?.addEventListener("click", () => setConsent("granted"));
    document.getElementById("consentDeclineBtn")?.addEventListener("click", () => setConsent("denied"));
  }

  function track(eventName, params = {}, options = {}) {
    const dedupKey = options.eventId || `${eventName}:${params.transaction_id || params.item_id || ""}`;
    if (options.deduplicate && seenEvents.has(dedupKey)) return;
    if (options.deduplicate) seenEvents.add(dedupKey);

    const utm = getStoredUtm();
    const cleanParams = {};
    // Explicit allow-list to guarantee no PII ever enters analytics
    const allowedKeys = [
      "currency", "value", "transaction_id", "item_id", "item_name", "item_category",
      "quantity", "items", "flow", "method", "inquiry_type", "page_path", "lang",
      "delivery_method", "tier_name", "total_weight_kg"
    ];
    for (const k of allowedKeys) {
      if (params[k] !== undefined) cleanParams[k] = params[k];
    }
    if (utm) {
      cleanParams.utm_source = utm.source;
      cleanParams.utm_medium = utm.medium;
      cleanParams.utm_campaign = utm.campaign;
    }

    if (getConsent() !== "granted") return;

    try {
      window.dataLayer.push({ event: eventName, event_id: options.eventId, ...cleanParams });
      if (cfg.ga4MeasurementId && typeof window.gtag === "function") {
        window.gtag("event", eventName, cleanParams);
      }
      if (window.fbq) {
        const metaMap = {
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
          const fbPayload = {};
          if (cleanParams.value !== undefined) fbPayload.value = cleanParams.value;
          if (cleanParams.currency) fbPayload.currency = cleanParams.currency;
          if (cleanParams.item_name) fbPayload.content_name = cleanParams.item_name;
          if (cleanParams.item_category) fbPayload.content_category = cleanParams.item_category;
          const metaOpts = options.eventId ? { eventID: options.eventId } : undefined;
          window.fbq("track", fbEvent, fbPayload, metaOpts);
        }
      }
    } catch { /* never break user flows */ }
  }

  // Default Consent Mode v2 (denied until accepted)
  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    wait_for_update: 500
  });

  captureUtmParams();
  if (getConsent() === "granted") {
    loadGtmAndGa4();
    loadMetaPixel();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderConsentBanner();
    track("page_view", { page_path: window.location.pathname });
  });

  // Global delegated tracking for WhatsApp & Phone links
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="tel:"], a[href*="wa.me"]');
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.startsWith("tel:")) {
      track("phone_click", { method: "phone", page_path: window.location.pathname });
    } else {
      track("whatsapp_click", { method: "whatsapp", page_path: window.location.pathname });
    }
  });

  window.JOTHIZ_ANALYTICS = { track, getStoredUtm, setConsent, getConsent };
})();
