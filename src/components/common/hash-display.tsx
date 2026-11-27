import { CopyButton } from "@/components/common/copy-button";
import { cn, truncateMiddle } from "@/lib/utils";

export function HashDisplay({
  hash,
  label,
  className,
  emptyLabel = "Not sealed",
}: {
  hash: string;
  label?: string;
  className?: string;
  emptyLabel?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-1.5", className)}>
      {label ? (
        <span className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
          {label}
        </span>
      ) : null}
      {hash ? (
        <>
          <code className="truncate font-mono text-xs text-foreground/80" title={hash}>
            {truncateMiddle(hash, 12, 8)}
          </code>
          <CopyButton value={hash} label="Copy hash" />
        </>
      ) : (
        <span className="font-mono text-xs text-muted-foreground">{emptyLabel}</span>
      )}
    </div>
  );
}
