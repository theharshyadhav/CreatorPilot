import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none",
  {
    variants: {
      variant: {
        default: "border-border bg-surface-2 text-ink-muted",
        indigo: "border-indigo/30 bg-indigo-dim text-indigo-soft",
        gold: "border-gold/30 bg-gold-dim text-gold-soft",
        teal: "border-teal/30 bg-teal-dim text-teal",
        danger: "border-danger/30 bg-danger-dim text-danger",
        outline: "border-border text-ink-muted bg-transparent",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
