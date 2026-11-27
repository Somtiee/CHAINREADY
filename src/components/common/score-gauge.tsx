import { GRADE_META, type ReadinessGrade } from "@/lib/readiness/types";
import { cn } from "@/lib/utils";

const GRADE_COLOR: Record<ReadinessGrade, string> = {
  "low-risk": "var(--success)",
  review: "var(--brand-strong)",
  "at-risk": "var(--warning)",
  blocked: "var(--destructive)",
};

export function ScoreGauge({
  score,
  grade,
  size = 132,
  strokeWidth = 9,
  className,
  showLabel = true,
}: {
  score: number;
  grade: ReadinessGrade;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showLabel?: boolean;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(Math.max(score, 0), 100) / 100) * circumference;
  const color = GRADE_COLOR[grade];

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Readiness score ${score} out of 100. ${GRADE_META[grade].label}.`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-3xl font-semibold tracking-[-0.05em] tabular-nums"
          style={{ fontSize: size * 0.24 }}
        >
          {score}
        </span>
        {showLabel ? (
          <span className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
            {GRADE_META[grade].label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
