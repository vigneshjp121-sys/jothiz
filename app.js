/**
 * JOTHIZ — Storefront Application Logic
 * - XSS-safe escaping for all dynamic/stored content
 * - Persistent Tamil/English language switch (localStorage + ?lang= query)
 * - Automatic quantity-based tier pricing matching worker/src/lib/pricing.js
 * - Cloudflare Worker + D1 API integration with graceful WhatsApp fallback
 * - Idempotent checkout, secure order tracking (ref + phone), printable invoice
 */
(() => {
  "use strict";

  const cfg = window.JOTHIZ_CONFIG || {};
  const CONTACT = cfg.contact || {};
  const WA_DIGITS = CONTACT.whatsappDigits || "918838662641";
  const LANG_KEY = "jothiz_lang_v1";
  const CART_KEY = "jothiz_cart_v4";
  const ORDERS_KEY = "jothiz_orders_v2";

  const DEFAULT_TIERS = cfg.pricingTiers || [
    { tierName: "Retail 5–9 kg", minWeightKg: 5, maxWeightKg: 9.999, ratePerKg: 75 },
    { tierName: "Starter 10–29 kg", minWeightKg: 10, maxWeightKg: 29.999, ratePerKg: 70 },
    { tierName: "Commercial 30–49 kg", minWeightKg: 30, maxWeightKg: 49.999, ratePerKg: 65 },
    { tierName: "Farm Sack 50–99 kg", minWeightKg: 50, maxWeightKg: 99.999, ratePerKg: 63 },
    { tierName: "Mega Bulk 100 kg+", minWeightKg: 100, maxWeightKg: null, ratePerKg: 62 }
  ];

  // Verified product catalog & photography (mirrors migrations/0002_seed_data.sql)
  const DEFAULT_PRODUCTS = [
    {
      id: 1, sku: "JTZ-CS-1KG", category: "retail",
      name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 1 kg பவுச் (குறைந்தபட்சம் 5 kg)",
      name_en: "Kavundapadi Country Sugar — 1 kg Pouch (Min 5 kg)",
      short_label_ta: "குடும்பம் & சோதனை பேக்", short_label_en: "Family & Trial Pack",
      description_ta: "குடும்ப உபயோகம் மற்றும் சோதனை ஆர்டர்களுக்கு ஏற்ற தனித்தனி 1 kg சீல் செய்யப்பட்ட பவுச் பேக்குகள். குறைந்தபட்ச ஆர்டர் 5 kg (₹75/kg).",
      description_en: "Individual 1 kg sealed pouches suitable for households and trial orders. Minimum order is 5 kg (₹75/kg).",
      image_url: "images/jothiz-pouches-2.jpg",
      variants: [
        { id: 1, label_ta: "5 kg (5 × 1 kg பவுச்)", label_en: "5 kg (5 × 1 kg Pouches)", weight_kg: 5, price_inr: 375 },
        { id: 2, label_ta: "6 kg (6 × 1 kg பவுச்)", label_en: "6 kg (6 × 1 kg Pouches)", weight_kg: 6, price_inr: 450 },
        { id: 3, label_ta: "7 kg (7 × 1 kg பவுச்)", label_en: "7 kg (7 × 1 kg Pouches)", weight_kg: 7, price_inr: 525 },
        { id: 4, label_ta: "8 kg (8 × 1 kg பவுச்)", label_en: "8 kg (8 × 1 kg Pouches)", weight_kg: 8, price_inr: 600 },
        { id: 5, label_ta: "9 kg (9 × 1 kg பவுச்)", label_en: "9 kg (9 × 1 kg Pouches)", weight_kg: 9, price_inr: 675 }
      ]
    },
    {
      id: 2, sku: "JTZ-CS-10KG", category: "commercial", is_featured: 1,
      name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 10 kg பேக்",
      name_en: "Kavundapadi Country Sugar — 10 kg Starter Pack",
      short_label_ta: "ஆரம்ப வணிக பேக்", short_label_en: "Starter Commercial Pack",
      description_ta: "சிறிய டீக்கடைகள், கஃபேக்கள் மற்றும் பெரிய குடும்பங்களுக்கு ஏற்ற 10 kg தொகுப்பு (₹70/kg).",
      description_en: "10 kg pack suited for small tea shops, cafes, and joint families (₹70/kg).",
      image_url: "images/jothiz-pouches-1.jpg",
      variants: [
        { id: 6, label_ta: "10 kg பேக்", label_en: "10 kg Starter Pack", weight_kg: 10, price_inr: 700 }
      ]
    },
    {
      id: 3, sku: "JTZ-CS-20KG", category: "commercial", is_featured: 1,
      name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 20 kg வணிக பேக்",
      name_en: "Kavundapadi Country Sugar — 20 kg Commercial Pack",
      short_label_ta: "டீக்கடை & பேக்கரி பேக்", short_label_en: "Tea Shop & Bakery Pack",
      description_ta: "தினசரி டீக்கடைகள், பேக்கரிகள் மற்றும் இனிப்பகங்களுக்கான 20 kg வணிக பேக் (₹70/kg).",
      description_en: "20 kg commercial pack designed for daily tea shops, bakeries, and sweet shops (₹70/kg).",
      image_url: "images/jothiz-pouches-3.jpg",
      variants: [
        { id: 7, label_ta: "20 kg வணிக பேக்", label_en: "20 kg Commercial Pack", weight_kg: 20, price_inr: 1400 }
      ]
    },
    {
      id: 4, sku: "JTZ-CS-30KG", category: "wholesale", is_featured: 1,
      name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 30 kg மூட்டை",
      name_en: "Kavundapadi Country Sugar — 30 kg Branded Sack",
      short_label_ta: "சிறப்பு மொத்த மூட்டை", short_label_en: "30 kg Wholesale Sack",
      description_ta: "டீக்கடைகள், பேக்கரிகள், உணவகங்கள் மற்றும் மளிகை கடைகளுக்கான 30 kg நெசவு சாக்கு மூட்டை (₹65/kg = ₹1,950).",
      description_en: "30 kg woven sack with inner liner for tea stalls, bakeries, restaurants, and grocery stores (₹65/kg = ₹1,950).",
      image_url: "images/jothiz-30kg-sack.jpg",
      variants: [
        { id: 8, label_ta: "30 kg சாக்கு மூட்டை", label_en: "30 kg Branded Sack", weight_kg: 30, price_inr: 1950 }
      ]
    },
    {
      id: 5, sku: "JTZ-CS-50KG", category: "wholesale",
      name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 50 kg மூட்டை",
      name_en: "Kavundapadi Country Sugar — 50 kg Farm Sack",
      short_label_ta: "மொத்த பண்ணை மூட்டை", short_label_en: "50 kg Wholesale Sack",
      description_ta: "பேக்கரிகள், இனிப்பகங்கள் மற்றும் மொத்த விநியோகஸ்தர்களுக்கான 50 kg சாக்கு மூட்டை (₹63/kg = ₹3,150).",
      description_en: "50 kg sack suited for bakeries, sweet makers, catering, and grocery distributors (₹63/kg = ₹3,150).",
      image_url: "images/jothiz-50kg-sack.jpg",
      variants: [
        { id: 9, label_ta: "50 kg சாக்கு மூட்டை", label_en: "50 kg Farm Sack", weight_kg: 50, price_inr: 3150 }
      ]
    },
    {
      id: 6, sku: "JTZ-CS-100KG", category: "wholesale",
      name_ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை — 100 kg (2 × 50 kg)",
      name_en: "Kavundapadi Country Sugar — 100 kg Mega Pack (2 × 50 kg)",
      short_label_ta: "மெகா மொத்த சப்ளை", short_label_en: "100 kg Bulk Supply",
      description_ta: "மொத்த விநியோகஸ்தர்கள், உணவகங்கள் மற்றும் விசேஷ தேவைகளுக்கான 2 × 50 kg மூட்டைகள் (₹62/kg = ₹6,200).",
      description_en: "Two 50 kg sacks for distributors, sweet manufacturers, hotels, and large events (₹62/kg = ₹6,200).",
      image_url: "images/jothiz-100kg-sack.jpg",
      variants: [
        { id: 10, label_ta: "100 kg (2 × 50 kg மூட்டை)", label_en: "100 kg (2 × 50 kg Sacks)", weight_kg: 100, price_inr: 6200 }
      ]
    }
  ];

  const GALLERY_PHOTOS = [
    { src: "images/jothiz-30kg-sack.jpg", ta: "JOTHIZ 30 kg நெசவு சாக்கு மூட்டை", en: "JOTHIZ 30 kg Woven Sack" },
    { src: "images/jothiz-50kg-sack.jpg", ta: "JOTHIZ 50 kg மொத்த சாக்கு மூட்டை", en: "JOTHIZ 50 kg Wholesale Sack" },
    { src: "images/jothiz-100kg-sack.jpg", ta: "JOTHIZ 100 kg தொகுப்பு (2 × 50 kg)", en: "JOTHIZ 100 kg Pack (2 × 50 kg Sacks)" },
    { src: "images/jothiz-30kg-promo.jpg", ta: "30 kg மூட்டை — ₹1,950 (₹65/kg)", en: "30 kg Sack — ₹1,950 (₹65/kg)" },
    { src: "images/jothiz-pouches-1.jpg", ta: "சீல் செய்யப்பட்ட பவுச் பேக்குகள்", en: "Sealed Pouch Packs" },
    { src: "images/jothiz-pouches-2.jpg", ta: "1 kg பவுச் பேக் (குறைந்தபட்சம் 5 kg)", en: "1 kg Pouch Pack (Min 5 kg Order)" },
    { src: "images/jothiz-pouches-3.jpg", ta: "டீக்கடை & பேக்கரி பவுச் தொகுப்பு", en: "Tea Shop & Bakery Multi-Pouch Pack" },
    { src: "images/jothiz-pouches-4.jpg", ta: "கவுந்தப்பாடி நாட்டுச் சர்க்கரை தோற்றம்", en: "Kavundapadi Country Sugar Texture" }
  ];

  let products = DEFAULT_PRODUCTS.slice();
  let pricingTiers = DEFAULT_TIERS.slice();
  let cart = [];
  let currentLang = detectInitialLang();
  let currentFilter = document.body?.dataset?.defaultFilter || "all";
  let currentSearch = "";
  let activeVariantProductId = null;
  let activeVariantId = null;
  let isSubmittingOrder = false;
  let checkoutIdempotencyKey = null;

  /* ---------- Utilities ---------- */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeImgSrc(src) {
    if (!src) return "images/jothiz-30kg-sack.jpg";
    if (src.startsWith("http://") || src.startsWith("https://")) return src;
    return src.replace(/^\/+/, "");
  }

  function formatInr(amount) {
    const n = Number(amount) || 0;
    return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  function newIdempotencyKey() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function track(eventName, params = {}, options = {}) {
    window.JOTHIZ_ANALYTICS?.track(eventName, params, options);
  }

  function showToast(msg) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* ---------- Language Persistence ---------- */
  function detectInitialLang() {
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q === "en" || q === "ta") {
        localStorage.setItem(LANG_KEY, q);
        return q;
      }
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "ta") return saved;
    } catch { /* ignore */ }
    const docLang = (document.documentElement.lang || "").toLowerCase();
    return docLang.startsWith("en") ? "en" : "ta";
  }

  function setLang(lang) {
    if (lang !== "ta" && lang !== "en") return;
    currentLang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
    document.documentElement.lang = lang;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll("[data-ta][data-en]").forEach((el) => {
      el.textContent = lang === "ta" ? el.getAttribute("data-ta") : el.getAttribute("data-en");
    });

    document.querySelectorAll("[data-ph-ta][data-ph-en]").forEach((el) => {
      el.setAttribute("placeholder", lang === "ta" ? el.getAttribute("data-ph-ta") : el.getAttribute("data-ph-en"));
    });

    renderProducts();
    renderGallery();
    updateCartUI();
  }

  /* ---------- Storage ---------- */
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      cart = Array.isArray(parsed)
        ? parsed.filter((i) => Number.isInteger(i.variantId) && Number.isInteger(i.qty) && i.qty > 0)
        : [];
    } catch {
      cart = [];
    }
  }

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* ignore */ }
  }

  function loadLocalOrders() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLocalOrder(order) {
    const list = loadLocalOrders();
    list.unshift(order);
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list.slice(0, 15))); } catch { /* ignore */ }
  }

  /* ---------- Pricing Engine (mirrors worker/src/lib/pricing.js) ---------- */
  function findVariant(variantId) {
    for (const p of products) {
      const v = (p.variants || []).find((x) => Number(x.id) === Number(variantId));
      if (v) return { product: p, variant: v };
    }
    return null;
  }

  function resolveTier(totalWeightKg) {
    const sorted = [...pricingTiers].sort((a, b) => b.minWeightKg - a.minWeightKg);
    for (const t of sorted) {
      if (totalWeightKg >= t.minWeightKg && (t.maxWeightKg == null || totalWeightKg <= t.maxWeightKg)) {
        return t;
      }
    }
    return null;
  }

  function calculateCartSummary() {
    let totalWeightKg = 0;
    let baseSubtotal = 0;
    let totalItems = 0;
    const rawLines = [];

    for (const item of cart) {
      const found = findVariant(item.variantId);
      if (!found) continue;
      const { product, variant } = found;
      const lineWeight = Number((variant.weight_kg * item.qty).toFixed(3));
      const baseUnit = Number(variant.price_inr);
      totalWeightKg = Number((totalWeightKg + lineWeight).toFixed(3));
      baseSubtotal += baseUnit * item.qty;
      totalItems += item.qty;
      rawLines.push({ product, variant, qty: item.qty, lineWeight, baseUnit });
    }

    const tier = resolveTier(totalWeightKg);
    let subtotal = 0;
    const lines = rawLines.map((line) => {
      const appliedUnit = tier
        ? Math.min(line.baseUnit, Math.round(line.variant.weight_kg * tier.ratePerKg))
        : line.baseUnit;
      const lineTotal = appliedUnit * line.qty;
      subtotal += lineTotal;
      return { ...line, appliedUnit, lineTotal };
    });

    const discount = Math.max(0, baseSubtotal - subtotal);
    const minKg = cfg.minOrderWeightKg || 5;
    return {
      lines,
      totalItems,
      totalWeightKg,
      tier,
      baseSubtotal,
      discount,
      subtotal,
      meetsMoq: totalWeightKg >= minKg
    };
  }

  /* ---------- API Hydration (when Cloudflare Worker is configured) ---------- */
  async function hydrateFromApi() {
    if (!cfg.apiBaseUrl) return;
    try {
      const resp = await fetch(`${cfg.apiBaseUrl.replace(/\/$/, "")}/api/catalog`, {
        headers: { Accept: "application/json" }
      });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data.ok && Array.isArray(data.products) && data.products.length > 0) {
        products = data.products;
        if (Array.isArray(data.pricing_tiers) && data.pricing_tiers.length > 0) {
          pricingTiers = data.pricing_tiers.map((t) => ({
            tierName: t.tier_name,
            minWeightKg: t.min_weight_kg,
            maxWeightKg: t.max_weight_kg,
            ratePerKg: t.rate_per_kg_inr
          }));
        }
        renderProducts();
        updateCartUI();
      }
    } catch { /* keep offline fallback catalog */ }
  }

  async function hydrateTestimonials() {
    const container = document.getElementById("verifiedTestimonials");
    if (!container || !cfg.apiBaseUrl) return;
    try {
      const resp = await fetch(`${cfg.apiBaseUrl.replace(/\/$/, "")}/api/testimonials`);
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data.ok || !Array.isArray(data.testimonials) || data.testimonials.length === 0) return;

      container.innerHTML = data.testimonials.map((t) => {
        const quote = currentLang === "ta" && t.quote_ta ? t.quote_ta : t.quote_en;
        const meta = [t.customer_role, t.city].filter(Boolean).join(" • ");
        return `<article class="info-card">
          <p>“${escapeHtml(quote)}”</p>
          <p style="margin-top:12px;font-weight:700;color:var(--green);">${escapeHtml(t.customer_name)}</p>
          ${meta ? `<p style="font-size:0.8rem;color:var(--brown);">${escapeHtml(meta)}</p>` : ""}
        </article>`;
      }).join("");
    } catch { /* stay on honest feedback invite */ }
  }

  /* ---------- Rendering ---------- */
  function renderProducts() {
    const grid = document.getElementById("productsGrid");
    if (!grid) return;

    const filtered = products.filter((p) => {
      const matchCat =
        currentFilter === "all" ||
        p.category === currentFilter ||
        (currentFilter === "bulk" && (p.category === "commercial" || p.category === "wholesale"));
      if (!matchCat) return false;
      if (!currentSearch) return true;
      const q = currentSearch.toLowerCase();
      return (
        (p.name_en || "").toLowerCase().includes(q) ||
        (p.name_ta || "").toLowerCase().includes(q) ||
        (p.description_en || "").toLowerCase().includes(q) ||
        (p.variants || []).some((v) => `${v.weight_kg} kg`.includes(q))
      );
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="info-card" style="grid-column:1/-1;text-align:center;">
        <p>${currentLang === "ta" ? "தேடிய பேக் கிடைக்கவில்லை." : "No matching packs found."}</p>
      </div>`;
      return;
    }

    grid.innerHTML = filtered.map((p) => {
      const title = currentLang === "ta" ? p.name_ta : p.name_en;
      const desc = currentLang === "ta" ? p.description_ta : p.description_en;
      const cat = currentLang === "ta" ? p.short_label_ta : p.short_label_en;
      const firstV = (p.variants || [])[0];
      if (!firstV) return "";
      const perKg = Math.round(firstV.price_inr / firstV.weight_kg);
      const waText = encodeURIComponent(
        currentLang === "ta"
          ? `வணக்கம் JOTHIZ, "${p.name_ta}" (${formatInr(firstV.price_inr)}) பற்றிய விலை & டெலிவரி விவரங்கள் தேவை.`
          : `Hello JOTHIZ, I would like pricing and delivery details for "${p.name_en}" (${formatInr(firstV.price_inr)}).`
      );
      const badgeText = p.is_featured
        ? (currentLang === "ta" ? "பிரபலம்" : "Popular")
        : (currentLang === "ta" ? `${firstV.weight_kg} kg` : `${firstV.weight_kg} kg`);

      return `<article class="product-card" data-product-id="${escapeHtml(p.id)}">
        <div class="product-media">
          <img src="${escapeHtml(safeImgSrc(p.image_url))}" alt="${escapeHtml(title)}" width="480" height="360" loading="lazy" decoding="async">
          <span class="product-badge">${escapeHtml(badgeText)}</span>
        </div>
        <div class="product-body">
          <div class="product-cat">${escapeHtml(cat)}</div>
          <h3 class="product-title">${escapeHtml(title)}</h3>
          <p class="product-desc">${escapeHtml(desc)}</p>
          <div class="product-price-row">
            <span class="product-price">${escapeHtml(formatInr(firstV.price_inr))}${p.variants.length > 1 ? "+" : ""}</span>
            <span class="product-unit">₹${escapeHtml(perKg)}/kg</span>
          </div>
          <div class="product-actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="add-cart" data-id="${escapeHtml(p.id)}">
              ${currentLang === "ta" ? "கூடையில் சேர்க்க" : "Add to Cart"}
            </button>
            <button type="button" class="btn btn-primary btn-sm" data-action="quick-order" data-id="${escapeHtml(p.id)}">
              ${currentLang === "ta" ? "ஆர்டர் செய்க" : "Order Now"}
            </button>
          </div>
          <div class="product-meta-row">
            <span>${currentLang === "ta" ? "நேரடி கட்டணம் / COD" : "Direct Pay / COD"}</span>
            <a href="https://wa.me/${WA_DIGITS}?text=${waText}" target="_blank" rel="noopener noreferrer">
              ${currentLang === "ta" ? "WhatsApp விசாரணை" : "WhatsApp Enquiry"}
            </a>
          </div>
        </div>
      </article>`;
    }).join("");
  }

  function renderGallery() {
    const grid = document.getElementById("realGalleryGrid");
    if (!grid) return;
    grid.innerHTML = GALLERY_PHOTOS.map((item, idx) => {
      const cap = currentLang === "ta" ? item.ta : item.en;
      return `<button type="button" class="gallery-card" data-action="lightbox" data-idx="${idx}">
        <img src="${escapeHtml(safeImgSrc(item.src))}" alt="${escapeHtml(cap)}" width="400" height="300" loading="lazy" decoding="async">
        <div class="gallery-cap">${escapeHtml(cap)}</div>
      </button>`;
    }).join("");
  }

  function updateCartUI() {
    const summary = calculateCartSummary();
    document.querySelectorAll(".cart-badge").forEach((el) => {
      el.textContent = String(summary.totalItems);
    });

    const itemsEl = document.getElementById("cartItems");
    const subtotalEl = document.getElementById("cartSubtotal");
    const discountRow = document.getElementById("cartDiscountRow");
    const discountEl = document.getElementById("cartDiscount");
    const totalEl = document.getElementById("cartTotal");
    const weightEl = document.getElementById("cartWeight");
    const tierText = document.getElementById("tierProgressText");
    const tierBar = document.getElementById("tierProgressFill");
    const checkoutBtn = document.getElementById("cartCheckoutBtn");

    if (itemsEl) {
      if (summary.lines.length === 0) {
        itemsEl.innerHTML = `<p style="text-align:center;color:var(--text-muted);padding:32px 0;">
          ${currentLang === "ta" ? "உங்கள் கூடை காலியாக உள்ளது." : "Your cart is empty."}
        </p>`;
      } else {
        itemsEl.innerHTML = summary.lines.map((line) => {
          const title = currentLang === "ta" ? line.product.name_ta : line.product.name_en;
          const vLabel = currentLang === "ta" ? line.variant.label_ta : line.variant.label_en;
          return `<div class="cart-item">
            <img src="${escapeHtml(safeImgSrc(line.product.image_url))}" alt="${escapeHtml(title)}" width="60" height="60">
            <div class="cart-item-info">
              <div class="cart-item-title">${escapeHtml(title)}</div>
              <div class="cart-item-meta">${escapeHtml(vLabel)} • ${escapeHtml(formatInr(line.appliedUnit))}</div>
              <div class="qty-row">
                <button type="button" class="qty-btn" data-action="qty-dec" data-vid="${escapeHtml(line.variant.id)}" aria-label="Decrease quantity">−</button>
                <span>${escapeHtml(line.qty)}</span>
                <button type="button" class="qty-btn" data-action="qty-inc" data-vid="${escapeHtml(line.variant.id)}" aria-label="Increase quantity">+</button>
                <span style="margin-left:auto;font-weight:700;color:var(--brown);">${escapeHtml(formatInr(line.lineTotal))}</span>
                <button type="button" class="icon-close" data-action="qty-rm" data-vid="${escapeHtml(line.variant.id)}" aria-label="Remove item" style="font-size:1.1rem;">&times;</button>
              </div>
            </div>
          </div>`;
        }).join("");
      }
    }

    if (weightEl) weightEl.textContent = `${summary.totalWeightKg} kg`;
    if (subtotalEl) subtotalEl.textContent = formatInr(summary.baseSubtotal);
    if (discountRow && discountEl) {
      discountRow.style.display = summary.discount > 0 ? "flex" : "none";
      discountEl.textContent = `−${formatInr(summary.discount)}`;
    }
    if (totalEl) totalEl.textContent = formatInr(summary.subtotal);
    if (checkoutBtn) checkoutBtn.disabled = !summary.meetsMoq || summary.lines.length === 0;

    if (tierText && tierBar) {
      const w = summary.totalWeightKg;
      if (w >= 100) {
        tierBar.style.width = "100%";
        tierText.textContent = currentLang === "ta"
          ? "100 kg+ மொத்த விலை தானாக சேர்க்கப்பட்டது (₹62/kg)!"
          : "100 kg+ bulk rate automatically applied (₹62/kg)!";
      } else if (w >= 50) {
        tierBar.style.width = `${50 + ((w - 50) / 50) * 50}%`;
        tierText.textContent = currentLang === "ta"
          ? `50 kg+ விலை (₹63/kg)! மேலும் ${100 - w} kg சேர்த்தால் ₹62/kg.`
          : `50 kg+ rate applied (₹63/kg). Add ${100 - w} kg for ₹62/kg.`;
      } else if (w >= 30) {
        tierBar.style.width = `${30 + ((w - 30) / 20) * 20}%`;
        tierText.textContent = currentLang === "ta"
          ? `30 kg+ விலை (₹65/kg)! மேலும் ${50 - w} kg சேர்த்தால் ₹63/kg.`
          : `30 kg+ rate applied (₹65/kg). Add ${50 - w} kg for ₹63/kg.`;
      } else if (w >= 10) {
        tierBar.style.width = `${10 + ((w - 10) / 20) * 20}%`;
        tierText.textContent = currentLang === "ta"
          ? `10 kg+ விலை (₹70/kg)! மேலும் ${30 - w} kg சேர்த்தால் ₹65/kg.`
          : `10 kg+ rate applied (₹70/kg). Add ${30 - w} kg for ₹65/kg.`;
      } else {
        tierBar.style.width = `${Math.min(10, (w / 10) * 10)}%`;
        tierText.textContent = currentLang === "ta"
          ? "10 kg+ = ₹70/kg • 30 kg+ = ₹65/kg • 50 kg+ = ₹63/kg • 100 kg+ = ₹62/kg"
          : "Auto discounts: 10 kg+ ₹70/kg • 30 kg+ ₹65/kg • 50 kg+ ₹63/kg • 100 kg+ ₹62/kg";
      }
    }
  }

  /* ---------- Modals & Drawer ---------- */
  function syncOverlay() {
    const anyOpen =
      document.getElementById("cartDrawer")?.classList.contains("open") ||
      document.querySelector(".modal.active");
    document.getElementById("overlay")?.classList.toggle("active", Boolean(anyOpen));
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("active");
    syncOverlay();
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.remove("active");
    syncOverlay();
  }

  function toggleCart(forceOpen) {
    const drawer = document.getElementById("cartDrawer");
    if (!drawer) return;
    if (typeof forceOpen === "boolean") drawer.classList.toggle("open", forceOpen);
    else drawer.classList.toggle("open");
    syncOverlay();
  }

  function closeAll() {
    document.getElementById("cartDrawer")?.classList.remove("open");
    document.querySelectorAll(".modal.active").forEach((m) => m.classList.remove("active"));
    syncOverlay();
  }

  /* ---------- Variant Picker & Cart Operations ---------- */
  function addVariantToCart(variantId, qty = 1, openDrawer = false) {
    const found = findVariant(variantId);
    if (!found) return;
    const existing = cart.find((i) => Number(i.variantId) === Number(variantId));
    if (existing) existing.qty += qty;
    else cart.push({ variantId: Number(variantId), qty });
    saveCart();
    updateCartUI();

    track("add_to_cart", {
      currency: "INR",
      value: found.variant.price_inr * qty,
      item_id: found.product.sku,
      item_name: found.product.name_en,
      item_category: found.product.category,
      quantity: qty
    });

    showToast(
      currentLang === "ta"
        ? `${found.variant.label_ta} கூடையில் சேர்க்கப்பட்டது.`
        : `${found.variant.label_en} added to cart.`
    );
    if (openDrawer) toggleCart(true);
  }

  function openVariantPicker(productId, goCheckout = false) {
    const p = products.find((x) => Number(x.id) === Number(productId));
    if (!p || !p.variants?.length) return;

    track("view_item", {
      currency: "INR",
      value: p.variants[0].price_inr,
      item_id: p.sku,
      item_name: p.name_en,
      item_category: p.category
    });

    if (p.variants.length === 1) {
      if (goCheckout) {
        cart = [{ variantId: p.variants[0].id, qty: 1 }];
        saveCart();
        updateCartUI();
        openCheckout();
      } else {
        addVariantToCart(p.variants[0].id, 1, true);
      }
      return;
    }

    activeVariantProductId = p.id;
    activeVariantId = p.variants[0].id;
    const titleEl = document.getElementById("variantProductTitle");
    const listEl = document.getElementById("variantOptionsList");
    const confirmBtn = document.getElementById("confirmVariantBtn");
    if (titleEl) titleEl.textContent = currentLang === "ta" ? p.name_ta : p.name_en;
    if (listEl) {
      listEl.innerHTML = p.variants.map((v, idx) => {
        const label = currentLang === "ta" ? v.label_ta : v.label_en;
        return `<button type="button" class="variant-option ${idx === 0 ? "selected" : ""}" data-vid="${escapeHtml(v.id)}">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(formatInr(v.price_inr))}</strong>
        </button>`;
      }).join("");
    }
    if (confirmBtn) confirmBtn.dataset.goCheckout = goCheckout ? "1" : "0";
    openModal("variantModal");
  }

  /* ---------- Checkout (Server-Validated + Idempotent + Printable Invoice) ---------- */
  function openCheckout() {
    const summary = calculateCartSummary();
    if (summary.lines.length === 0 || !summary.meetsMoq) {
      showToast(currentLang === "ta" ? "குறைந்தபட்ச ஆர்டர் 5 kg." : "Minimum order quantity is 5 kg.");
      return;
    }
    checkoutIdempotencyKey = newIdempotencyKey();
    toggleCart(false);

    const box = document.getElementById("checkoutSummary");
    if (box) {
      box.innerHTML = `
        <div class="summary-line"><span>${currentLang === "ta" ? "மொத்த எடை" : "Total Weight"}</span><strong>${escapeHtml(summary.totalWeightKg)} kg</strong></div>
        <div class="summary-line"><span>${currentLang === "ta" ? "விலை அடுக்கு" : "Applied Rate"}</span><strong>₹${escapeHtml(summary.tier?.ratePerKg || 75)}/kg</strong></div>
        ${summary.discount > 0 ? `<div class="summary-line discount"><span>${currentLang === "ta" ? "மொத்த தள்ளுபடி" : "Bulk Discount"}</span><span>−${escapeHtml(formatInr(summary.discount))}</span></div>` : ""}
        <div class="summary-line total"><span>${currentLang === "ta" ? "சர்க்கரை தொகை" : "Estimated Subtotal"}</span><span>${escapeHtml(formatInr(summary.subtotal))}</span></div>
        <p style="font-size:0.78rem;color:var(--text-muted);margin-top:6px;">
          ${currentLang === "ta" ? "*டெலிவரி / போக்குவரத்து கட்டணம் எடை மற்றும் தூரத்தைப் பொறுத்து உறுதி செய்யப்படும்." : "*Exact delivery/freight charges are confirmed on WhatsApp with LR/postal receipt."}
        </p>`;
    }

    const errBox = document.getElementById("checkoutError");
    if (errBox) { errBox.style.display = "none"; errBox.textContent = ""; }

    track("begin_checkout", {
      currency: "INR",
      value: summary.subtotal,
      total_weight_kg: summary.totalWeightKg
    });
    openModal("checkoutModal");
  }

  function showCheckoutError(msg) {
    const errBox = document.getElementById("checkoutError");
    if (errBox) {
      errBox.textContent = msg;
      errBox.style.display = "block";
    } else {
      showToast(msg);
    }
  }

  function buildWhatsAppOrderText(order) {
    const lines = [
      "*New Order — JOTHIZ Kavundapadi Country Sugar*",
      `Order ID: ${order.orderRef}`,
      `Customer: ${order.customerName}`,
      `Phone: ${order.customerPhone}`,
      `Address: ${order.deliveryAddress} (PIN: ${order.pincode})`,
      `Delivery: ${order.deliveryLabel}`,
      `Payment: ${order.paymentMethod.toUpperCase()}`,
      "--- Items ---",
      ...order.items.map((i) => `• ${i.name} (${i.variant}) × ${i.qty} = ${formatInr(i.lineTotal)}`),
      `Total Weight: ${order.totalWeightKg} kg`,
      order.discount > 0 ? `Bulk Discount: -${formatInr(order.discount)}` : null,
      `Estimated Sugar Total: ${formatInr(order.subtotal)}`,
      "Please share weighing video and LR/postal receipt details. Thank you!"
    ].filter(Boolean);
    return lines.join("\n");
  }

  function renderOrderConfirmation(order) {
    const container = document.getElementById("invoiceContent");
    if (!container) return;
    const waUrl = `https://wa.me/${WA_DIGITS}?text=${encodeURIComponent(buildWhatsAppOrderText(order))}`;

    container.innerHTML = `
      <div class="alert alert-success" style="margin-top:0;">
        <strong>${currentLang === "ta" ? "ஆர்டர் பதிவு செய்யப்பட்டது!" : "Order Recorded Successfully!"}</strong><br>
        ${currentLang === "ta" ? "ஆர்டர் எண்:" : "Order Reference:"} <strong>${escapeHtml(order.orderRef)}</strong>
      </div>
      <div style="margin:14px 0;font-size:0.88rem;line-height:1.6;">
        <p><strong>${escapeHtml(order.customerName)}</strong> (${escapeHtml(order.customerPhone)})</p>
        <p>${escapeHtml(order.deliveryAddress)} — PIN ${escapeHtml(order.pincode)}</p>
        <p>${escapeHtml(order.deliveryLabel)}</p>
      </div>
      <div class="table-wrap" style="margin-bottom:14px;">
        <table>
          <thead><tr><th>Item</th><th>Qty</th><th>Total</th></tr></thead>
          <tbody>
            ${order.items.map((i) => `<tr>
              <td>${escapeHtml(i.name)}<br><small>${escapeHtml(i.variant)}</small></td>
              <td>${escapeHtml(i.qty)}</td>
              <td>${escapeHtml(formatInr(i.lineTotal))}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="summary-line"><span>Total Weight</span><strong>${escapeHtml(order.totalWeightKg)} kg</strong></div>
      ${order.discount > 0 ? `<div class="summary-line discount"><span>Bulk Discount</span><span>−${escapeHtml(formatInr(order.discount))}</span></div>` : ""}
      <div class="summary-line total"><span>Sugar Total (excl. freight)</span><span>${escapeHtml(formatInr(order.subtotal))}</span></div>
      <p style="font-size:0.78rem;color:var(--text-muted);margin:10px 0;">
        ${order.serverVerified
          ? "Verified by JOTHIZ server pricing engine."
          : "Tap WhatsApp below to confirm your order and receive live weighing & delivery details."}
      </p>
      <div class="no-print" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
        <a class="btn btn-whatsapp" style="flex:1;" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">
          ${currentLang === "ta" ? "WhatsApp-ல் உறுதி செய்க" : "Confirm on WhatsApp"}
        </a>
        <button type="button" class="btn btn-outline" id="printInvoiceBtn">
          ${currentLang === "ta" ? "இன்வாய்ஸ் அச்சிடு" : "Print Invoice"}
        </button>
      </div>`;
    document.getElementById("printInvoiceBtn")?.addEventListener("click", () => window.print());
    closeModal("checkoutModal");
    openModal("invoiceModal");
  }

  async function submitCheckout(e) {
    e.preventDefault();
    if (isSubmittingOrder) return;

    const name = document.getElementById("custName")?.value.trim() || "";
    const phoneRaw = document.getElementById("custPhone")?.value.trim() || "";
    const phone = phoneRaw.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const email = document.getElementById("custEmail")?.value.trim() || "";
    const address = document.getElementById("custAddress")?.value.trim() || "";
    const pincode = (document.getElementById("custPincode")?.value || "").replace(/\D/g, "");
    const businessName = document.getElementById("custBusiness")?.value.trim() || "";
    const zoneSelect = document.getElementById("custDeliveryZone");
    const zoneCode = zoneSelect?.value || "lorry_parcel";
    const zoneLabel = zoneSelect?.options[zoneSelect.selectedIndex]?.text || "Lorry Parcel";
    const paymentMethod = document.getElementById("custPaymentMethod")?.value || "cod";
    const notes = document.getElementById("custNotes")?.value.trim() || "";
    const companyTrap = document.getElementById("custCompanyTrap")?.value || "";

    if (companyTrap) return;
    if (name.length < 2) return showCheckoutError(currentLang === "ta" ? "சரியான பெயரை உள்ளிடவும்." : "Please enter your full name.");
    if (!/^[6-9][0-9]{9}$/.test(phone)) return showCheckoutError(currentLang === "ta" ? "சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்." : "Please enter a valid 10-digit Indian mobile number.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return showCheckoutError(currentLang === "ta" ? "சரியான மின்னஞ்சலை உள்ளிடவும்." : "Please enter a valid email address.");
    if (address.length < 10) return showCheckoutError(currentLang === "ta" ? "முழு முகவரியை உள்ளிடவும்." : "Please enter a complete delivery address.");
    if (!/^[1-9][0-9]{5}$/.test(pincode)) return showCheckoutError(currentLang === "ta" ? "சரியான 6 இலக்க பின்கோடை உள்ளிடவும்." : "Please enter a valid 6-digit Indian PIN code.");

    const summary = calculateCartSummary();
    if (!summary.meetsMoq || summary.lines.length === 0) {
      return showCheckoutError(currentLang === "ta" ? "குறைந்தபட்ச ஆர்டர் 5 kg." : "Minimum order quantity is 5 kg.");
    }

    const submitBtn = document.getElementById("checkoutSubmitBtn");
    isSubmittingOrder = true;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = currentLang === "ta" ? "பதிவு செய்யப்படுகிறது..." : "Submitting..."; }

    try {
      let confirmedOrder = null;

      if (cfg.apiBaseUrl) {
        const resp = await fetch(`${cfg.apiBaseUrl.replace(/\/$/, "")}/api/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": checkoutIdempotencyKey || newIdempotencyKey()
          },
          body: JSON.stringify({
            idempotencyKey: checkoutIdempotencyKey,
            customerName: name,
            customerPhone: phone,
            customerEmail: email,
            businessName,
            deliveryAddress: address,
            pincode,
            deliveryZoneCode: zoneCode,
            paymentMethod,
            notes,
            items: cart.map((i) => ({ variantId: i.variantId, quantity: i.qty })),
            utm: window.JOTHIZ_ANALYTICS?.getStoredUtm() || null
          })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
          throw new Error(data?.error?.message || "Order could not be placed. Please try again.");
        }
        const srv = data.order;
        confirmedOrder = {
          orderRef: srv.order_ref,
          customerName: name,
          customerPhone: phone,
          deliveryAddress: address,
          pincode,
          deliveryLabel: zoneLabel,
          paymentMethod,
          totalWeightKg: srv.total_weight_kg,
          discount: srv.discount_inr,
          subtotal: srv.subtotal_inr,
          total: srv.total_inr,
          serverVerified: true,
          status: srv.status || "pending",
          createdAt: srv.created_at || new Date().toISOString(),
          items: (srv.items || summary.lines.map((l) => ({
            product_name_en: l.product.name_en,
            variant_label_en: l.variant.label_en,
            quantity: l.qty,
            line_total_inr: l.lineTotal
          }))).map((i) => ({
            name: i.product_name_en,
            variant: i.variant_label_en,
            qty: i.quantity,
            lineTotal: i.line_total_inr
          }))
        };
      } else {
        // Pre-backend graceful fallback: generate local ref & hand off to WhatsApp
        const d = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
        confirmedOrder = {
          orderRef: `JTZ-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${rand}`,
          customerName: name,
          customerPhone: phone,
          deliveryAddress: address,
          pincode,
          deliveryLabel: zoneLabel,
          paymentMethod,
          totalWeightKg: summary.totalWeightKg,
          discount: summary.discount,
          subtotal: summary.subtotal,
          total: summary.subtotal,
          serverVerified: false,
          status: "pending",
          createdAt: new Date().toISOString(),
          items: summary.lines.map((l) => ({
            name: l.product.name_en,
            variant: l.variant.label_en,
            qty: l.qty,
            lineTotal: l.lineTotal
          }))
        };
      }

      saveLocalOrder(confirmedOrder);
      track(
        "purchase",
        {
          transaction_id: confirmedOrder.orderRef,
          currency: "INR",
          value: confirmedOrder.total,
          total_weight_kg: confirmedOrder.totalWeightKg
        },
        { eventId: confirmedOrder.orderRef, deduplicate: true }
      );

      cart = [];
      saveCart();
      updateCartUI();
      checkoutIdempotencyKey = null;
      document.getElementById("checkoutForm")?.reset();
      renderOrderConfirmation(confirmedOrder);
    } catch (err) {
      showCheckoutError(err.message || "Unable to submit order. Please try WhatsApp.");
    } finally {
      isSubmittingOrder = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = currentLang === "ta" ? "ஆர்டரை உறுதி செய்க" : "Confirm Order";
      }
    }
  }

  /* ---------- Order Tracking (Secure: Order ID + Mobile Number) ---------- */
  async function handleTrackLookup(e) {
    if (e) e.preventDefault();
    const refInput = document.getElementById("trackRefInput");
    const phoneInput = document.getElementById("trackPhoneInput");
    const out = document.getElementById("trackResult");
    if (!out) return;

    const ref = (refInput?.value || "").trim().toUpperCase();
    const phone = (phoneInput?.value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!ref || !/^[6-9][0-9]{9}$/.test(phone)) {
      out.innerHTML = `<div class="alert alert-error">${currentLang === "ta" ? "ஆர்டர் எண் மற்றும் 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்." : "Enter both Order ID and the 10-digit mobile number used for the order."}</div>`;
      return;
    }

    out.innerHTML = `<p style="font-size:0.88rem;color:var(--text-muted);">${currentLang === "ta" ? "தேடுகிறது..." : "Looking up order..."}</p>`;

    if (cfg.apiBaseUrl) {
      try {
        const url = `${cfg.apiBaseUrl.replace(/\/$/, "")}/api/orders/track?ref=${encodeURIComponent(ref)}&phone=${encodeURIComponent(phone)}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
          out.innerHTML = `<div class="alert alert-error">${escapeHtml(data?.error?.message || "Order not found.")}</div>`;
          return;
        }
        const o = data.order;
        out.innerHTML = `<div class="info-card" style="margin-top:12px;">
          <p><strong>${escapeHtml(o.order_ref)}</strong> — <span style="text-transform:uppercase;color:var(--green);font-weight:700;">${escapeHtml(o.status)}</span></p>
          <p>${escapeHtml(o.delivery_method_label)} • ${escapeHtml(o.total_weight_kg)} kg • ${escapeHtml(formatInr(o.total_inr))}</p>
          ${o.lr_or_post_ref ? `<p><strong>LR / Post Ref:</strong> ${escapeHtml(o.lr_or_post_ref)}</p>` : ""}
          ${o.tracking_note ? `<p>${escapeHtml(o.tracking_note)}</p>` : ""}
          <ul>${(o.history || []).map((h) => `<li><strong>${escapeHtml(h.to_status)}</strong>: ${escapeHtml(h.note || "")} <small>(${escapeHtml((h.created_at || "").slice(0, 10))})</small></li>`).join("")}</ul>
        </div>`;
        return;
      } catch {
        out.innerHTML = `<div class="alert alert-error">Unable to reach tracking server. Please contact us on WhatsApp.</div>`;
        return;
      }
    }

    // Local fallback (requires both ref and matching phone)
    const found = loadLocalOrders().find(
      (o) => (o.orderRef || "").toUpperCase() === ref && o.customerPhone === phone
    );
    if (!found) {
      out.innerHTML = `<div class="alert alert-info">
        ${currentLang === "ta"
          ? `இந்த சாதனத்தில் ஆர்டர் கிடைக்கவில்லை. WhatsApp (${escapeHtml(CONTACT.whatsappDisplay)}) மூலம் நிலை அறியலாம்.`
          : `No matching order saved on this device. Message us on WhatsApp (${escapeHtml(CONTACT.whatsappDisplay)}) for live dispatch status.`}
      </div>`;
      return;
    }
    out.innerHTML = `<div class="info-card" style="margin-top:12px;">
      <p><strong>${escapeHtml(found.orderRef)}</strong> — ${escapeHtml(found.status || "pending")}</p>
      <p>${escapeHtml(found.totalWeightKg)} kg • ${escapeHtml(formatInr(found.total))}</p>
      <p>${escapeHtml(found.deliveryLabel)}</p>
    </div>`;
  }

  /* ---------- Event Delegation ---------- */
  function bindEvents() {
    document.getElementById("menuToggle")?.addEventListener("click", () => {
      const nav = document.getElementById("primaryNav");
      const btn = document.getElementById("menuToggle");
      if (!nav) return;
      const open = nav.classList.toggle("open");
      btn?.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.dataset.lang));
    });

    document.querySelectorAll("[data-open-cart]").forEach((btn) => {
      btn.addEventListener("click", () => toggleCart(true));
    });
    document.getElementById("closeCartBtn")?.addEventListener("click", () => toggleCart(false));
    document.getElementById("cartCheckoutBtn")?.addEventListener("click", openCheckout);
    document.getElementById("overlay")?.addEventListener("click", closeAll);

    document.querySelectorAll("[data-open-track]").forEach((btn) => {
      btn.addEventListener("click", () => openModal("trackModal"));
    });
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter || "all";
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderProducts();
      });
    });

    document.getElementById("productSearchInput")?.addEventListener("input", (e) => {
      currentSearch = (e.target.value || "").trim();
      renderProducts();
    });

    document.querySelectorAll("[data-slab-product]").forEach((el) => {
      el.addEventListener("click", () => openVariantPicker(Number(el.dataset.slabProduct), true));
    });

    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const action = target.dataset.action;
      if (action === "add-cart") openVariantPicker(Number(target.dataset.id), false);
      else if (action === "quick-order") openVariantPicker(Number(target.dataset.id), true);
      else if (action === "qty-inc" || action === "qty-dec" || action === "qty-rm") {
        const vid = Number(target.dataset.vid);
        const item = cart.find((i) => Number(i.variantId) === vid);
        if (!item) return;
        if (action === "qty-inc") item.qty++;
        else if (action === "qty-dec") item.qty--;
        else item.qty = 0;
        cart = cart.filter((i) => i.qty > 0);
        saveCart();
        updateCartUI();
      } else if (action === "lightbox") {
        const photo = GALLERY_PHOTOS[Number(target.dataset.idx)];
        if (!photo) return;
        const img = document.getElementById("lightboxImg");
        const cap = document.getElementById("lightboxCap");
        if (img) { img.src = safeImgSrc(photo.src); img.alt = currentLang === "ta" ? photo.ta : photo.en; }
        if (cap) cap.textContent = currentLang === "ta" ? photo.ta : photo.en;
        openModal("lightboxModal");
      }
    });

    document.getElementById("variantOptionsList")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".variant-option");
      if (!btn) return;
      activeVariantId = Number(btn.dataset.vid);
      document.querySelectorAll(".variant-option").forEach((x) => x.classList.toggle("selected", x === btn));
    });

    document.getElementById("confirmVariantBtn")?.addEventListener("click", (e) => {
      if (!activeVariantId) return;
      const goCheckout = e.currentTarget.dataset.goCheckout === "1";
      closeModal("variantModal");
      if (goCheckout) {
        cart = [{ variantId: activeVariantId, qty: 1 }];
        saveCart();
        updateCartUI();
        openCheckout();
      } else {
        addVariantToCart(activeVariantId, 1, true);
      }
    });

    document.getElementById("checkoutForm")?.addEventListener("submit", submitCheckout);
    document.getElementById("trackForm")?.addEventListener("submit", handleTrackLookup);

    document.getElementById("pinCheckBtn")?.addEventListener("click", () => {
      const pin = (document.getElementById("custPincode")?.value || "").replace(/\D/g, "");
      const out = document.getElementById("pinEstimateMsg");
      if (!out) return;
      if (!/^[1-9][0-9]{5}$/.test(pin)) {
        out.textContent = currentLang === "ta" ? "சரியான 6 இலக்க பின்கோடை உள்ளிடவும்." : "Enter a valid 6-digit Indian PIN code.";
        return;
      }
      if (pin.startsWith("638")) {
        out.textContent = currentLang === "ta"
          ? "ஈரோடு மண்டலம்: 10 கி.மீ-க்குள் நேரடி டெலிவரி (கட்டணம் தனி) அல்லது நேரடி கொள்முதல் / பார்சல்."
          : "Erode region: Direct local delivery within 10 km (paid fee) if eligible, farm pick-up, or parcel dispatch.";
      } else if (pin.startsWith("6")) {
        out.textContent = currentLang === "ta"
          ? "தமிழ்நாடு / தென்னிந்தியா: 5–20 kg இந்தியா போஸ்ட், 30 kg+ லாரி பார்சல்."
          : "Tamil Nadu / South India: India Post (5–20 kg) or Lorry Parcel (30 kg+). Delivery time confirmed on WhatsApp.";
      } else {
        out.textContent = currentLang === "ta"
          ? "வெளி மாநிலங்கள்: இந்தியா போஸ்ட் அல்லது லாரி பார்சல் மூலம் அனுப்பப்படும்."
          : "Other states: India Post or parcel transport available; confirm ETA on WhatsApp.";
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
    });
  }

  /* ---------- Init ---------- */
  loadCart();
  bindEvents();
  setLang(currentLang);
  hydrateFromApi();
  hydrateTestimonials();

  window.JOTHIZ_APP = { setLang, openVariantPicker, openCheckout, toggleCart, openModal, closeModal };
})();
