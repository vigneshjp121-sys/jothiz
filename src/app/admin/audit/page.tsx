"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import type { AuditLog } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/card";

export default function AdminAuditPage() {
  const [search, setSearch] = useState("");

  const query = useQuery({
    queryKey: ["admin-audit-logs", search],
    queryFn: () =>
      apiRequest<{ ok: boolean; total: number; logs: AuditLog[] }>(
        `/api/admin/audit-logs?limit=100${search.trim() ? `&search=${encodeURIComponent(search.trim())}` : ""}`,
        { includeCredentials: true }
      )
  });

  const logs = query.data?.logs || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-green">Security Audit Logs</h1>
          <p className="text-xs text-brand-muted">Minimal-PII trail of logins, orders, pricing, stock, and exports.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Filter logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-brand-border bg-white overflow-x-auto shadow-sm">
        <table className="w-full text-xs">
          <thead className="bg-brand-cream text-brand-brown">
            <tr>
              <th className="text-left p-3">Time</th>
              <th className="text-left p-3">Actor</th>
              <th className="text-left p-3">Action</th>
              <th className="text-left p-3">Entity</th>
              <th className="text-left p-3">Summary</th>
              <th className="text-left p-3">IP Prefix</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {logs.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-brand-muted">No audit entries found.</td></tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                  <td className="p-3">{l.actor_email || "public"}</td>
                  <td className="p-3"><Badge variant="outline">{l.action}</Badge></td>
                  <td className="p-3 text-brand-muted">{l.entity_type}{l.entity_id ? `:${l.entity_id}` : ""}</td>
                  <td className="p-3">{l.summary}</td>
                  <td className="p-3 font-mono text-brand-muted">{l.ip_prefix || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
