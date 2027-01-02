"use client";

import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { enquirySchema, type EnquiryFormValues } from "@/lib/schemas";
import { SITE_CONFIG } from "@/lib/config";
import { getStoredUtm, trackEvent } from "@/lib/analytics";
import { useStorefront } from "@/context/StorefrontContext";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/card";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (key: string, opts: { action: string }) => Promise<string>;
    };
  }
}

interface EnquiryFormProps {
  defaultType?: "general" | "wholesale" | "sample" | "callback";
  showBusinessFields?: boolean;
}

export function EnquiryForm({
  defaultType = "general",
  showBusinessFields = false
}: EnquiryFormProps) {
  const { t } = useStorefront();
  const recaptchaLoadedRef = useRef(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err" | "info"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      inquiryType: defaultType,
      name: "",
      phone: "",
      email: "",
      businessType: "",
      locationCity: "",
      requiredQtyKg: "",
      message: "",
      company: ""
    }
  });

  function loadRecaptchaLazy() {
    if (recaptchaLoadedRef.current || !SITE_CONFIG.recaptchaSiteKey) return;
    recaptchaLoadedRef.current = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_CONFIG.recaptchaSiteKey)}`;
    document.head.appendChild(s);
  }

  function getRecaptchaToken(action: string): Promise<string> {
    return new Promise((resolve) => {
      if (!SITE_CONFIG.recaptchaSiteKey || !window.grecaptcha?.ready) return resolve("");
      window.grecaptcha.ready(() => {
        window.grecaptcha
          ?.execute(SITE_CONFIG.recaptchaSiteKey, { action })
          .then((tok) => resolve(tok || ""))
          .catch(() => resolve(""));
      });
    });
  }

  async function onSubmit(values: EnquiryFormValues) {
    if (values.company?.trim()) return;
    setStatus(null);

    try {
      const last = Number(localStorage.getItem("lastEnquirySubmitTs") || "0");
      if (Date.now() - last < 30_000) {
        setStatus({
          kind: "info",
          text: t(
            "மீண்டும் அனுப்புவதற்கு 30 வினாடிகள் காத்திருக்கவும்.",
            "Please wait 30 seconds before sending another enquiry."
          )
        });
        return;
      }
    } catch {
      // ignore storage errors
    }

    try {
      const recaptchaToken = await getRecaptchaToken("enquiry_submit");
      if (SITE_CONFIG.apiBaseUrl) {
        const resp = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/enquiries`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inquiryType: values.inquiryType,
            name: values.name,
            phone: values.phone,
            email: values.email || "",
            businessType: values.businessType || "",
            locationCity: values.locationCity || "",
            requiredQtyKg: values.requiredQtyKg ? Number(values.requiredQtyKg) : null,
            message: values.message,
            recaptchaToken,
            utm: getStoredUtm()
          })
        });
        const data = (await resp.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: { message?: string };
        };
        if (!resp.ok || !data.ok) {
          throw new Error(data?.error?.message || "Could not submit enquiry.");
        }
      } else {
        const fd = new FormData();
        fd.append("inquiry_type", values.inquiryType);
        fd.append("name", values.name);
        fd.append("phone", values.phone);
        if (values.email) fd.append("email", values.email);
        if (values.businessType) fd.append("business_type", values.businessType);
        if (values.locationCity) fd.append("location_city", values.locationCity);
        if (values.requiredQtyKg) fd.append("required_qty_kg", values.requiredQtyKg);
        fd.append("message", values.message);
        if (recaptchaToken) fd.append("g-recaptcha-response", recaptchaToken);

        const resp = await fetch(SITE_CONFIG.formspreeFallbackUrl, {
          method: "POST",
          body: fd,
          headers: { Accept: "application/json" },
          credentials: "omit"
        });
        if (!resp.ok) throw new Error("Could not send enquiry right now.");
      }

      try {
        localStorage.setItem("lastEnquirySubmitTs", String(Date.now()));
      } catch {
        // ignore
      }
      trackEvent(
        values.inquiryType === "wholesale" ? "wholesale_enquiry" : "generate_lead",
        {
          inquiry_type: values.inquiryType,
          page_path: typeof window !== "undefined" ? window.location.pathname : "/"
        }
      );
      reset({
        inquiryType: defaultType,
        name: "",
        phone: "",
        email: "",
        businessType: "",
        locationCity: "",
        requiredQtyKg: "",
        message: "",
        company: ""
      });
      setStatus({
        kind: "ok",
        text: t(
          "நன்றி! உங்கள் விசாரணை பெறப்பட்டது. விரைவில் தொடர்பு கொள்வோம்.",
          "Thank you! Your enquiry has been received. We will contact you shortly."
        )
      });
    } catch (err) {
      setStatus({
        kind: "err",
        text:
          err instanceof Error
            ? err.message
            : "Network error. Please contact us directly on WhatsApp."
      });
    }
  }

  return (
    <form
      onSubmit={(event) => { void handleSubmit(onSubmit)(event); }}
      onFocus={loadRecaptchaLazy}
      className="space-y-4"
      noValidate
    >
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register("company")}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor={`enq-name-${defaultType}`}>{t("உங்கள் பெயர் *", "Your Name *")}</Label>
          <Input
            id={`enq-name-${defaultType}`}
            placeholder={t("எ.கா. முருகன்", "Full name")}
            {...register("name")}
          />
          {errors.name ? <p className="text-xs text-[#b42318] mt-1">{errors.name.message}</p> : null}
        </div>
        <div>
          <Label htmlFor={`enq-phone-${defaultType}`}>
            {t("மொபைல் எண் (10 இலக்கம்) *", "Mobile Number (10 digits) *")}
          </Label>
          <Input
            id={`enq-phone-${defaultType}`}
            type="tel"
            inputMode="numeric"
            placeholder="9876543210"
            {...register("phone")}
          />
          {errors.phone ? <p className="text-xs text-[#b42318] mt-1">{errors.phone.message}</p> : null}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor={`enq-email-${defaultType}`}>{t("மின்னஞ்சல் (விருப்பம்)", "Email (Optional)")}</Label>
          <Input
            id={`enq-email-${defaultType}`}
            type="email"
            placeholder="you@example.com"
            {...register("email")}
          />
          {errors.email ? <p className="text-xs text-[#b42318] mt-1">{errors.email.message}</p> : null}
        </div>
        <div>
          <Label htmlFor={`enq-type-${defaultType}`}>{t("விசாரணை வகை", "Enquiry Type")}</Label>
          <Select id={`enq-type-${defaultType}`} {...register("inquiryType")}>
            <option value="general">{t("பொது விசாரணை", "General Enquiry")}</option>
            <option value="wholesale">{t("மொத்த கொள்முதல் (10 kg – டன்+)", "Wholesale / Bulk Supply (10 kg – Ton+)")}</option>
            <option value="sample">{t("சோதனை பேக் (5 kg)", "Trial Pack (5 kg)")}</option>
            <option value="callback">{t("தொலைபேசி அழைப்பு தேவை", "Request a Callback")}</option>
          </Select>
        </div>
      </div>

      {showBusinessFields ? (
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor={`enq-btype-${defaultType}`}>{t("நிறுவன வகை", "Business Type")}</Label>
            <Select id={`enq-btype-${defaultType}`} {...register("businessType")}>
              <option value="">{t("தேர்ந்தெடுக்கவும்", "Select")}</option>
              <option value="Tea Shop / Cafe">{t("டீக்கடை / கஃபே", "Tea Shop / Cafe")}</option>
              <option value="Bakery / Sweet Shop">{t("பேக்கரி / இனிப்பகம்", "Bakery / Sweet Shop")}</option>
              <option value="Grocery Store">{t("மளிகை கடை", "Grocery Store")}</option>
              <option value="Hotel / Catering">{t("உணவகம் / கேட்டரிங்", "Hotel / Catering")}</option>
              <option value="Distributor">{t("விநியோகஸ்தர்", "Distributor")}</option>
            </Select>
          </div>
          <div>
            <Label htmlFor={`enq-city-${defaultType}`}>{t("நகரம் / மாவட்டம்", "City / District")}</Label>
            <Input
              id={`enq-city-${defaultType}`}
              placeholder={t("எ.கா. ஈரோடு / கோவை", "e.g. Erode / Coimbatore")}
              {...register("locationCity")}
            />
          </div>
          <div>
            <Label htmlFor={`enq-qty-${defaultType}`}>{t("தேவையான எடை (kg)", "Required Qty (kg)")}</Label>
            <Input
              id={`enq-qty-${defaultType}`}
              type="number"
              min="5"
              placeholder="e.g. 50"
              {...register("requiredQtyKg")}
            />
          </div>
        </div>
      ) : null}

      <div>
        <Label htmlFor={`enq-msg-${defaultType}`}>{t("செய்தி / தேவை *", "Message / Requirement *")}</Label>
        <Textarea
          id={`enq-msg-${defaultType}`}
          placeholder={t(
            "தேவையான பேக் அளவு, ஊர், மற்றும் விவரங்களை குறிப்பிடவும்...",
            "Share pack sizes, delivery town, and any timing details..."
          )}
          {...register("message")}
        />
        {errors.message ? <p className="text-xs text-[#b42318] mt-1">{errors.message.message}</p> : null}
      </div>

      <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? t("அனுப்புகிறது...", "Sending...") : t("விசாரணையை அனுப்புக", "Submit Enquiry")}
      </Button>

      <p className="text-[11px] text-brand-muted">
        This form is protected by reCAPTCHA and the Google{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Terms of Service
        </a>{" "}
        apply.
      </p>

      {status ? (
        <div
          role="alert"
          className={
            status.kind === "ok"
              ? "rounded-lg border border-green-200 bg-[#ecfdf3] px-4 py-3 text-sm text-[#1d633a]"
              : status.kind === "info"
                ? "rounded-lg border border-amber-200 bg-[#fffaeb] px-4 py-3 text-sm text-[#b54708]"
                : "rounded-lg border border-red-200 bg-[#fef3f2] px-4 py-3 text-sm text-[#b42318]"
          }
        >
          {status.text}
        </div>
      ) : null}
    </form>
  );
}
