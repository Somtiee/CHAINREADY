import type { CategoryScore } from "@/lib/readiness/types";
import { cn } from "@/lib/utils";

function barColor(score: number) {
  if (score >= 85) return "bg-success";
  if (score >= 70) return "bg-brand-strong";
  if (score >= 50) return "bg-warning";
  return "bg-destructive";
}

export function CategoryBars({
  categories,
  className,
  compact = false,
}: {
  categories: CategoryScore[];
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("space-y-3.5", className)}>
      {categories.map((category) => (
        <div key={category.id}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <span className={cn("text-muted-foreground", compact ? "text-xs" : "text-sm")}>
              {category.label}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-foreground/80">
              {category.applicable && category.score !== null
                ? `${category.score}/100`
                : "N/A"}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-700",
                category.applicable && category.score !== null
                  ? barColor(category.score)
                  : "bg-transparent",
              )}
              style={{ width: `${category.score ?? 0}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
