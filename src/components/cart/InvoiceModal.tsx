"use client";

import React from "react";
import { CheckCircle2, MessageCircle, Printer } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { buildWhatsAppUrl } from "@/lib/config";
import { formatInr } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

export function InvoiceModal() {
  const { t, invoiceOrder, closeInvoice } = useStorefront();
  if (!invoiceOrder) return null;

  const waText = [
    "*New Order — JOTHIZ Kavundapadi Country Sugar*",
    `Order ID: ${invoiceOrder.orderRef}`,
    `Customer: ${invoiceOrder.customerName}`,
    `Phone: ${invoiceOrder.customerPhone}`,
    `Address: ${invoiceOrder.deliveryAddress} (PIN: ${invoiceOrder.pincode})`,
    `Delivery: ${invoiceOrder.deliveryLabel}`,
    `Payment: ${invoiceOrder.paymentMethod.toUpperCase()}`,
    "--- Items ---",
    ...invoiceOrder.items.map((i) => `• ${i.name} (${i.variant}) × ${i.qty} = ${formatInr(i.lineTotal)}`),
    `Total Weight: ${invoiceOrder.totalWeightKg} kg`,
    invoiceOrder.discount > 0 ? `Bulk Discount: -${formatInr(invoiceOrder.discount)}` : null,
    `Estimated Sugar Total: ${formatInr(invoiceOrder.subtotal)}`,
    "Please share weighing video and LR/postal receipt details. Thank you!"
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <Modal
      open={Boolean(invoiceOrder)}
      onClose={closeInvoice}
      title={t("ஆர்டர் உறுதி செய்யப்பட்டது", "Order Confirmation")}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-[#ecfdf3] p-4 text-[#1d633a]">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold">
              {t("ஆர்டர் பதிவு செய்யப்பட்டது!", "Order Recorded Successfully!")}
            </p>
            <p className="mt-0.5">
              {t("ஆர்டர் எண்:", "Order Reference:")}{" "}
              <strong className="tracking-wide">{invoiceOrder.orderRef}</strong>
            </p>
          </div>
        </div>

        <div className="text-sm space-y-1 text-brand-text">
          <p>
            <strong>{invoiceOrder.customerName}</strong> ({invoiceOrder.customerPhone})
          </p>
          <p className="text-brand-muted">
            {invoiceOrder.deliveryAddress} — PIN {invoiceOrder.pincode}
          </p>
          <p className="text-brand-muted">{invoiceOrder.deliveryLabel}</p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-brand-border">
          <table className="w-full text-sm">
            <thead className="bg-brand-cream text-brand-brown text-xs">
              <tr>
                <th className="text-left p-2.5">{t("பொருள்", "Item")}</th>
                <th className="text-center p-2.5">{t("எண்ணிக்கை", "Qty")}</th>
                <th className="text-right p-2.5">{t("தொகை", "Total")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {invoiceOrder.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="p-2.5">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-brand-muted">{item.variant}</p>
                  </td>
                  <td className="p-2.5 text-center">{item.qty}</td>
                  <td className="p-2.5 text-right font-semibold">{formatInr(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-brand-muted">{t("மொத்த எடை", "Total Weight")}</span>
            <strong>{invoiceOrder.totalWeightKg} kg</strong>
          </div>
          {invoiceOrder.discount > 0 ? (
            <div className="flex justify-between text-whatsapp font-semibold">
              <span>{t("மொத்த தள்ளுபடி", "Bulk Discount")}</span>
              <span>−{formatInr(invoiceOrder.discount)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-base font-bold text-brand-green pt-1.5 border-t border-brand-border">
            <span>{t("சர்க்கரை தொகை (வாடகை தனி)", "Sugar Total (excl. freight)")}</span>
            <span>{formatInr(invoiceOrder.subtotal)}</span>
          </div>
        </div>

        <p className="text-xs text-brand-muted">
          {invoiceOrder.serverVerified
            ? t("JOTHIZ சர்வர் விலை இயந்திரத்தால் சரிபார்க்கப்பட்டது.", "Verified by JOTHIZ server pricing engine.")
            : t(
                "உங்கள் ஆர்டரை உறுதி செய்யவும் எடை & டெலிவரி விவரங்களைப் பெறவும் கீழே WhatsApp-ஐ அழுத்தவும்.",
                "Tap WhatsApp below to confirm your order and receive live weighing & delivery details."
              )}
        </p>

        <div className="no-print flex flex-wrap gap-2.5 pt-2">
          <a
            href={buildWhatsAppUrl(waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-3 text-sm font-semibold text-white hover:bg-[#146c43]"
          >
            <MessageCircle className="h-4 w-4" />
            {t("WhatsApp-ல் உறுதி செய்க", "Confirm on WhatsApp")}
          </a>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {t("இன்வாய்ஸ் அச்சிடு", "Print")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
