"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { AdminEnquiry } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/card";

const ENQ_STATUSES: AdminEnquiry["status"][] = ["new", "contacted", "quoted", "converted", "closed"];

export default function AdminEnquiriesPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<number, { status: AdminEnquiry["status"]; note: string }>>({});

  const query = useQuery({
    queryKey: ["admin-enquiries", statusFilter],
    queryFn: () =>
      apiRequest<{ ok: boolean; enquiries: AdminEnquiry[] }>(
        `/api/admin/enquiries${statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : ""}`,
        { includeCredentials: true }
      )
  });

  const update = useMutation({
    mutationFn: (p: { id: number; status: AdminEnquiry["status"]; admin_note: string }) =>
      apiRequest(`/api/admin/enquiries/${p.id}`, {
        method: "PATCH",
        includeCredentials: true,
        body: JSON.stringify(p)
      }),
    onSuccess: () => {
      setMsg("Enquiry updated.");
      qc.invalidateQueries({ queryKey: ["admin-enquiries"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Update failed.")
  });

  const items = query.data?.enquiries || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-green">Wholesale &amp; Contact Enquiries</h1>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto min-w-[150px]">
          <option value="">All Statuses</option>
          {ENQ_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </Select>
      </div>

      {msg ? (
        <div className="rounded-lg bg-brand-green-soft text-brand-green px-3.5 py-2 text-xs font-medium">{msg}</div>
      ) : null}

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
            No enquiries found.
          </div>
        ) : (
          items.map((e) => {
            const d = drafts[e.id] || { status: e.status, note: e.admin_note || "" };
            return (
              <div key={e.id} className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-brand-green">{e.name}</strong>
                      <Badge variant="gold" className="uppercase">{e.inquiry_type}</Badge>
                      <Badge variant="outline" className="uppercase">{e.status}</Badge>
                    </div>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {e.phone} {e.location_city ? `• ${e.location_city}` : ""}
                      {e.required_qty_kg ? ` • ${e.required_qty_kg} kg` : ""}
                      {e.business_type ? ` • ${e.business_type}` : ""}
                    </p>
                  </div>
                  <span className="text-xs text-brand-muted">{formatDate(e.created_at)}</span>
                </div>
                <p className="text-sm text-brand-text whitespace-pre-line">{e.message}</p>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-brand-border/70">
                  <Select
                    className="h-9 w-auto min-w-[140px] text-xs"
                    value={d.status}
                    onChange={(ev) =>
                      setDrafts((x) => ({ ...x, [e.id]: { ...d, status: ev.target.value as AdminEnquiry["status"] } }))
                    }
                  >
                    {ENQ_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                  <Input
                    className="h-9 flex-1 min-w-[180px] text-xs"
                    placeholder="Admin follow-up note..."
                    value={d.note}
                    onChange={(ev) => setDrafts((x) => ({ ...x, [e.id]: { ...d, note: ev.target.value } }))}
                  />
                  <Button
                    size="sm"
                    disabled={update.isPending}
                    onClick={() => update.mutate({ id: e.id, status: d.status, admin_note: d.note })}
                  >
                    Save
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
