"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trackOrderSchema, type TrackOrderFormValues } from "@/lib/schemas";
import { useStorefront } from "@/context/StorefrontContext";
import { SITE_CONFIG } from "@/lib/config";
import { formatDate, formatInr } from "@/lib/utils";
import type { OrderConfirmation, TrackedOrder } from "@/types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OrderStatusStepper } from "@/components/storefront/OrderStatusStepper";

export function TrackOrderForm() {
  const { t } = useStorefront();
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [localResult, setLocalResult] = useState<OrderConfirmation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<TrackOrderFormValues>({
    resolver: zodResolver(trackOrderSchema),
    defaultValues: { orderRef: "", phone: "" }
  });

  async function onSubmit(values: TrackOrderFormValues) {
    setError(null);
    setResult(null);
    setLocalResult(null);

    if (SITE_CONFIG.apiBaseUrl) {
      try {
        const url = `${SITE_CONFIG.apiBaseUrl}/api/orders/track?ref=${encodeURIComponent(values.orderRef)}&phone=${encodeURIComponent(values.phone)}`;
        const resp = await fetch(url);
        const data = (await resp.json().catch(() => ({}))) as {
          ok?: boolean;
          order?: TrackedOrder;
          error?: { message?: string };
        };
        if (!resp.ok || !data.ok || !data.order) {
          setError(data?.error?.message || "No matching order found.");
          return;
        }
        setResult(data.order);
        return;
      } catch {
        setError("Unable to reach tracking server. Please contact us on WhatsApp.");
        return;
      }
    }

    try {
      const saved = JSON.parse(localStorage.getItem("jothiz_orders_v2") || "[]") as OrderConfirmation[];
      const match = saved.find(
        (o) =>
          o.orderRef?.toUpperCase() === values.orderRef && o.customerPhone === values.phone
      );
      if (match) {
        setLocalResult(match);
      } else {
        setError(
          t(
            `இந்த சாதனத்தில் ஆர்டர் கிடைக்கவில்லை. WhatsApp (${SITE_CONFIG.contact.whatsappDisplay}) மூலம் நிலை அறியலாம்.`,
            `No matching order saved on this device. Message us on WhatsApp (${SITE_CONFIG.contact.whatsappDisplay}) for live status.`
          )
        );
      }
    } catch {
      setError("No matching order found.");
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <div>
          <Label htmlFor="tr-ref">{t("ஆர்டர் எண் (Order ID)", "Order Reference ID")}</Label>
          <Input id="tr-ref" placeholder="JTZ-20261230-A7K2B" {...register("orderRef")} />
          {errors.orderRef ? <p className="text-xs text-[#b42318] mt-1">{errors.orderRef.message}</p> : null}
        </div>
        <div>
          <Label htmlFor="tr-phone">{t("ஆர்டர் செய்த மொபைல் எண்", "Mobile Number Used for Order")}</Label>
          <Input id="tr-phone" type="tel" inputMode="numeric" placeholder="9876543210" {...register("phone")} />
          {errors.phone ? <p className="text-xs text-[#b42318] mt-1">{errors.phone.message}</p> : null}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t("தேடுகிறது...", "Checking...") : t("ஆர்டர் நிலை அறிக", "Track Order")}
        </Button>
      </form>

      {error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-[#fef3f2] p-3 text-sm text-[#b42318]">
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="rounded-xl border border-brand-border bg-brand-cream p-4 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-brand-green">{result.order_ref}</strong>
            <Badge variant={result.status === "cancelled" ? "danger" : "gold"} className="uppercase">{result.status}</Badge>
          </div>
          <OrderStatusStepper status={result.status} />
          <p className="text-brand-muted">
            {result.delivery_method_label} • {result.total_weight_kg} kg •{" "}
            <strong className="text-brand-text">{formatInr(result.total_inr)}</strong>
          </p>
          {result.lr_or_post_ref ? (
            <p>
              <strong>LR / Post Ref:</strong> {result.lr_or_post_ref}
            </p>
          ) : null}
          {result.tracking_note ? <p className="text-brand-muted">{result.tracking_note}</p> : null}
          {result.history?.length ? (
            <ul className="border-t border-brand-border pt-2 space-y-1 text-xs">
              {result.history.map((h, i) => (
                <li key={i}>
                  <strong className="uppercase">{h.to_status}</strong> — {h.note || ""}{" "}
                  <span className="text-brand-muted">({formatDate(h.created_at)})</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {localResult ? (
        <div className="rounded-xl border border-brand-border bg-brand-cream p-4 space-y-1.5 text-sm">
          <div className="flex items-center justify-between">
            <strong className="text-brand-green">{localResult.orderRef}</strong>
            <Badge variant="gold" className="uppercase">{localResult.status}</Badge>
          </div>
          <p>
            {localResult.totalWeightKg} kg • {formatInr(localResult.total)}
          </p>
          <p className="text-xs text-brand-muted">{localResult.deliveryLabel}</p>
        </div>
      ) : null}
    </div>
  );
}

export function TrackOrderModal() {
  const { t, trackOpen, closeTrack } = useStorefront();
  return (
    <Modal
      open={trackOpen}
      onClose={closeTrack}
      title={t("ஆர்டர் நிலையை அறிய", "Track Your Order")}
      description={t(
        "பாதுகாப்பிற்காக ஆர்டர் எண் மற்றும் மொபைல் எண் இரண்டும் தேவை.",
        "Both Order ID and mobile number are required for privacy."
      )}
    >
      <TrackOrderForm />
    </Modal>
  );
}
