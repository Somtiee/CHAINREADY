import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  showWordmark?: boolean;
  href?: string | null;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label="ChainReady logo"
      className={cn("size-8", className)}
    >
      <defs>
        <linearGradient id="cr-mark-gradient" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-strong)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#cr-mark-gradient)" />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        fill="none"
        stroke="var(--brand-foreground)"
        strokeOpacity="0.18"
      />
      <path
        d="M20 7.7 31 14.1v11.8L20 32.3 9 25.9V14.1L20 7.7Z"
        fill="var(--brand-foreground)"
        fillOpacity="0.08"
        stroke="var(--brand-foreground)"
        strokeOpacity="0.32"
        strokeWidth="1.3"
      />
      <path
        d="m14.3 20.2 3.6 3.6 7.8-8.7"
        fill="none"
        stroke="var(--brand-foreground)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="31.5" cy="8.5" r="1.4" fill="var(--brand-foreground)" fillOpacity="0.55" />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
  wordmarkClassName,
  showWordmark = true,
  href = "/",
}: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      {showWordmark ? (
        <span
          className={cn(
            "text-[1.0625rem] font-semibold tracking-[-0.035em] text-foreground",
            wordmarkClassName,
          )}
        >
          ChainReady
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="rounded-lg outline-offset-4" aria-label="ChainReady home">
      {content}
    </Link>
  );
}
