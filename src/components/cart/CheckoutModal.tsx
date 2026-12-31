"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { checkoutSchema, type CheckoutFormValues } from "@/lib/schemas";
import { useStorefront } from "@/context/StorefrontContext";
import { isZoneEligible } from "@/lib/pricing";
import { SITE_CONFIG } from "@/lib/config";
import { getStoredUtm, trackEvent } from "@/lib/analytics";
import { formatInr, newIdempotencyKey } from "@/lib/utils";
import type { OrderConfirmation } from "@/types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/card";

export function CheckoutModal() {
  const {
    lang,
    t,
    checkoutOpen,
    checkoutIdempotencyKey,
    closeCheckout,
    cart,
    cartSummary,
    deliveryZones,
    clearCart,
    showInvoice
  } = useStorefront();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pinMsg, setPinMsg] = useState<string | null>(null);

  const eligibleZones = useMemo(
    () => deliveryZones.filter((z) => isZoneEligible(z, cartSummary.totalWeightKg)),
    [deliveryZones, cartSummary.totalWeightKg]
  );

  const defaultZoneCode =
    eligibleZones.find((z) => z.zone_code === (cartSummary.totalWeightKg >= 30 ? "lorry_parcel" : "india_post"))
      ?.zone_code ||
    eligibleZones[0]?.zone_code ||
    "farm_pickup";

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      businessName: "",
      deliveryAddress: "",
      pincode: "",
      deliveryZoneCode: defaultZoneCode,
      paymentMethod: "cod",
      notes: "",
      company: ""
    }
  });

  const watchedPin = useWatch({ control, name: "pincode" });
  const watchedZone = useWatch({ control, name: "deliveryZoneCode" });
  const selectedZone = deliveryZones.find((z) => z.zone_code === watchedZone) || eligibleZones[0];

  const quoteZoneCode = eligibleZones.some((z) => z.zone_code === watchedZone)
    ? watchedZone
    : defaultZoneCode;
  const quoteBody = checkoutOpen && SITE_CONFIG.apiBaseUrl && cart.length > 0
    ? JSON.stringify({
        deliveryZoneCode: quoteZoneCode,
        items: cart.map((i) => ({ variantId: i.variantId, quantity: i.qty }))
      })
    : null;
  const quoteKey = quoteBody === null
    ? null
    : JSON.stringify([checkoutIdempotencyKey, quoteBody]);

  type ServerQuote = {
    appliedRate: number;
    discount: number;
    subtotal: number;
    deliveryFee: number;
    total: number;
  };
  const [quoteResult, setQuoteResult] = useState<{
    key: string;
    quote: ServerQuote | null;
  } | null>(null);
  const serverQuote = quoteKey !== null && quoteResult?.key === quoteKey
    ? quoteResult.quote
    : null;
  const quoteLoading = quoteKey !== null && quoteResult?.key !== quoteKey;

  // Live server-verified quote preview (debounced + abortable).
  // A quote is displayed only for the current cart, delivery zone and checkout session.
  useEffect(() => {
    if (quoteKey === null || quoteBody === null) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`${SITE_CONFIG.apiBaseUrl}/api/cart/quote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: quoteBody
      })
        .then((r) => (r.ok ? r.json() : null))
        .then(
          (
            data: {
              ok?: boolean;
              quote?: {
                applied_rate_per_kg_inr: number;
                discount_inr: number;
                subtotal_inr: number;
                delivery_fee_inr: number;
                total_inr: number;
              };
            } | null
          ) => {
            if (ctrl.signal.aborted) return;
            const quote = data?.ok && data.quote
              ? {
                  appliedRate: data.quote.applied_rate_per_kg_inr,
                  discount: data.quote.discount_inr,
                  subtotal: data.quote.subtotal_inr,
                  deliveryFee: data.quote.delivery_fee_inr,
                  total: data.quote.total_inr
                }
              : null;
            setQuoteResult({ key: quoteKey, quote });
          }
        )
        .catch(() => {
          if (!ctrl.signal.aborted) setQuoteResult({ key: quoteKey, quote: null });
        });
    }, 220);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [quoteBody, quoteKey]);

  function checkPin() {
    const pin = (watchedPin || "").replace(/\D/g, "");
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      setPinMsg(t("சரியான 6 இலக்க பின்கோடை உள்ளிடவும்.", "Enter a valid 6-digit Indian PIN code."));
      return;
    }
    if (pin.startsWith("638")) {
      setPinMsg(
        t(
          "ஈரோடு மண்டலம்: 10 கி.மீ-க்குள் நேரடி டெலிவரி (கட்டணம் தனி) அல்லது நேரடி கொள்முதல் / பார்சல்.",
          "Erode region: Direct local delivery within 10 km (fee extra), farm pick-up, or parcel dispatch."
        )
      );
    } else if (pin.startsWith("6")) {
      setPinMsg(
        t(
          "தமிழ்நாடு / தென்னிந்தியா: 5–20 kg இந்தியா போஸ்ட், 30 kg+ லாரி பார்சல்.",
          "Tamil Nadu / South India: India Post (5–20 kg) or Lorry Parcel (30 kg+)."
        )
      );
    } else {
      setPinMsg(
        t(
          "வெளி மாநிலங்கள்: இந்தியா போஸ்ட் அல்லது லாரி பார்சல்; ETA WhatsApp-ல் உறுதி செய்யப்படும்.",
          "Other states: India Post or parcel transport; ETA confirmed on WhatsApp."
        )
      );
    }
  }

  async function onSubmit(values: CheckoutFormValues) {
    if (values.company?.trim()) return;
    setSubmitError(null);

    const effectiveZoneCode = eligibleZones.some((z) => z.zone_code === values.deliveryZoneCode)
      ? values.deliveryZoneCode
      : defaultZoneCode;
    const zoneObj = deliveryZones.find((z) => z.zone_code === effectiveZoneCode);
    const zoneLabel = zoneObj ? (lang === "ta" ? zoneObj.label_ta : zoneObj.label_en) : effectiveZoneCode;
    const idempKey = checkoutIdempotencyKey || newIdempotencyKey();

    try {
      let order: OrderConfirmation;

      if (SITE_CONFIG.apiBaseUrl) {
        const resp = await fetch(`${SITE_CONFIG.apiBaseUrl}/api/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": idempKey
          },
          body: JSON.stringify({
            idempotencyKey: idempKey,
            customerName: values.customerName,
            customerPhone: values.customerPhone,
            customerEmail: values.customerEmail || "",
            businessName: values.businessName || "",
            deliveryAddress: values.deliveryAddress,
            pincode: values.pincode,
            deliveryZoneCode: effectiveZoneCode,
            paymentMethod: values.paymentMethod,
            notes: values.notes || "",
            consentMarketing: Boolean(values.consentMarketing),
            items: cart.map((i) => ({ variantId: i.variantId, quantity: i.qty })),
            utm: getStoredUtm()
          })
        });
        const data = (await resp.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: { message?: string };
          order?: {
            order_ref: string;
            status: OrderConfirmation["status"];
            total_weight_kg: number;
            discount_inr: number;
            subtotal_inr: number;
            delivery_fee_inr: number;
            total_inr: number;
            created_at: string;
            items?: Array<{
              product_name_en: string;
              variant_label_en: string;
              quantity: number;
              line_total_inr: number;
            }>;
          };
        };
        if (!resp.ok || !data.ok || !data.order) {
          throw new Error(data?.error?.message || "Order could not be placed. Please try again.");
        }
        const srv = data.order;
        order = {
          orderRef: srv.order_ref,
          customerName: values.customerName,
          customerPhone: values.customerPhone,
          deliveryAddress: values.deliveryAddress,
          pincode: values.pincode,
          deliveryLabel: zoneLabel,
          paymentMethod: values.paymentMethod,
          totalWeightKg: srv.total_weight_kg,
          discount: srv.discount_inr,
          subtotal: srv.subtotal_inr,
          deliveryFee: srv.delivery_fee_inr,
          total: srv.total_inr,
          serverVerified: true,
          status: srv.status || "pending",
          createdAt: srv.created_at,
          items: (srv.items || []).map((i) => ({
            name: i.product_name_en,
            variant: i.variant_label_en,
            qty: i.quantity,
            lineTotal: i.line_total_inr
          }))
        };
      } else {
        const d = new Date();
        const pad = (n: number) => String(n).padStart(2, "0");
        const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
        order = {
          orderRef: `JTZ-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${rand}`,
          customerName: values.customerName,
          customerPhone: values.customerPhone,
          deliveryAddress: values.deliveryAddress,
          pincode: values.pincode,
          deliveryLabel: zoneLabel,
          paymentMethod: values.paymentMethod,
          totalWeightKg: cartSummary.totalWeightKg,
          discount: cartSummary.discount,
          subtotal: cartSummary.subtotal,
          deliveryFee: 0,
          total: cartSummary.subtotal,
          serverVerified: false,
          status: "pending",
          createdAt: new Date().toISOString(),
          items: cartSummary.lines.map((l) => ({
            name: l.product.name_en,
            variant: l.variant.label_en,
            qty: l.qty,
            lineTotal: l.lineTotal
          }))
        };
      }

      try {
        const prev = JSON.parse(localStorage.getItem("jothiz_orders_v2") || "[]") as unknown[];
        const next = [order, ...(Array.isArray(prev) ? prev : [])].slice(0, 15);
        localStorage.setItem("jothiz_orders_v2", JSON.stringify(next));
      } catch {
        // ignore
      }

      trackEvent(
        "purchase",
        {
          transaction_id: order.orderRef,
          currency: "INR",
          value: order.total,
          total_weight_kg: order.totalWeightKg
        },
        { eventId: order.orderRef, deduplicate: true }
      );

      clearCart();
      reset();
      showInvoice(order);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Unable to submit order. Please try WhatsApp."
      );
    }
  }

  return (
    <Modal
      open={checkoutOpen}
      onClose={closeCheckout}
      title={t("ஆர்டர் விவரங்கள்", "Complete Your Order")}
      description={t(
        "நேரடி கட்டணம் / COD — எடை மற்றும் LR கட்டணம் WhatsApp-ல் உறுதி செய்யப்படும்.",
        "Direct Pay / COD — exact freight/postal charges confirmed via WhatsApp."
      )}
      maxWidthClass="max-w-xl"
    >
      <div className="rounded-xl bg-brand-cream border border-brand-border p-3.5 mb-4 space-y-1.5 text-sm">
        <div className="flex items-center justify-between text-[11px] font-semibold pb-1 border-b border-brand-border/60">
          <span className="text-brand-brown">{t("விலை சுருக்கம்", "Order Summary")}</span>
          {quoteLoading ? (
            <span className="inline-flex items-center gap-1 text-brand-muted">
              <Loader2 className="h-3 w-3 animate-spin" /> {t("சரிபார்க்கிறது...", "Verifying...")}
            </span>
          ) : serverQuote ? (
            <span className="inline-flex items-center gap-1 text-whatsapp">
              <CheckCircle2 className="h-3 w-3" /> {t("சர்வர் சரிபார்க்கப்பட்டது", "Server-Verified")}
            </span>
          ) : (
            <span className="text-brand-muted">{t("மதிப்பீடு", "Estimate")}</span>
          )}
        </div>
        <div className="flex justify-between">
          <span className="text-brand-muted">{t("மொத்த எடை", "Total Weight")}</span>
          <strong>{cartSummary.totalWeightKg} kg</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-brand-muted">{t("விலை அடுக்கு", "Applied Tier Rate")}</span>
          <strong>₹{serverQuote?.appliedRate ?? cartSummary.tier?.rate_per_kg_inr ?? 75}/kg</strong>
        </div>
        {(serverQuote?.discount ?? cartSummary.discount) > 0 ? (
          <div className="flex justify-between text-whatsapp font-semibold">
            <span>{t("மொத்த தள்ளுபடி", "Bulk Discount")}</span>
            <span>−{formatInr(serverQuote?.discount ?? cartSummary.discount)}</span>
          </div>
        ) : null}
        {serverQuote && serverQuote.deliveryFee > 0 ? (
          <div className="flex justify-between">
            <span className="text-brand-muted">{t("டெலிவரி கட்டணம்", "Delivery Fee")}</span>
            <span>{formatInr(serverQuote.deliveryFee)}</span>
          </div>
        ) : null}
        <div className="flex justify-between text-base font-bold text-brand-green pt-1.5 border-t border-brand-border">
          <span>{t("சர்க்கரை தொகை", "Estimated Total")}</span>
          <span>{formatInr(serverQuote?.total ?? cartSummary.subtotal)}</span>
        </div>
      </div>

      <form onSubmit={(event) => { void handleSubmit(onSubmit)(event); }} className="space-y-3.5" noValidate>
        <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register("company")} />

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <Label htmlFor="co-name">{t("முழு பெயர் *", "Full Name *")}</Label>
            <Input id="co-name" {...register("customerName")} placeholder={t("உங்கள் பெயர்", "Customer name")} />
            {errors.customerName ? <p className="text-xs text-[#b42318] mt-1">{errors.customerName.message}</p> : null}
          </div>
          <div>
            <Label htmlFor="co-phone">{t("மொபைல் எண் *", "Mobile Number *")}</Label>
            <Input id="co-phone" type="tel" inputMode="numeric" placeholder="9876543210" {...register("customerPhone")} />
            {errors.customerPhone ? <p className="text-xs text-[#b42318] mt-1">{errors.customerPhone.message}</p> : null}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <Label htmlFor="co-email">{t("மின்னஞ்சல் (விருப்பம்)", "Email (Optional)")}</Label>
            <Input id="co-email" type="email" placeholder="you@example.com" {...register("customerEmail")} />
            {errors.customerEmail ? <p className="text-xs text-[#b42318] mt-1">{errors.customerEmail.message}</p> : null}
          </div>
          <div>
            <Label htmlFor="co-biz">{t("கடை / நிறுவனம் (விருப்பம்)", "Business Name (Optional)")}</Label>
            <Input id="co-biz" placeholder={t("மொத்த ஆர்டருக்கு", "For wholesale orders")} {...register("businessName")} />
          </div>
        </div>

        <div>
          <Label htmlFor="co-address">{t("முழு டெலிவரி முகவரி *", "Full Delivery Address *")}</Label>
          <Textarea id="co-address" rows={2} {...register("deliveryAddress")} placeholder={t("தெரு, ஊர், மாவட்டம்", "Street, town, district")} />
          {errors.deliveryAddress ? <p className="text-xs text-[#b42318] mt-1">{errors.deliveryAddress.message}</p> : null}
        </div>

        <div className="grid sm:grid-cols-[1fr_auto] gap-2.5 items-end">
          <div>
            <Label htmlFor="co-pin">{t("பின்கோடு (6 இலக்கம்) *", "PIN Code (6 digits) *")}</Label>
            <Input id="co-pin" inputMode="numeric" maxLength={6} placeholder="638455" {...register("pincode")} />
          </div>
          <Button type="button" variant="outline" onClick={checkPin}>
            {t("சரிபார்க்க", "Check PIN")}
          </Button>
        </div>
        {errors.pincode ? <p className="text-xs text-[#b42318]">{errors.pincode.message}</p> : null}
        {pinMsg ? <p className="text-xs text-brand-green font-medium">{pinMsg}</p> : null}

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <Label htmlFor="co-zone">{t("டெலிவரி முறை *", "Delivery Method *")}</Label>
            <Select id="co-zone" {...register("deliveryZoneCode")}>
              {eligibleZones.map((z) => (
                <option key={z.zone_code} value={z.zone_code}>
                  {lang === "ta" ? z.label_ta : z.label_en}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="co-pay">{t("கட்டண முறை *", "Payment Method *")}</Label>
            <Select id="co-pay" {...register("paymentMethod")}>
              <option value="cod">{t("Cash on Delivery / உறுதி செய்தபின்", "Cash on Delivery / Pay on Confirmation")}</option>
              <option value="bank_transfer">{t("UPI / Bank Transfer (உறுதி செய்தபின்)", "UPI / Bank Transfer (after confirmation)")}</option>
              <option value="direct_pickup">{t("நேரடி கொள்முதல் கட்டணம்", "Direct Farm Pick-up Payment")}</option>
            </Select>
          </div>
        </div>
        {selectedZone ? (
          <p className="text-xs text-brand-muted">
            {lang === "ta" ? selectedZone.fee_note_ta : selectedZone.fee_note_en}
          </p>
        ) : null}

        <div>
          <Label htmlFor="co-notes">{t("கூடுதல் குறிப்பு (விருப்பம்)", "Order Notes (Optional)")}</Label>
          <Input id="co-notes" {...register("notes")} placeholder={t("எ.கா. மாலை டெலிவரி", "Any special delivery instructions")} />
        </div>

        {submitError ? (
          <div role="alert" className="rounded-lg border border-red-200 bg-[#fef3f2] px-3.5 py-2.5 text-sm text-[#b42318]">
            {submitError}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t("பதிவு செய்யப்படுகிறது...", "Submitting Order...") : t("ஆர்டரை உறுதி செய்க", "Confirm Order")}
        </Button>
      </form>
    </Modal>
  );
}
