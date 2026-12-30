"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatInr } from "@/lib/utils";
import type { AdminDashboardKpis, RevenueSeriesPoint } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminOverviewPage() {
  const [range, setRange] = useState<"30d" | "90d" | "12m">("30d");

  const dashQuery = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () =>
      apiRequest<{ ok: boolean; kpis: AdminDashboardKpis }>("/api/admin/dashboard", {
        includeCredentials: true
      })
  });

  const reportQuery = useQuery({
    queryKey: ["admin-revenue", range],
    queryFn: () =>
      apiRequest<{
        ok: boolean;
        series: RevenueSeriesPoint[];
        segments: Array<{ customer_type: string; orders: number; weight_kg: number; revenue_inr: number }>;
      }>(`/api/admin/reports/revenue?range=${range}`, { includeCredentials: true })
  });

  const kpis = dashQuery.data?.kpis;
  const series = reportQuery.data?.series || [];
  const segments = reportQuery.data?.segments || [];

  const statusData = kpis
    ? Object.entries(kpis.by_status).map(([status, count]) => ({ status, count }))
    : [];

  const SEGMENT_COLORS = ["#254B32", "#B68B45"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-green">Dashboard Overview</h1>
          <p className="text-xs text-brand-muted">Live metrics directly from Cloudflare D1.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            dashQuery.refetch();
            reportQuery.refetch();
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      {dashQuery.isError ? (
        <div className="rounded-xl border border-red-200 bg-[#fef3f2] p-4 text-sm text-[#b42318]">
          {dashQuery.error instanceof Error ? dashQuery.error.message : "Failed to load dashboard."}
        </div>
      ) : null}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {dashQuery.isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-20" />
              </div>
            ))
          : [
              { label: "Total Orders", val: kpis?.total_orders ?? "—" },
              { label: "Total Sales", val: kpis ? formatInr(kpis.total_sales_inr) : "—" },
              { label: "Today Revenue", val: kpis ? formatInr(kpis.daily_revenue_inr) : "—" },
              { label: "Monthly Revenue", val: kpis ? formatInr(kpis.monthly_revenue_inr) : "—" },
              { label: "Monthly Weight", val: kpis ? `${kpis.monthly_weight_kg} kg` : "—" },
              { label: "Marketing Spend (Mo)", val: kpis ? formatInr(kpis.monthly_marketing_spend_inr) : "—" },
              { label: "Est. Profit (Mo)", val: kpis ? formatInr(kpis.monthly_estimated_profit_inr) : "—" },
              { label: "New Enquiries", val: kpis?.new_enquiries ?? "—" }
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-muted">{c.label}</p>
                <p className="text-xl font-bold text-brand-green mt-1.5">{c.val}</p>
              </div>
            ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-bold text-brand-green">Revenue &amp; Profit Trend</h2>
            <div className="flex gap-1">
              {(["30d", "90d", "12m"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    range === r ? "bg-brand-green text-white" : "bg-brand-cream text-brand-brown"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          {series.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-brand-muted">
              No sales data recorded in this period yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd0" />
                  <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue_inr" name="Revenue (₹)" stroke="#254B32" fill="#E9EFEA" />
                  <Area type="monotone" dataKey="profit_inr" name="Est. Profit (₹)" stroke="#B68B45" fill="#F4ECDA" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
          <h2 className="font-bold text-brand-green mb-4">Orders by Status</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd0" />
                <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Orders" fill="#254B32" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Retail vs Wholesale Revenue Segment */}
      <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm grid md:grid-cols-2 gap-6 items-center">
        <div>
          <h2 className="font-bold text-brand-green mb-1">Retail vs Wholesale Revenue ({range})</h2>
          <p className="text-xs text-brand-muted mb-4">
            Live segment breakdown of non-cancelled orders.
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {["retail", "wholesale"].map((seg) => {
              const found = segments.find((s) => s.customer_type === seg);
              return (
                <div key={seg} className="rounded-xl border border-brand-border bg-brand-cream/60 p-3.5">
                  <p className="text-xs font-semibold uppercase text-brand-brown">{seg}</p>
                  <p className="text-lg font-bold text-brand-green mt-1">
                    {formatInr(found?.revenue_inr ?? 0)}
                  </p>
                  <p className="text-[11px] text-brand-muted">
                    {found?.orders ?? 0} orders • {found?.weight_kg ?? 0} kg
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="h-52 w-full">
          {segments.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-brand-muted">
              No segment data recorded in this period yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segments.map((s) => ({ name: s.customer_type, value: s.revenue_inr }))}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {segments.map((s, idx) => (
                    <Cell key={s.customer_type} fill={SEGMENT_COLORS[idx % SEGMENT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="h-4 w-4 text-brand-gold-dark" />
          <h2 className="font-bold text-brand-green">Low Stock Alerts</h2>
        </div>
        {!kpis?.low_stock_products?.length ? (
          <p className="text-sm text-brand-muted">All active products are above threshold.</p>
        ) : (
          <ul className="divide-y divide-brand-border text-sm">
            {kpis.low_stock_products.map((p) => (
              <li key={p.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge variant="warning" className="mr-2">LOW</Badge>
                  <strong className="text-brand-text">{p.name_en}</strong>
                  <span className="text-xs text-brand-muted ml-2">({p.sku})</span>
                </div>
                <span className="text-xs text-brand-brown font-semibold">
                  {p.stock_kg} kg / threshold {p.low_stock_threshold_kg} kg
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
