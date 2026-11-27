import type { ReactNode } from "react";
import { FlaskConical, Info, LockKeyhole, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ScopeNotice({
  title = "What this page does",
  children,
  tone = "info",
  icon,
  className,
}: {
  title?: string;
  children: ReactNode;
  tone?: "info" | "warning" | "muted" | "success";
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <Alert variant={tone} className={className}>
      {icon ?? <Info aria-hidden="true" />}
      <div>
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{children}</AlertDescription>
      </div>
    </Alert>
  );
}

export function DemoNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border border-brand/25 bg-brand/8 px-3 py-2 text-xs text-muted-foreground",
        className,
      )}
    >
      <FlaskConical className="size-3.5 text-brand-strong dark:text-brand" aria-hidden="true" />
      <span>
        <span className="font-medium text-foreground">Sample data.</span> This is an
        illustrative demo, not a live scan of a deployed contract.
      </span>
    </div>
  );
}

export function LocalOnlyNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-lg border border-border bg-muted/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground",
        className,
      )}
    >
      <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-brand-strong dark:text-brand" aria-hidden="true" />
      <span>
        Source stays in your browser. Projects and reports use local storage by default;
        owner-scoped cloud sync is optional and only available when configured.
      </span>
    </div>
  );
}

export function PlannedNotice({
  phase,
  title,
  description,
  className,
}: {
  phase: number;
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed border-border bg-surface/50 p-5",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <Badge variant="outline">Planned · Phase {phase}</Badge>
        <ShieldAlert className="size-3.5 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-sm font-semibold tracking-[-0.01em]">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
