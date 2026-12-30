"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import type { InventoryTransaction, Product } from "@/types";
import { useAdmin, hasMinRole } from "@/context/AdminContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/card";

export default function AdminInventoryPage() {
  const { user } = useAdmin();
  const qc = useQueryClient();
  const canEdit = hasMinRole(user, "admin");
  const [msg, setMsg] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<number, { stock_kg: string; threshold: string; cost: string }>>({});

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: () =>
      apiRequest<{ ok: boolean; products: Product[] }>("/api/admin/products", {
        includeCredentials: true
      })
  });

  const ledgerQuery = useQuery({
    queryKey: ["admin-inv-ledger"],
    queryFn: () =>
      apiRequest<{ ok: boolean; transactions: InventoryTransaction[] }>(
        "/api/admin/inventory/transactions?limit=50",
        { includeCredentials: true }
      )
  });

  const saveInv = useMutation({
    mutationFn: (p: { id: number; stock_kg: number; low_stock_threshold_kg: number; unit_cost_inr: number }) =>
      apiRequest(`/api/admin/inventory/${p.id}`, {
        method: "PATCH",
        includeCredentials: true,
        body: JSON.stringify(p)
      }),
    onSuccess: () => {
      setMsg("Inventory updated.");
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["admin-inv-ledger"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Update failed.")
  });

  const products = productsQuery.data?.products || [];
  const txs = ledgerQuery.data?.transactions || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-green">Products &amp; Inventory</h1>
        <p className="text-xs text-brand-muted">
          Manage stock (kg), low-stock thresholds, and unit cost per kg for accurate profit reporting.
        </p>
      </div>

      {msg ? (
        <div className="rounded-lg bg-brand-green-soft text-brand-green px-3.5 py-2 text-xs font-medium">{msg}</div>
      ) : null}

      <div className="rounded-2xl border border-brand-border bg-white overflow-x-auto shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-brand-cream text-brand-brown text-xs">
            <tr>
              <th className="text-left p-3">Product</th>
              <th className="text-left p-3">Category</th>
              <th className="text-left p-3">Stock (kg)</th>
              <th className="text-left p-3">Threshold (kg)</th>
              <th className="text-left p-3">Cost / kg (₹)</th>
              <th className="text-right p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {products.map((p) => {
              const d = drafts[p.id] || {
                stock_kg: String(p.stock_kg ?? 0),
                threshold: String(p.low_stock_threshold_kg ?? 0),
                cost: String(p.unit_cost_inr ?? 0)
              };
              const isLow = (p.stock_kg ?? 0) <= (p.low_stock_threshold_kg ?? 0);
              return (
                <tr key={p.id}>
                  <td className="p-3">
                    <p className="font-semibold text-brand-text">{p.name_en}</p>
                    <p className="text-xs text-brand-muted">
                      {p.sku} {isLow ? <Badge variant="warning" className="ml-1">LOW</Badge> : null}
                    </p>
                  </td>
                  <td className="p-3 capitalize text-xs">{p.category}</td>
                  <td className="p-3 w-28">
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      disabled={!canEdit}
                      value={d.stock_kg}
                      onChange={(e) => setDrafts((x) => ({ ...x, [p.id]: { ...d, stock_kg: e.target.value } }))}
                      className="h-9"
                    />
                  </td>
                  <td className="p-3 w-28">
                    <Input
                      type="number"
                      step="1"
                      min="0"
                      disabled={!canEdit}
                      value={d.threshold}
                      onChange={(e) => setDrafts((x) => ({ ...x, [p.id]: { ...d, threshold: e.target.value } }))}
                      className="h-9"
                    />
                  </td>
                  <td className="p-3 w-28">
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      disabled={!canEdit}
                      value={d.cost}
                      onChange={(e) => setDrafts((x) => ({ ...x, [p.id]: { ...d, cost: e.target.value } }))}
                      className="h-9"
                    />
                  </td>
                  <td className="p-3 text-right">
                    <Button
                      size="sm"
                      disabled={!canEdit || saveInv.isPending}
                      onClick={() =>
                        saveInv.mutate({
                          id: p.id,
                          stock_kg: Number(d.stock_kg),
                          low_stock_threshold_kg: Number(d.threshold),
                          unit_cost_inr: Number(d.cost)
                        })
                      }
                    >
                      Save
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-brand-border bg-white overflow-x-auto shadow-sm">
        <div className="p-4 border-b border-brand-border">
          <h2 className="font-bold text-brand-green">Recent Inventory Ledger</h2>
        </div>
        <table className="w-full text-xs">
          <thead className="bg-brand-cream text-brand-brown">
            <tr>
              <th className="text-left p-3">Time</th>
              <th className="text-left p-3">Product</th>
              <th className="text-right p-3">Change (kg)</th>
              <th className="text-left p-3">Reason</th>
              <th className="text-left p-3">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {txs.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-brand-muted">No stock movements recorded yet.</td></tr>
            ) : (
              txs.map((tx) => (
                <tr key={tx.id}>
                  <td className="p-3 whitespace-nowrap">{formatDateTime(tx.created_at)}</td>
                  <td className="p-3">{tx.name_en}</td>
                  <td className={`p-3 text-right font-bold ${tx.change_kg >= 0 ? "text-whatsapp" : "text-[#b42318]"}`}>
                    {tx.change_kg > 0 ? `+${tx.change_kg}` : tx.change_kg}
                  </td>
                  <td className="p-3 uppercase">{tx.reason}</td>
                  <td className="p-3 text-brand-muted">{tx.note || tx.reference_order_ref || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
