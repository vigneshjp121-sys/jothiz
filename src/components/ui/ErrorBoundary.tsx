"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "./button";
import { buildWhatsAppUrl } from "@/lib/config";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error("ui_error_boundary", error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto max-w-lg my-16 rounded-2xl border border-brand-border bg-white p-8 text-center shadow-sm space-y-4"
        >
          <AlertTriangle className="h-10 w-10 text-brand-gold-dark mx-auto" />
          <h2 className="text-xl font-bold text-brand-green">
            {this.props.fallbackTitle || "Something went wrong"}
          </h2>
          <p className="text-sm text-brand-muted">
            Please reload the page to try again. If the issue persists, message us on WhatsApp and
            we will assist your order directly.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button onClick={() => this.setState({ hasError: false })}>
              <RotateCcw className="h-4 w-4" /> Try Again
            </Button>
            <a
              href={buildWhatsAppUrl("Hello JOTHIZ, I faced an issue on the website and need help ordering.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-lg bg-whatsapp px-4 text-sm font-semibold text-white hover:bg-[#146c43]"
            >
              WhatsApp Help
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
