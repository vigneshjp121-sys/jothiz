"use client";

import React from "react";
import { Check, Package, Truck, XCircle } from "lucide-react";
import type { OrderStatus } from "@/types";
import { cn } from "@/lib/utils";

const STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "dispatched", label: "Dispatched" },
  { key: "delivered", label: "Delivered" }
];

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-[#fef3f2] px-4 py-3 text-sm font-semibold text-[#b42318]">
        <XCircle className="h-4 w-4 shrink-0" />
        Order Cancelled
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <div className="py-2" aria-label={`Order progress: ${status}`}>
      <div className="grid grid-cols-5 gap-1">
        {STEPS.map((step, idx) => {
          const done = idx <= currentIdx;
          const active = idx === currentIdx;
          const Icon = step.key === "packed" ? Package : step.key === "dispatched" ? Truck : Check;
          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div className="relative w-full flex items-center justify-center mb-1.5">
                {idx > 0 ? (
                  <div
                    className={cn(
                      "h-0.5 flex-1 -mr-1",
                      idx <= currentIdx ? "bg-brand-green" : "bg-brand-border"
                    )}
                  />
                ) : (
                  <div className="flex-1" />
                )}
                <div
                  className={cn(
                    "relative z-10 h-7 w-7 rounded-full flex items-center justify-center border-2 transition-colors shrink-0",
                    done
                      ? "bg-brand-green border-brand-green text-white"
                      : "bg-white border-brand-border text-brand-muted",
                    active ? "ring-4 ring-brand-gold/25" : ""
                  )}
                >
                  {done ? <Icon className="h-3.5 w-3.5" /> : <span className="text-[10px] font-bold">{idx + 1}</span>}
                </div>
                {idx < STEPS.length - 1 ? (
                  <div
                    className={cn(
                      "h-0.5 flex-1 -ml-1",
                      idx < currentIdx ? "bg-brand-green" : "bg-brand-border"
                    )}
                  />
                ) : (
                  <div className="flex-1" />
                )}
              </div>
              <span
                className={cn(
                  "text-[10px] sm:text-[11px] font-semibold leading-tight",
                  done ? "text-brand-green" : "text-brand-muted"
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
