"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Eye, Printer, Search } from "lucide-react";
import { apiRequest, downloadProtectedCsv } from "@/lib/api";
import { formatDate, formatDateTime, formatInr } from "@/lib/utils";
import type { AdminOrder, OrderStatus, PaymentStatus } from "@/types";
import { useAdmin, hasMinRole } from "@/context/AdminContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { OrderStatusStepper } from "@/components/storefront/OrderStatusStepper";

interface OrderDetail extends AdminOrder {
  items: Array<{
    id: number;
    product_name_en: string;
    variant_label_en: string;
    quantity: number;
    line_weight_kg: number;
    applied_unit_price_inr: number;
    line_total_inr: number;
  }>;
  history: Array<{
    id: number;
    from_status?: string | null;
    to_status: string;
    note?: string | null;
    created_at: string;
    actor_name?: string | null;
  }>;
}

const STATUSES: OrderStatus[] = ["pending", "confirmed", "packed", "dispatched", "delivered", "cancelled"];
const PAY_STATUSES: PaymentStatus[] = ["unpaid", "partial", "paid", "refunded"];

export default function AdminOrdersPage() {
  const { user } = useAdmin();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [selectedOrderRef, setSelectedOrderRef] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { status: OrderStatus; payment_status: PaymentStatus; lr: string }>>({});

  const detailQuery = useQuery({
    queryKey: ["admin-order-detail", selectedOrderRef],
    enabled: Boolean(selectedOrderRef),
    queryFn: () =>
      apiRequest<{ ok: boolean; order: OrderDetail }>(
        `/api/admin/orders/${encodeURIComponent(selectedOrderRef!)}`,
        { includeCredentials: true }
      )
  });

  const ordersQuery = useQuery({
    queryKey: ["admin-orders", statusFilter, search],
    queryFn: () => {
      const sp = new URLSearchParams();
      if (statusFilter) sp.set("status", statusFilter);
      if (search.trim()) sp.set("search", search.trim());
      sp.set("limit", "100");
      return apiRequest<{ ok: boolean; total: number; orders: AdminOrder[] }>(
        `/api/admin/orders?${sp.toString()}`,
        { includeCredentials: true }
      );
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { orderRef: string; status: OrderStatus; payment_status: PaymentStatus; lr_or_post_ref: string }) =>
      apiRequest(`/api/admin/orders/${encodeURIComponent(payload.orderRef)}`, {
        method: "PATCH",
        includeCredentials: true,
        body: JSON.stringify(payload)
      }),
    onSuccess: (_, vars) => {
      setMsg(`Updated order ${vars.orderRef}`);
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Update failed.")
  });

  const orders = ordersQuery.data?.orders || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-green">Orders Management</h1>
          <p className="text-xs text-brand-muted">
            {ordersQuery.data?.total ?? 0} total matching orders
          </p>
        </div>
        {hasMinRole(user, "admin") ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadProtectedCsv(
                `/api/admin/orders/export${statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : ""}`,
                "jothiz-orders.csv"
              ).catch((e) => setMsg(e.message))
            }
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="h-4 w-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search order ID, name, phone, PIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-auto min-w-[160px]"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </Select>
      </div>

      {msg ? (
        <div className="rounded-lg bg-brand-green-soft text-brand-green px-3.5 py-2 text-xs font-medium">
          {msg}
        </div>
      ) : null}

      <div className="rounded-2xl border border-brand-border bg-white overflow-x-auto shadow-sm">
        {ordersQuery.isLoading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : (
        <table className="w-full text-sm">
          <thead className="bg-brand-cream text-brand-brown text-xs">
            <tr>
              <th className="text-left p-3">Order</th>
              <th className="text-left p-3">Customer</th>
              <th className="text-left p-3">Weight / Total</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-brand-muted">
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const draft = drafts[o.order_ref] || {
                  status: o.status,
                  payment_status: o.payment_status,
                  lr: o.lr_or_post_ref || ""
                };
                return (
                  <tr key={o.order_ref} className="align-top">
                    <td className="p-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderRef(o.order_ref)}
                        className="inline-flex items-center gap-1 font-bold text-brand-green hover:underline cursor-pointer"
                      >
                        {o.order_ref}
                        <Eye className="h-3.5 w-3.5 opacity-70" />
                      </button>
                      <p className="text-xs text-brand-muted">{formatDate(o.created_at)}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{o.customer_name}</p>
                      <p className="text-xs text-brand-muted">
                        {o.customer_phone} • {o.customer_type} • PIN {o.pincode}
                      </p>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <p>{o.total_weight_kg} kg</p>
                      <strong className="text-brand-brown">{formatInr(o.total_inr)}</strong>
                    </td>
                    <td className="p-3 whitespace-nowrap space-y-1">
                      <Badge variant={o.status === "cancelled" ? "danger" : o.status === "delivered" ? "success" : "gold"}>
                        {o.status}
                      </Badge>
                      <p className="text-[11px] text-brand-muted uppercase">{o.payment_status}</p>
                    </td>
                    <td className="p-3 min-w-[200px] space-y-1.5">
                      <Select
                        className="h-8 text-xs"
                        value={draft.status}
                        onChange={(e) =>
                          setDrafts((d) => ({
                            ...d,
                            [o.order_ref]: { ...draft, status: e.target.value as OrderStatus }
                          }))
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </Select>
                      <Select
                        className="h-8 text-xs"
                        value={draft.payment_status}
                        onChange={(e) =>
                          setDrafts((d) => ({
                            ...d,
                            [o.order_ref]: { ...draft, payment_status: e.target.value as PaymentStatus }
                          }))
                        }
                      >
                        {PAY_STATUSES.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </Select>
                      <Input
                        className="h-8 text-xs"
                        placeholder="LR / India Post Ref"
                        value={draft.lr}
                        onChange={(e) =>
                          setDrafts((d) => ({
                            ...d,
                            [o.order_ref]: { ...draft, lr: e.target.value }
                          }))
                        }
                      />
                      <Button
                        size="sm"
                        className="w-full"
                        disabled={updateMutation.isPending}
                        onClick={() =>
                          updateMutation.mutate({
                            orderRef: o.order_ref,
                            status: draft.status,
                            payment_status: draft.payment_status,
                            lr_or_post_ref: draft.lr
                          })
                        }
                      >
                        Save
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        )}
      </div>

      <Modal
        open={Boolean(selectedOrderRef)}
        onClose={() => setSelectedOrderRef(null)}
        title={`Order Details — ${selectedOrderRef || ""}`}
        maxWidthClass="max-w-2xl"
      >
        {detailQuery.isLoading ? (
          <TableSkeleton rows={4} cols={3} />
        ) : detailQuery.data?.order ? (
          <div className="space-y-5 text-sm">
            <OrderStatusStepper status={detailQuery.data.order.status} />

            <div className="grid sm:grid-cols-2 gap-4 rounded-xl bg-brand-cream border border-brand-border p-4">
              <div>
                <p className="text-xs font-semibold text-brand-brown mb-1">Customer</p>
                <p className="font-bold">{detailQuery.data.order.customer_name}</p>
                <p className="text-xs text-brand-muted">{detailQuery.data.order.customer_phone}</p>
                {detailQuery.data.order.customer_email ? (
                  <p className="text-xs text-brand-muted">{detailQuery.data.order.customer_email}</p>
                ) : null}
              </div>
              <div>
                <p className="text-xs font-semibold text-brand-brown mb-1">Delivery Address</p>
                <p className="text-xs text-brand-text leading-relaxed">
                  {detailQuery.data.order.delivery_address} — PIN {detailQuery.data.order.pincode}
                </p>
                <p className="text-xs text-brand-muted mt-1">{detailQuery.data.order.delivery_method_label}</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-brand-border">
              <table className="w-full text-xs">
                <thead className="bg-brand-cream text-brand-brown">
                  <tr>
                    <th className="text-left p-2.5">Item</th>
                    <th className="text-center p-2.5">Qty</th>
                    <th className="text-right p-2.5">Weight</th>
                    <th className="text-right p-2.5">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {detailQuery.data.order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="p-2.5">
                        <p className="font-semibold">{item.product_name_en}</p>
                        <p className="text-brand-muted">{item.variant_label_en}</p>
                      </td>
                      <td className="p-2.5 text-center">{item.quantity}</td>
                      <td className="p-2.5 text-right">{item.line_weight_kg} kg</td>
                      <td className="p-2.5 text-right font-semibold">{formatInr(item.line_total_inr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap justify-between gap-2 text-sm border-t border-brand-border pt-3">
              <span>Discount: −{formatInr(detailQuery.data.order.discount_inr)}</span>
              <span>Delivery Fee: {formatInr(detailQuery.data.order.delivery_fee_inr)}</span>
              <strong className="text-brand-green text-base">
                Grand Total: {formatInr(detailQuery.data.order.total_inr)}
              </strong>
            </div>

            {detailQuery.data.order.history.length > 0 ? (
              <div className="border-t border-brand-border pt-3">
                <p className="text-xs font-semibold text-brand-brown mb-2">Status Timeline</p>
                <ul className="space-y-1.5 text-xs">
                  {detailQuery.data.order.history.map((h) => (
                    <li key={h.id} className="flex flex-wrap justify-between gap-2">
                      <span>
                        <strong className="uppercase">{h.to_status}</strong> — {h.note || ""}
                      </span>
                      <span className="text-brand-muted">{formatDateTime(h.created_at)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="no-print flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" /> Print Packing Slip
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-brand-muted">Could not load order details.</p>
        )}
      </Modal>
    </div>
  );
}
