import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border bg-transparent text-muted-foreground",
        muted: "border-transparent bg-muted text-muted-foreground",
        success:
          "border-success/20 bg-success/10 text-success dark:border-success/25 dark:bg-success/12",
        warning:
          "border-warning/25 bg-warning/10 text-warning dark:border-warning/25 dark:bg-warning/12",
        danger:
          "border-destructive/20 bg-destructive/10 text-destructive dark:border-destructive/25 dark:bg-destructive/12",
        info: "border-info/20 bg-info/10 text-info dark:border-info/25 dark:bg-info/12",
        brand: "border-brand/30 bg-brand/10 text-brand-strong dark:text-brand",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
