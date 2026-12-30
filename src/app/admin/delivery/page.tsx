"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { DeliveryZone } from "@/types";
import { useAdmin, hasMinRole } from "@/context/AdminContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/card";

export default function AdminDeliveryPage() {
  const { user } = useAdmin();
  const canEdit = hasMinRole(user, "admin");
  const qc = useQueryClient();
  const [msg, setMsg] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<number, { flat: string; perKg: string; noteEn: string; active: boolean }>>({});

  const query = useQuery({
    queryKey: ["admin-delivery-zones"],
    queryFn: () =>
      apiRequest<{ ok: boolean; zones: DeliveryZone[] }>("/api/admin/delivery-zones", {
        includeCredentials: true
      })
  });

  const save = useMutation({
    mutationFn: (p: { id: number; flat_fee_inr: number; per_kg_fee_inr: number; fee_note_en: string; is_active: boolean }) =>
      apiRequest(`/api/admin/delivery-zones/${p.id}`, {
        method: "PATCH",
        includeCredentials: true,
        body: JSON.stringify(p)
      }),
    onSuccess: () => {
      setMsg("Delivery zone updated.");
      qc.invalidateQueries({ queryKey: ["admin-delivery-zones"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Failed to update zone.")
  });

  const zones = query.data?.zones || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-brand-green">Delivery Zones</h1>
        <p className="text-xs text-brand-muted">
          Configure flat fee, per-kg fee, availability, and buyer-facing freight notes.
        </p>
      </div>

      {msg ? (
        <div className="rounded-lg bg-brand-green-soft text-brand-green px-3.5 py-2 text-xs font-medium">{msg}</div>
      ) : null}

      <div className="grid md:grid-cols-2 gap-4">
        {zones.map((z) => {
          const id = z.id!;
          const d = drafts[id] || {
            flat: String(z.flat_fee_inr ?? 0),
            perKg: String(z.per_kg_fee_inr ?? 0),
            noteEn: z.fee_note_en,
            active: z.is_active !== 0
          };
          return (
            <div key={z.zone_code} className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-brand-green">{z.label_en}</h2>
                  <p className="text-xs text-brand-muted">
                    Code: {z.zone_code} • Bounds: {z.min_weight_kg} kg {z.max_weight_kg ? `– ${z.max_weight_kg} kg` : "+"}
                  </p>
                </div>
                <label className="text-xs flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    disabled={!canEdit}
                    checked={d.active}
                    onChange={(e) => setDrafts((x) => ({ ...x, [id]: { ...d, active: e.target.checked } }))}
                  />
                  Active
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-brand-muted block mb-1">Flat Fee (₹)</span>
                  <Input
                    type="number"
                    min="0"
                    disabled={!canEdit}
                    value={d.flat}
                    onChange={(e) => setDrafts((x) => ({ ...x, [id]: { ...d, flat: e.target.value } }))}
                  />
                </div>
                <div>
                  <span className="text-brand-muted block mb-1">Per-kg Fee (₹)</span>
                  <Input
                    type="number"
                    min="0"
                    disabled={!canEdit}
                    value={d.perKg}
                    onChange={(e) => setDrafts((x) => ({ ...x, [id]: { ...d, perKg: e.target.value } }))}
                  />
                </div>
              </div>
              <div>
                <span className="text-xs text-brand-muted block mb-1">Fee Note (EN)</span>
                <Input
                  disabled={!canEdit}
                  value={d.noteEn}
                  onChange={(e) => setDrafts((x) => ({ ...x, [id]: { ...d, noteEn: e.target.value } }))}
                />
              </div>
              {canEdit ? (
                <Button
                  size="sm"
                  disabled={save.isPending}
                  onClick={() =>
                    save.mutate({
                      id,
                      flat_fee_inr: Number(d.flat),
                      per_kg_fee_inr: Number(d.perKg),
                      fee_note_en: d.noteEn,
                      is_active: d.active
                    })
                  }
                >
                  Save Zone
                </Button>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
