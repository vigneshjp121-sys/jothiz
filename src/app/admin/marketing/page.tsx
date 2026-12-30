"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { adminExpenseSchema } from "@/lib/schemas";
import { formatInr } from "@/lib/utils";
import type { MarketingExpense } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/card";

type ExpenseFormValues = z.input<typeof adminExpenseSchema>;

export default function AdminMarketingPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin-expenses"],
    queryFn: () =>
      apiRequest<{ ok: boolean; expenses: MarketingExpense[] }>("/api/admin/expenses", {
        includeCredentials: true
      })
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(adminExpenseSchema),
    defaultValues: {
      expense_date: new Date().toISOString().slice(0, 10),
      channel: "",
      campaign_name: "",
      amount_inr: 0,
      leads_count: 0
    }
  });

  const addMutation = useMutation({
    mutationFn: (values: ExpenseFormValues) =>
      apiRequest("/api/admin/expenses", {
        method: "POST",
        includeCredentials: true,
        body: JSON.stringify(values)
      }),
    onSuccess: () => {
      setMsg("Marketing expense recorded.");
      reset();
      qc.invalidateQueries({ queryKey: ["admin-expenses"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => setMsg(err instanceof Error ? err.message : "Failed to add expense.")
  });

  const expenses = query.data?.expenses || [];
  const totalSpend = expenses.reduce((sum, e) => sum + e.amount_inr, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-green">Marketing Expenses &amp; Profit</h1>
        <p className="text-xs text-brand-muted">
          Track ad spend vs. leads (Monthly budget reference: ₹2,000). Recorded total: {formatInr(totalSpend)}.
        </p>
      </div>

      {msg ? (
        <div className="rounded-lg bg-brand-green-soft text-brand-green px-3.5 py-2 text-xs font-medium">{msg}</div>
      ) : null}

      <form
        onSubmit={handleSubmit((v) => addMutation.mutate(v))}
        className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm space-y-4"
        noValidate
      >
        <h2 className="font-bold text-brand-green">Log Expense</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <Label htmlFor="ex-date">Date</Label>
            <Input id="ex-date" type="date" {...register("expense_date")} />
            {errors.expense_date ? <p className="text-[11px] text-[#b42318]">{errors.expense_date.message}</p> : null}
          </div>
          <div>
            <Label htmlFor="ex-ch">Channel</Label>
            <Input id="ex-ch" placeholder="Facebook Ads / Samples" {...register("channel")} />
            {errors.channel ? <p className="text-[11px] text-[#b42318]">{errors.channel.message}</p> : null}
          </div>
          <div>
            <Label htmlFor="ex-camp">Campaign</Label>
            <Input id="ex-camp" placeholder="Wholesale TN" {...register("campaign_name")} />
          </div>
          <div>
            <Label htmlFor="ex-amt">Amount (₹)</Label>
            <Input id="ex-amt" type="number" step="0.01" min="0" {...register("amount_inr")} />
          </div>
          <div>
            <Label htmlFor="ex-leads">Leads</Label>
            <Input id="ex-leads" type="number" min="0" {...register("leads_count")} />
          </div>
        </div>
        <Button type="submit" size="sm" disabled={addMutation.isPending}>
          {addMutation.isPending ? "Adding..." : "Add Expense"}
        </Button>
      </form>

      <div className="rounded-2xl border border-brand-border bg-white overflow-x-auto shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-brand-cream text-brand-brown text-xs">
            <tr>
              <th className="text-left p-3">Date</th>
              <th className="text-left p-3">Channel</th>
              <th className="text-left p-3">Campaign</th>
              <th className="text-right p-3">Amount</th>
              <th className="text-right p-3">Leads</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {expenses.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-brand-muted">No expenses logged yet.</td></tr>
            ) : (
              expenses.map((e) => (
                <tr key={e.id}>
                  <td className="p-3 whitespace-nowrap">{e.expense_date}</td>
                  <td className="p-3 font-medium">{e.channel}</td>
                  <td className="p-3 text-brand-muted">{e.campaign_name || "—"}</td>
                  <td className="p-3 text-right font-bold">{formatInr(e.amount_inr)}</td>
                  <td className="p-3 text-right">{e.leads_count}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
