import { Badge } from "@/components/ui/badge";
import { GRADE_META, type ReadinessGrade, type Severity } from "@/lib/readiness/types";
import { cn } from "@/lib/utils";

const TONE_TO_VARIANT = {
  success: "success",
  brand: "brand",
  warning: "warning",
  danger: "danger",
} as const;

export function ReadinessBadge({
  grade,
  className,
}: {
  grade: ReadinessGrade;
  className?: string;
}) {
  const meta = GRADE_META[grade];
  return (
    <Badge variant={TONE_TO_VARIANT[meta.tone]} className={className}>
      {meta.label}
    </Badge>
  );
}

const SEVERITY_VARIANT: Record<Severity, "danger" | "warning" | "info" | "muted"> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "info",
  info: "muted",
};

export function SeverityBadge({
  severity,
  className,
}: {
  severity: Severity;
  className?: string;
}) {
  return (
    <Badge variant={SEVERITY_VARIANT[severity]} className={cn("capitalize", className)}>
      {severity}
    </Badge>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: "pass" | "warn" | "fail" | "info";
  className?: string;
}) {
  const variant =
    status === "pass"
      ? "success"
      : status === "warn"
        ? "warning"
        : status === "fail"
          ? "danger"
          : "muted";
  const label = status === "pass" ? "Pass" : status === "warn" ? "Review" : status === "fail" ? "Fail" : "Note";
  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}

export function PhaseBadge({ phase, className }: { phase: number; className?: string }) {
  return (
    <Badge variant="outline" className={cn("normal-case tracking-normal", className)}>
      Phase {phase}
    </Badge>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge variant="brand" className={className}>
      Sample data
    </Badge>
  );
}

export function LocalBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={cn("normal-case tracking-normal", className)}>
      <span className="size-1.5 rounded-full bg-brand" />
      Local workspace
    </Badge>
  );
}
