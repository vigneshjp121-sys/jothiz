import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page Not Found (404)",
  robots: { index: false, follow: false }
};

export default function NotFound() {
  return (
    <StorefrontShell>
      <section className="py-24 px-4">
        <div className="mx-auto max-w-lg text-center space-y-5">
          <p className="text-xs font-bold tracking-[0.2em] text-brand-gold-dark uppercase">
            Error 404
          </p>
          <h1 className="text-3xl font-bold text-brand-green">Page Not Found</h1>
          <p className="text-sm text-brand-muted leading-relaxed">
            The page you requested may have moved. Browse our Kavundapadi country sugar retail and
            wholesale packs below.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/">
              <Button>Go to Homepage</Button>
            </Link>
            <Link href="/wholesale">
              <Button variant="outline">Wholesale Supply</Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline">Contact Us</Button>
            </Link>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
