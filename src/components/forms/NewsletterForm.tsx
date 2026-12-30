"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newsletterSchema, type NewsletterFormValues } from "@/lib/schemas";
import { SITE_CONFIG } from "@/lib/config";
import { useStorefront } from "@/context/StorefrontContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/card";

export function NewsletterForm() {
  const { t } = useStorefront();
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", consent: true, company: "" }
  });

  async function onSubmit(values: NewsletterFormValues) {
    if (values.company?.trim()) return;
    setStatus(null);
    try {
      let ok = false;
      if (SITE_CONFIG.apiBaseUrl) {
        const resp = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/newsletter`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: values.email,
            consent: true,
            sourcePage: typeof window !== "undefined" ? window.location.pathname : "/"
          })
        });
        ok = resp.ok;
      } else {
        const fd = new FormData();
        fd.append("email", values.email);
        fd.append("source", "newsletter");
        const resp = await fetch(SITE_CONFIG.formspreeFallbackUrl, {
          method: "POST",
          body: fd,
          headers: { Accept: "application/json" },
          credentials: "omit"
        });
        ok = resp.ok;
      }
      if (!ok) throw new Error("Unable to subscribe right now.");
      reset({ email: "", consent: true, company: "" });
      setStatus({
        kind: "ok",
        text: t("பதிவு செய்யப்பட்டது! நன்றி.", "Subscribed! You will receive seasonal updates.")
      });
    } catch (err) {
      setStatus({
        kind: "err",
        text: err instanceof Error ? err.message : "Network error. Please try again later."
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2.5" noValidate>
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register("company")}
      />
      <Input
        type="email"
        placeholder={t("உங்கள் மின்னஞ்சல்", "you@example.com")}
        aria-label="Email address for updates"
        className="bg-white/10 border-white/25 text-white placeholder:text-white/55"
        {...register("email")}
      />
      {errors.email ? <p className="text-xs text-red-300">{errors.email.message}</p> : null}
      <label className="flex items-start gap-2 text-[11px] text-brand-cream/75 cursor-pointer">
        <input type="checkbox" className="mt-0.5 accent-brand-gold" {...register("consent")} />
        <span>
          {t(
            "விலை & அறுவடை அறிவிப்புகளைப் பெற சம்மதிக்கிறேன்.",
            "I consent to receive seasonal harvest & rate updates."
          )}
        </span>
      </label>
      {errors.consent ? <p className="text-xs text-red-300">{errors.consent.message}</p> : null}
      <Button type="submit" variant="secondary" size="sm" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? t("அனுப்புகிறது...", "Subscribing...") : t("இணையவும்", "Subscribe")}
      </Button>
      {status ? (
        <p className={status.kind === "ok" ? "text-xs text-green-300" : "text-xs text-red-300"}>
          {status.text}
        </p>
      ) : null}
    </form>
  );
}
