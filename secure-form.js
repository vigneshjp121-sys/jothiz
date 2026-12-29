/**
 * JOTHIZ — Hardened Enquiry & Newsletter Form Handler
 * - Submits to Cloudflare Worker API when configured, with Formspree fallback.
 * - Client-side validation for UX only; server performs authoritative validation.
 * - Lazy-loads reCAPTCHA v3 only when the user focuses a form (zero render blocking).
 */
(() => {
  "use strict";

  const cfg = window.JOTHIZ_CONFIG || {};
  const COOLDOWN_MS = 30000;
  let recaptchaLoaded = false;

  function loadRecaptchaLazy() {
    if (recaptchaLoaded || !cfg.recaptchaSiteKey) return;
    recaptchaLoaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(cfg.recaptchaSiteKey)}`;
    document.head.appendChild(s);
  }

  function getRecaptchaToken(action) {
    return new Promise((resolve) => {
      if (!cfg.recaptchaSiteKey || typeof window.grecaptcha === "undefined" || !window.grecaptcha.ready) {
        return resolve("");
      }
      window.grecaptcha.ready(() => {
        window.grecaptcha
          .execute(cfg.recaptchaSiteKey, { action })
          .then((t) => resolve(t || ""))
          .catch(() => resolve(""));
      });
    });
  }

  function showFormAlert(el, kind, message) {
    if (!el) return;
    el.className = `alert alert-${kind}`;
    el.textContent = message;
    el.style.display = "block";
  }

  function setError(id, show) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("show", Boolean(show));
  }

  // Enquiry & Wholesale Forms
  const enquiryForm = document.getElementById("enquiryForm");
  if (enquiryForm) {
    enquiryForm.addEventListener("focusin", loadRecaptchaLazy, { once: true });

    let busy = false;
    enquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (busy) return;

      const trap = enquiryForm.querySelector('[name="company"]');
      if (trap && trap.value.trim() !== "") return;

      const statusEl = document.getElementById("formStatus");
      const submitBtn = document.getElementById("submitBtn");
      const last = Number(localStorage.getItem("lastEnquirySubmitTs") || "0");
      if (Date.now() - last < COOLDOWN_MS) {
        showFormAlert(statusEl, "info", "Please wait 30 seconds before sending another enquiry.");
        return;
      }

      const name = (document.getElementById("name")?.value || "").trim();
      const phone = (document.getElementById("phone")?.value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      const email = (document.getElementById("email")?.value || "").trim();
      const message = (document.getElementById("message")?.value || "").trim();
      const inquiryType = enquiryForm.querySelector('[name="inquiry_type"]')?.value || "general";
      const businessType = enquiryForm.querySelector('[name="business_type"]')?.value || "";
      const locationCity = (document.getElementById("locationCity")?.value || "").trim();
      const requiredQty = document.getElementById("requiredQtyKg")?.value || "";

      const badName = name.length < 2;
      const badPhone = !/^[6-9][0-9]{9}$/.test(phone);
      const badEmail = email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      const badMsg = message.length < 10;

      setError("nameError", badName);
      setError("phoneError", badPhone);
      setError("emailError", badEmail);
      setError("messageError", badMsg);
      if (badName || badPhone || badEmail || badMsg) return;

      busy = true;
      if (submitBtn) submitBtn.disabled = true;

      try {
        const recaptchaToken = await getRecaptchaToken("enquiry_submit");
        let ok = false;

        if (cfg.apiBaseUrl) {
          const resp = await fetch(`${cfg.apiBaseUrl.replace(/\/$/, "")}/api/enquiries`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inquiryType: inquiryType.toLowerCase().includes("wholesale") ? "wholesale" : "general",
              name,
              phone,
              email,
              businessType,
              locationCity,
              requiredQtyKg: requiredQty ? Number(requiredQty) : null,
              message,
              recaptchaToken,
              utm: window.JOTHIZ_ANALYTICS?.getStoredUtm() || null
            })
          });
          ok = resp.ok;
          if (!ok) {
            const errData = await resp.json().catch(() => ({}));
            throw new Error(errData?.error?.message || "Could not submit enquiry.");
          }
        } else {
          const fd = new FormData(enquiryForm);
          fd.set("name", name.replace(/[<>]/g, ""));
          fd.set("phone", phone);
          fd.set("email", email);
          fd.set("message", message.replace(/[<>]/g, ""));
          if (recaptchaToken) fd.set("g-recaptcha-response", recaptchaToken);
          const resp = await fetch(enquiryForm.action || cfg.formspreeFallbackUrl, {
            method: "POST",
            body: fd,
            headers: { Accept: "application/json" },
            credentials: "omit"
          });
          ok = resp.ok;
        }

        if (ok) {
          localStorage.setItem("lastEnquirySubmitTs", String(Date.now()));
          window.JOTHIZ_ANALYTICS?.track(
            inquiryType.toLowerCase().includes("wholesale") ? "wholesale_enquiry" : "generate_lead",
            { inquiry_type: inquiryType, page_path: window.location.pathname }
          );
          enquiryForm.reset();
          showFormAlert(statusEl, "success", "Thank you! Your enquiry has been received. We will contact you shortly.");
        } else {
          throw new Error("Could not send enquiry right now.");
        }
      } catch (err) {
        showFormAlert(statusEl, "error", err.message || "Network error. Please contact us directly on WhatsApp.");
      } finally {
        busy = false;
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // Newsletter Form (Consent-based)
  const nlForm = document.getElementById("newsletterForm");
  if (nlForm) {
    let busy = false;
    nlForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (busy) return;
      const trap = nlForm.querySelector('[name="company"]');
      if (trap && trap.value.trim() !== "") return;

      const email = (document.getElementById("newsletterEmail")?.value || "").trim();
      const consent = document.getElementById("newsletterConsent")?.checked ?? true;
      const status = document.getElementById("newsletterStatus");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        showFormAlert(status, "error", "Please enter a valid email address.");
        return;
      }
      if (!consent) {
        showFormAlert(status, "error", "Please confirm consent to receive harvest and rate updates.");
        return;
      }

      busy = true;
      try {
        let ok = false;
        if (cfg.apiBaseUrl) {
          const resp = await fetch(`${cfg.apiBaseUrl.replace(/\/$/, "")}/api/newsletter`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, consent: true, sourcePage: window.location.pathname })
          });
          ok = resp.ok;
        } else {
          const resp = await fetch(cfg.formspreeFallbackUrl, {
            method: "POST",
            body: new FormData(nlForm),
            headers: { Accept: "application/json" },
            credentials: "omit"
          });
          ok = resp.ok;
        }
        if (ok) {
          nlForm.reset();
          showFormAlert(status, "success", "Subscribed! You will receive seasonal updates.");
        } else {
          showFormAlert(status, "error", "Subscription could not be completed right now.");
        }
      } catch {
        showFormAlert(status, "error", "Network error. Please try again later.");
      } finally {
        busy = false;
      }
    });
  }
})();
