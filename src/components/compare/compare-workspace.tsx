"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CircleAlert,
  CircleCheck,
  GitCompareArrows,
  Layers,
  Minus,
  ScanLine,
  TriangleAlert,
} from "lucide-react";
import { ReadinessBadge, SeverityBadge, StatusBadge } from "@/components/common/badges";
import { EmptyState } from "@/components/common/empty-state";
import { HashDisplay } from "@/components/common/hash-display";
import { ScoreGauge } from "@/components/common/score-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CheckChange } from "@/lib/readiness/compare";
import { compareReports } from "@/lib/readiness/compare";
import type { ReadinessReport } from "@/lib/readiness/types";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { cn, formatDate } from "@/lib/utils";

export function CompareWorkspace({ initialProjectId }: { initialProjectId?: string }) {
  const { projects, hydrated } = useWorkspace();
  const [projectId, setProjectId] = useState(initialProjectId ?? "");
  const [baseId, setBaseId] = useState("");
  const [currentId, setCurrentId] = useState("");

  const project =
    projects.find((item) => item.id === projectId) ?? projects[0] ?? null;
  const reports = project?.reports ?? [];
  const base = reports.find((report) => report.id === baseId) ?? reports[1] ?? reports[0] ?? null;
  const current = reports.find((report) => report.id === currentId) ?? reports[0] ?? null;

  const comparison = useMemo(
    () => (base && current ? compareReports(base, current) : null),
    [base, current],
  );

  if (!hydrated) return <CompareSkeleton />;

  if (!project) {
    return (
      <div className="container-page py-8 sm:py-10 lg:py-12">
        <EmptyState
          icon={<GitCompareArrows aria-hidden="true" />}
          title="No reports to compare yet"
          description="Save two scans to the same project to compare builds. The comparison shows score movement, regressions, resolved findings, and what is still open."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/scan">
                  <ScanLine className="size-4" aria-hidden="true" />
                  Run a scan
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/app/projects">Open projects</Link>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="compare-project"
              className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase"
            >
              Project
            </label>
            <Select
              value={project.id}
              onValueChange={(value) => {
                setProjectId(value);
                setBaseId("");
                setCurrentId("");
              }}
            >
              <SelectTrigger id="compare-project" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {projects.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name} · {item.reports.length} report
                    {item.reports.length === 1 ? "" : "s"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="compare-base"
              className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase"
            >
              Base report
            </label>
            <Select
              value={base?.id ?? ""}
              onValueChange={setBaseId}
              disabled={reports.length < 2}
            >
              <SelectTrigger id="compare-base" className="w-full">
                <SelectValue placeholder="Select a base report" />
              </SelectTrigger>
              <SelectContent>
                {reports.map((report) => (
                  <SelectItem
                    key={report.id}
                    value={report.id}
                    disabled={report.id === current?.id}
                  >
                    {report.contractName} · {report.score} · {formatDate(report.createdAt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="compare-current"
              className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase"
            >
              Current report
            </label>
            <Select
              value={current?.id ?? ""}
              onValueChange={setCurrentId}
              disabled={reports.length < 2}
            >
              <SelectTrigger id="compare-current" className="w-full">
                <SelectValue placeholder="Select a current report" />
              </SelectTrigger>
              <SelectContent>
                {reports.map((report) => (
                  <SelectItem
                    key={report.id}
                    value={report.id}
                    disabled={report.id === base?.id}
                  >
                    {report.contractName} · {report.score} · {formatDate(report.createdAt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          The newest report is selected as current by default. Comparisons use the checks
          stored in each sealed report — not deployed bytecode.
        </p>
      </Card>

      {reports.length < 2 || !base || !current || !comparison ? (
        <div className="mt-5">
          <Card className="p-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div className="max-w-xl">
                <Badge variant="outline">Single scan</Badge>
                <h2 className="mt-3 text-xl font-semibold tracking-[-0.03em]">
                  One more scan unlocks the comparison.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {project.name} has {reports.length} report
                  {reports.length === 1 ? "" : "s"}. Scan the next build and save it to this
                  project to see score movement, regressions, and resolved findings side by
                  side.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild>
                    <Link href={`/scan?network=${project.network}`}>
                      <ScanLine className="size-4" aria-hidden="true" />
                      Scan the next build
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/app/projects">Open projects</Link>
                  </Button>
                </div>
              </div>
              {reports[0] ? (
                <div className="flex shrink-0 items-center gap-4 rounded-xl border border-border bg-surface/40 p-4">
                  <ScoreGauge
                    score={reports[0].score}
                    grade={reports[0].grade}
                    size={96}
                    strokeWidth={8}
                  />
                  <div>
                    <p className="text-sm font-medium">{reports[0].contractName}</p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      {formatDate(reports[0].createdAt)}
                    </p>
                    <div className="mt-2">
                      <ReadinessBadge grade={reports[0].grade} />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </Card>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="grid gap-3 lg:grid-cols-2">
            <ReportSnapshot label="Base" report={base} />
            <ReportSnapshot label="Current" report={current} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <DeltaCard
              label="Score change"
              value={`${comparison.scoreDelta > 0 ? "+" : ""}${comparison.scoreDelta}`}
              hint={`${comparison.baseGrade} → ${comparison.currentGrade}`}
              tone={
                comparison.scoreDelta > 0
                  ? "success"
                  : comparison.scoreDelta < 0
                    ? "danger"
                    : "default"
              }
              icon={
                comparison.scoreDelta > 0 ? (
                  <ArrowUp aria-hidden="true" />
                ) : comparison.scoreDelta < 0 ? (
                  <ArrowDown aria-hidden="true" />
                ) : (
                  <Minus aria-hidden="true" />
                )
              }
            />
            <DeltaCard
              label="Regressions"
              value={comparison.regressions.length}
              hint="Checks that got worse"
              tone={comparison.regressions.length > 0 ? "danger" : "success"}
              icon={<CircleAlert aria-hidden="true" />}
            />
            <DeltaCard
              label="Resolved"
              value={comparison.improvements.length}
              hint="Open findings that improved"
              tone={comparison.improvements.length > 0 ? "success" : "default"}
              icon={<CircleCheck aria-hidden="true" />}
            />
            <DeltaCard
              label="Still open"
              value={comparison.stillOpen.length}
              hint="Unchanged fail or warn"
              tone={comparison.stillOpen.length > 0 ? "warning" : "success"}
              icon={<TriangleAlert aria-hidden="true" />}
            />
          </div>

          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border bg-surface/40 py-3.5">
              <CardTitle className="text-sm">Category movement</CardTitle>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Base</TableHead>
                  <TableHead className="text-right">Current</TableHead>
                  <TableHead className="text-right">Change</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparison.categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="text-sm">{category.label}</TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {category.base === null ? "N/A" : category.base}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {category.current === null ? "N/A" : category.current}
                    </TableCell>
                    <TableCell className="text-right">
                      <DeltaValue value={category.delta} suffix=" pts" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">What changed</CardTitle>
              <p className="text-xs text-muted-foreground">
                Status transitions are computed from the sealed checks in each report.
              </p>
            </CardHeader>
            <CardContent className="space-y-5 pt-0">
              <ChangeSection
                title="Regressions"
                description="Checks that moved toward a worse status."
                changes={comparison.regressions}
                tone="danger"
                emptyMessage="No regressions between these reports."
              />
              <ChangeSection
                title="Resolved"
                description="Previously open checks that now pass or are informational."
                changes={comparison.improvements}
                tone="success"
                emptyMessage="No open findings were resolved in this comparison."
              />
              <ChangeSection
                title="Still open"
                description="Unchanged fail or warn checks that still need attention."
                changes={comparison.stillOpen}
                tone="warning"
                emptyMessage="No unchanged open findings."
              />
              {comparison.added.length > 0 ? (
                <ChangeSection
                  title="Added checks"
                  description="Checks present only in the current report."
                  changes={comparison.added}
                  tone="info"
                  emptyMessage=""
                />
              ) : null}
              {comparison.removed.length > 0 ? (
                <ChangeSection
                  title="Removed checks"
                  description="Checks present only in the base report. Confirm this is expected."
                  changes={comparison.removed}
                  tone="muted"
                  emptyMessage=""
                />
              ) : null}

              <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                <Layers className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                This is a report-level comparison, not a source diff or bytecode audit.
                Analyzer version changes can add or remove checks.
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function ReportSnapshot({ report, label }: { report: ReadinessReport; label: string }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between border-b border-border bg-surface/40 py-3">
        <div className="flex items-center gap-2">
          <Badge variant={label === "Current" ? "brand" : "outline"}>{label}</Badge>
          <span className="font-mono text-[10px] text-muted-foreground">
            {formatDate(report.createdAt)}
          </span>
        </div>
        <ReadinessBadge grade={report.grade} />
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <ScoreGauge score={report.score} grade={report.grade} size={96} strokeWidth={8} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{report.contractName}</p>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground">
              {report.network === "mainnet" ? "QIE Mainnet" : "QIE Testnet"} ·{" "}
              {report.checks.length} checks
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge variant="danger">{report.summary.high} high</Badge>
              <Badge variant="warning">{report.summary.medium} medium</Badge>
              <Badge variant="success">{report.summary.passed} passed</Badge>
            </div>
          </div>
        </div>
        <div className="mt-3 border-t border-border pt-2.5">
          <HashDisplay hash={report.reportHash} label="Hash" />
        </div>
      </CardContent>
    </Card>
  );
}

function DeltaCard({
  label,
  value,
  hint,
  tone,
  icon,
}: {
  label: string;
  value: string | number;
  hint: string;
  tone: "success" | "danger" | "warning" | "default";
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
          {label}
        </p>
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-md border border-border bg-surface [&_svg]:size-3.5",
            tone === "success" && "border-success/25 bg-success/8 text-success",
            tone === "danger" && "border-destructive/25 bg-destructive/8 text-destructive",
            tone === "warning" && "border-warning/25 bg-warning/8 text-warning",
            tone === "default" && "text-muted-foreground",
          )}
        >
          {icon}
        </span>
      </div>
      <p
        className={cn(
          "mt-2 text-2xl font-semibold tracking-[-0.04em] tabular-nums",
          tone === "success" && "text-success",
          tone === "danger" && "text-destructive",
          tone === "warning" && "text-warning",
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}

function DeltaValue({ value, suffix = "" }: { value: number | null; suffix?: string }) {
  if (value === null) return <span className="font-mono text-xs text-muted-foreground">—</span>;
  if (value === 0) {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
        <Minus className="size-3" aria-hidden="true" />0{suffix}
      </span>
    );
  }
  const positive = value > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono text-xs tabular-nums",
        positive ? "text-success" : "text-destructive",
      )}
    >
      {positive ? (
        <ArrowUp className="size-3" aria-hidden="true" />
      ) : (
        <ArrowDown className="size-3" aria-hidden="true" />
      )}
      {positive ? "+" : ""}
      {value}
      {suffix}
    </span>
  );
}

function ChangeSection({
  title,
  description,
  changes,
  tone,
  emptyMessage,
}: {
  title: string;
  description: string;
  changes: CheckChange[];
  tone: "danger" | "success" | "warning" | "info" | "muted";
  emptyMessage: string;
}) {
  if (changes.length === 0 && !emptyMessage) return null;

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold tracking-[-0.01em]">{title}</h3>
          <Badge
            variant={
              tone === "danger"
                ? "danger"
                : tone === "success"
                  ? "success"
                  : tone === "warning"
                    ? "warning"
                    : tone === "info"
                      ? "info"
                      : "muted"
            }
          >
            {changes.length}
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground">{description}</p>
      </div>

      {changes.length > 0 ? (
        <div className="mt-2.5 divide-y divide-border rounded-lg border border-border">
          {changes.map((change) => (
            <ChangeRow key={change.id} change={change} />
          ))}
        </div>
      ) : (
        <p className="mt-2.5 rounded-lg border border-dashed border-border bg-surface/40 px-3 py-2.5 text-xs text-muted-foreground">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}

function ChangeRow({ change }: { change: CheckChange }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">{change.title}</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">
          {change.category.replace("-", " ")}
        </p>
      </div>
      <SeverityBadge severity={change.severity} />
      <div className="flex items-center gap-1.5">
        <StateBadge state={change.from} />
        <ArrowRight className="size-3 text-muted-foreground" aria-hidden="true" />
        <StateBadge state={change.to} />
      </div>
    </div>
  );
}

function StateBadge({ state }: { state: CheckChange["from"] }) {
  if (state === "absent") return <Badge variant="outline">Absent</Badge>;
  return <StatusBadge status={state} />;
}

function CompareSkeleton() {
  return (
    <div className="container-page space-y-5 py-8 sm:py-10 lg:py-12">
      <Skeleton className="h-24 w-full" />
      <div className="grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full" />
        ))}
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
