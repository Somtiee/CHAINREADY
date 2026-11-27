import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  hint,
  icon,
  className,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  className?: string;
  tone?: "default" | "brand" | "warning" | "danger";
}) {
  return (
    <Card className={cn("relative overflow-hidden p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
            {label}
          </p>
          <div className="mt-2 text-2xl font-semibold tracking-[-0.04em] tabular-nums">
            {value}
          </div>
          {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        {icon ? (
          <div
            className={cn(
              "flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground [&_svg]:size-4",
              tone === "brand" && "border-brand/25 bg-brand/8 text-brand-strong dark:text-brand",
              tone === "warning" && "border-warning/25 bg-warning/8 text-warning",
              tone === "danger" && "border-destructive/25 bg-destructive/8 text-destructive",
            )}
          >
            {icon}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
