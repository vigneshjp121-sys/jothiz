"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  BadgeIndianRupee,
  Users,
  MessageSquare,
  Truck,
  TrendingUp,
  FileText,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ExternalLink
} from "lucide-react";
import type { AdminRole, AdminUser } from "@/types";
import { apiRequest } from "@/lib/api";
import { SITE_CONFIG } from "@/lib/config";
import { adminLoginSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/card";

const ROLE_RANK: Record<AdminRole, number> = {
  staff: 1,
  editor: 2,
  admin: 3,
  owner: 4
};

export function hasMinRole(user: AdminUser | null, minRole: AdminRole): boolean {
  if (!user) return false;
  return (ROLE_RANK[user.role] || 0) >= ROLE_RANK[minRole];
}

interface AdminContextValue {
  user: AdminUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const NAV_LINKS: Array<{
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  minRole: AdminRole;
}> = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, minRole: "staff" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, minRole: "staff" },
  { href: "/admin/inventory", label: "Products & Stock", icon: Package, minRole: "staff" },
  { href: "/admin/pricing", label: "Pricing Tiers", icon: BadgeIndianRupee, minRole: "owner" },
  { href: "/admin/customers", label: "Customers", icon: Users, minRole: "staff" },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare, minRole: "staff" },
  { href: "/admin/delivery", label: "Delivery Zones", icon: Truck, minRole: "staff" },
  { href: "/admin/marketing", label: "Expenses & Profit", icon: TrendingUp, minRole: "admin" },
  { href: "/admin/blog", label: "Blog CMS", icon: FileText, minRole: "editor" },
  { href: "/admin/audit", label: "Audit Logs", icon: ShieldCheck, minRole: "admin" }
];

type LoginValues = z.infer<typeof adminLoginSchema>;

function AdminLoginCard({ onSuccess }: { onSuccess: (u: AdminUser) => void }) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginValues>({
    resolver: zodResolver(adminLoginSchema)
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
    try {
      const data = await apiRequest<{ ok: boolean; user: AdminUser }>("/api/admin/login", {
        method: "POST",
        includeCredentials: true,
        body: JSON.stringify(values)
      });
      onSuccess(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-cream px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-brand-border bg-white p-7 sm:p-9 shadow-xl">
        <div className="flex items-center gap-3 mb-5">
          <img src="/jothiz_logo.png" alt="JOTHIZ" width={44} height={44} className="h-11 w-11 rounded-full" />
          <div>
            <h1 className="text-xl font-bold text-brand-green">JOTHIZ Admin</h1>
            <p className="text-xs text-brand-muted">Authorized staff sign in</p>
          </div>
        </div>

        {!SITE_CONFIG.apiBaseUrl ? (
          <div className="rounded-xl border border-amber-200 bg-[#fffaeb] p-3.5 text-xs text-[#b54708] mb-4">
            <strong>API URL not configured.</strong> Set{" "}
            <code className="font-mono">NEXT_PUBLIC_API_BASE_URL</code> in{" "}
            <code className="font-mono">.env.local</code> (e.g.{" "}
            <code className="font-mono">http://localhost:8787</code>) and restart the server.
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="adm-email">Email</Label>
            <Input id="adm-email" type="email" autoComplete="username" {...register("email")} />
            {errors.email ? <p className="text-xs text-[#b42318] mt-1">{errors.email.message}</p> : null}
          </div>
          <div>
            <Label htmlFor="adm-pass">Password</Label>
            <Input id="adm-pass" type="password" autoComplete="current-password" {...register("password")} />
            {errors.password ? <p className="text-xs text-[#b42318] mt-1">{errors.password.message}</p> : null}
          </div>
          {error ? (
            <div role="alert" className="rounded-lg border border-red-200 bg-[#fef3f2] p-3 text-xs text-[#b42318]">
              {error}
            </div>
          ) : null}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || !SITE_CONFIG.apiBaseUrl}>
            {isSubmitting ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-5 pt-4 border-t border-brand-border text-center">
          <Link href="/" className="text-xs text-brand-green hover:underline">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(Boolean(SITE_CONFIG.apiBaseUrl));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const readSessionUser = useCallback(async (): Promise<AdminUser | null> => {
    if (!SITE_CONFIG.apiBaseUrl) return null;

    try {
      const data = await apiRequest<{ ok: boolean; user: AdminUser }>("/api/admin/me", {
        includeCredentials: true
      });

      return data.user;
    } catch {
      return null;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const currentUser = await readSessionUser();
    setUser(currentUser);
    setLoading(false);
  }, [readSessionUser]);

  useEffect(() => {
    if (!SITE_CONFIG.apiBaseUrl) return;

    let cancelled = false;

    void readSessionUser().then((currentUser) => {
      if (!cancelled) {
        setUser(currentUser);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [readSessionUser]);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/admin/logout", { method: "POST", includeCredentials: true });
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream text-sm text-brand-muted">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <AdminLoginCard onSuccess={(u) => setUser(u)} />;
  }

  const visibleLinks = NAV_LINKS.filter((l) => hasMinRole(user, l.minRole));

  return (
    <AdminContext.Provider value={{ user, loading, logout, refreshUser }}>
      <div className="min-h-screen bg-brand-cream flex">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-brand-green-dark text-white p-4">
          <div className="flex items-center gap-2.5 px-2 pb-5 mb-4 border-b border-white/15">
            <img src="/jothiz_logo.png" alt="JOTHIZ" width={36} height={36} className="h-9 w-9 rounded-full bg-white p-0.5" />
            <div>
              <p className="font-bold text-sm tracking-wide">JOTHIZ ADMIN</p>
              <p className="text-[11px] text-brand-gold-soft capitalize">{user.role} Access</p>
            </div>
          </div>
          <nav className="space-y-1 flex-1">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const active =
                link.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-brand-gold text-white"
                      : "text-brand-cream/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="pt-4 mt-4 border-t border-white/15 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-brand-cream/75 hover:bg-white/10 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Storefront
            </Link>
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-200 hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {drawerOpen ? (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-black/50 flex"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
          >
            <aside className="w-64 bg-brand-green-dark text-white p-4 flex flex-col h-full">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/15">
                <span className="font-bold text-sm">JOTHIZ ADMIN</span>
                <button type="button" onClick={() => setDrawerOpen(false)} className="cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1 flex-1 overflow-y-auto">
                {visibleLinks.map((link) => {
                  const Icon = link.icon;
                  const active =
                    link.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium",
                        active ? "bg-brand-gold text-white" : "text-brand-cream/85 hover:bg-white/10"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-xs text-red-200 border-t border-white/15 pt-3 cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </aside>
          </div>
        ) : null}

        {/* Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white border-b border-brand-border px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden rounded-lg border border-brand-border p-2 text-brand-green cursor-pointer"
                aria-label="Open admin menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-xs sm:text-sm text-brand-muted truncate">
                Signed in as <strong className="text-brand-text">{user.full_name}</strong> ({user.role})
              </span>
            </div>
            <Link href="/" className="text-xs font-semibold text-brand-green hover:underline hidden sm:inline">
              View Live Site →
            </Link>
          </header>
          <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
