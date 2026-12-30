"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Search } from "lucide-react";
import { apiRequest, downloadProtectedCsv } from "@/lib/api";
import { formatDate, formatInr } from "@/lib/utils";
import type { AdminCustomer } from "@/types";
import { useAdmin, hasMinRole } from "@/context/AdminContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/card";

export default function AdminCustomersPage() {
  const { user } = useAdmin();
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin-customers", type, search],
    queryFn: () => {
      const sp = new URLSearchParams();
      if (type) sp.set("type", type);
      if (search.trim()) sp.set("search", search.trim());
      sp.set("limit", "100");
      return apiRequest<{ ok: boolean; total: number; customers: AdminCustomer[] }>(
        `/api/admin/customers?${sp.toString()}`,
        { includeCredentials: true }
      );
    }
  });

  const customers = query.data?.customers || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-green">Customers</h1>
          <p className="text-xs text-brand-muted">{query.data?.total ?? 0} total customers</p>
        </div>
        {hasMinRole(user, "admin") ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadProtectedCsv("/api/admin/customers/export", "jothiz-customers.csv").catch((e) =>
                setErr(e.message)
              )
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
            placeholder="Search name, phone, business, PIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={type} onChange={(e) => setType(e.target.value)} className="w-auto min-w-[150px]">
          <option value="">All Segments</option>
          <option value="retail">Retail</option>
          <option value="wholesale">Wholesale</option>
        </Select>
      </div>

      {err ? <div className="rounded-lg bg-[#fef3f2] text-[#b42318] p-3 text-xs">{err}</div> : null}

      <div className="rounded-2xl border border-brand-border bg-white overflow-x-auto shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-brand-cream text-brand-brown text-xs">
            <tr>
              <th className="text-left p-3">Customer</th>
              <th className="text-left p-3">Segment</th>
              <th className="text-left p-3">PIN</th>
              <th className="text-right p-3">Orders</th>
              <th className="text-right p-3">Total Spent</th>
              <th className="text-left p-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {customers.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-brand-muted">No customers found.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-3">
                    <p className="font-semibold">{c.full_name}</p>
                    <p className="text-xs text-brand-muted">
                      {c.phone} {c.business_name ? `• ${c.business_name}` : ""}
                    </p>
                  </td>
                  <td className="p-3">
                    <Badge variant={c.customer_type === "wholesale" ? "gold" : "default"}>
                      {c.customer_type}
                    </Badge>
                  </td>
                  <td className="p-3 text-xs">{c.pincode || "—"}</td>
                  <td className="p-3 text-right font-medium">{c.total_orders}</td>
                  <td className="p-3 text-right font-bold text-brand-green">{formatInr(c.total_spent_inr)}</td>
                  <td className="p-3 text-xs text-brand-muted whitespace-nowrap">{formatDate(c.created_at)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
