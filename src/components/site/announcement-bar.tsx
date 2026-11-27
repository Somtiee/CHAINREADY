import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="border-b border-border bg-surface/70">
      <div className="container-page flex min-h-9 items-center justify-center gap-2 py-2 text-center">
        <span className="relative flex size-1.5 shrink-0">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-strong opacity-50" />
          <span className="relative inline-flex size-1.5 rounded-full bg-brand-strong" />
        </span>
        <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
          <span className="font-medium text-foreground">Developer preview.</span>{" "}
          Local source scans, read-only QIE checks, reports, CLI, and CI.
        </p>
        <Link
          href="/docs#roadmap"
          className="hidden items-center gap-1 text-[11px] font-medium text-foreground underline-offset-4 hover:underline sm:inline-flex sm:text-xs"
        >
          Release notes
          <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
