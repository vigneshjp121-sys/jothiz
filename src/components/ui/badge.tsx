import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand-green-soft text-brand-green",
        gold: "border-transparent bg-brand-gold-soft text-brand-gold-dark",
        brown: "border-transparent bg-[#f2e8df] text-brand-brown",
        success: "border-transparent bg-[#ecfdf3] text-[#1d633a]",
        warning: "border-transparent bg-[#fffaeb] text-[#b54708]",
        danger: "border-transparent bg-[#fef3f2] text-[#b42318]",
        outline: "border-brand-border text-brand-muted bg-white"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
