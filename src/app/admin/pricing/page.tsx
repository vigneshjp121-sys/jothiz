"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { PricingTier } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/card";

export default function AdminPricingPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["public-catalog-tiers"],
    queryFn: () =>
      apiRequest<{ ok: boolean; pricing_tiers: PricingTier[] }>("/api/catalog")
  });

  // Keep edits tied to the current catalog; untouched inputs use the server rate.
  const [draft, setDraft] = useState<{
    catalog: typeof query.data;
    rates: Record<number, string>;
  } | null>(null);
  const rates = draft && draft.catalog === query.data ? draft.rates : {};

  const save = useMutation({
    mutationFn: () => {
      const tiers = (query.data?.pricing_tiers || [])
        .filter((t): t is PricingTier & { id: number } => Boolean(t.id))
        .map((t) => ({ id: t.id, rate_per_kg_inr: Number(rates[t.id] ?? t.rate_per_kg_inr) }));
      return apiRequest("/api/admin/pricing-tiers", {
        method: "PUT",
        includeCredentials: true,
        body: JSON.stringify({ tiers })
      });
    },
    onSuccess: () => {
      setMsg("Centralized pricing tiers saved. Server quotes now reflect the new rates.");
      qc.invalidateQueries({ queryKey: ["public-catalog-tiers"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Failed to save tiers.")
  });

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-brand-green">Pricing Tiers (Owner Role)</h1>
        <p className="text-xs text-brand-muted">
          Single source of truth used by Cloudflare Worker server-side cart quoting and checkout.
        </p>
      </div>

      {msg ? (
        <div className="rounded-lg bg-brand-green-soft text-brand-green px-3.5 py-2 text-xs font-medium">{msg}</div>
      ) : null}

      <div className="rounded-2xl border border-brand-border bg-white overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-brand-cream text-brand-brown text-xs">
            <tr>
              <th className="text-left p-3">Tier</th>
              <th className="text-left p-3">Weight Range</th>
              <th className="text-right p-3">Rate / kg (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {(query.data?.pricing_tiers || []).map((t) => (
              <tr key={t.id}>
                <td className="p-3 font-medium">{t.tier_name}</td>
                <td className="p-3 text-xs text-brand-muted">
                  {t.min_weight_kg} kg {t.max_weight_kg ? `– ${t.max_weight_kg} kg` : "+"}
                </td>
                <td className="p-3 w-36">
                  <Input
                    type="number"
                    step="0.5"
                    min="1"
                    value={t.id ? (rates[t.id] ?? String(t.rate_per_kg_inr)) : ""}
                    onChange={(e) => {
                      const id = t.id;
                      if (!id) return;
                      const value = e.target.value;
                      setDraft((previous) => ({
                        catalog: query.data,
                        rates: {
                          ...(previous && previous.catalog === query.data ? previous.rates : {}),
                          [id]: value
                        }
                      }));
                    }}
                    className="text-right"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button disabled={save.isPending} onClick={() => save.mutate()}>
        {save.isPending ? "Saving..." : "Save Pricing Tiers"}
      </Button>
    </div>
  );
}
