import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/common/badges";
import { cn } from "@/lib/utils";
import type { ReadinessCheck } from "@/lib/readiness/types";

const STATUS_ICON = {
  pass: CircleCheck,
  warn: TriangleAlert,
  fail: CircleAlert,
  info: Info,
} as const;

const STATUS_COLOR = {
  pass: "text-success",
  warn: "text-warning",
  fail: "text-destructive",
  info: "text-info",
} as const;

export function FindingCard({
  check,
  className,
  showStatus = true,
}: {
  check: ReadinessCheck;
  className?: string;
  showStatus?: boolean;
}) {
  const Icon = STATUS_ICON[check.status];

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/15",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={cn("mt-0.5 size-4 shrink-0", STATUS_COLOR[check.status])}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-medium tracking-[-0.01em]">{check.title}</h3>
            <SeverityBadge severity={check.severity} />
            {showStatus ? <StatusBadge status={check.status} /> : null}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {check.summary}
          </p>
          {check.detail && check.detail !== check.summary ? (
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground/80">
              {check.detail}
            </p>
          ) : null}
          {check.evidence ? (
            <div className="mt-3 overflow-hidden rounded-md border border-border bg-surface">
              <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
                <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                  Line {check.evidence.line}
                </span>
              </div>
              <pre className="overflow-x-auto px-3 py-2 font-mono text-[11.5px] leading-5 text-foreground/75">
                <code>{check.evidence.snippet || " "}</code>
              </pre>
            </div>
          ) : null}
          {check.recommendation ? (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">Next step:</span>{" "}
              {check.recommendation}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
