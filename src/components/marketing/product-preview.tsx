"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCheck,
  Fingerprint,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CategoryBars } from "@/components/common/category-bars";
import { DemoBadge, ReadinessBadge, SeverityBadge } from "@/components/common/badges";
import { HashDisplay } from "@/components/common/hash-display";
import { ScoreGauge } from "@/components/common/score-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildDemoReport, DEMO_CONTRACT_SOURCE } from "@/lib/readiness/demo";
import { sealReport } from "@/lib/readiness/report";
import { SEVERITY_RANK, type ReadinessReport } from "@/lib/readiness/types";
import { cn } from "@/lib/utils";

export function ProductPreview() {
  const draft = useMemo(() => buildDemoReport(), []);
  const [report, setReport] = useState<ReadinessReport>(draft);
  const [sealing, setSealing] = useState(true);

  useEffect(() => {
    let active = true;
    sealReport(draft, DEMO_CONTRACT_SOURCE)
      .then((sealed) => {
        if (active) setReport(sealed);
      })
      .finally(() => {
        if (active) setSealing(false);
      });
    return () => {
      active = false;
    };
  }, [draft]);

  const findings = useMemo(
    () =>
      report.checks
        .filter((check) => check.status === "fail" || check.status === "warn")
        .sort(
          (left, right) =>
            SEVERITY_RANK[left.severity] - SEVERITY_RANK[right.severity],
        ),
    [report.checks],
  );

  return (
    <div className="relative">
      <div className="absolute -inset-x-6 -top-8 bottom-0 -z-10 rounded-[2rem] bg-brand/8 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_100px_-40px_rgba(0,0,0,0.55)]">
        <div className="flex h-10 items-center gap-3 border-b border-border bg-surface/80 px-3.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
          </div>
          <div className="mx-auto flex items-center gap-2 rounded-md border border-border bg-background/80 px-3 py-1 font-mono text-[10px] text-muted-foreground">
            <ScanLine className="size-3" aria-hidden="true" />
            ChainReady / readiness scan
          </div>
          <DemoBadge className="hidden sm:inline-flex" />
        </div>

        <div className="flex">
          <div className="hidden w-11 shrink-0 flex-col items-center gap-4 border-r border-border bg-surface/40 py-4 sm:flex">
            <span className="flex size-6 items-center justify-center rounded-md bg-brand text-brand-foreground">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
            </span>
            <span className="size-1 rounded-full bg-border" />
            <span className="size-1 rounded-full bg-border" />
            <span className="size-1 rounded-full bg-border" />
          </div>

          <div className="min-w-0 flex-1 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold tracking-[-0.02em]">PayrollVault.sol</h3>
                  <Badge variant="outline">QIE Testnet</Badge>
                </div>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  static-source · {report.sourceStats.lines} lines ·{" "}
                  {report.checks.length} signals
                </p>
              </div>
              <ReadinessBadge grade={report.grade} />
            </div>

            <Tabs defaultValue="overview" className="mt-4">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="findings">Findings</TabsTrigger>
                <TabsTrigger value="integrity">Integrity</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-4">
                <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
                  <div className="flex items-center gap-4 sm:block">
                    <ScoreGauge score={report.score} grade={report.grade} size={112} strokeWidth={8} />
                    <div className="sm:mt-2 sm:text-center">
                      <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                        Static readiness
                      </p>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <CategoryBars categories={report.categories.slice(0, 4)} compact />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <PreviewStat label="High" value={report.summary.high} tone="danger" />
                  <PreviewStat label="Medium" value={report.summary.medium} tone="warning" />
                  <PreviewStat label="Passed" value={report.summary.passed} tone="success" />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-surface/50 px-3 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Sparkles className="size-3.5 text-brand-strong dark:text-brand" aria-hidden="true" />
                    4 high-impact signals need review
                  </div>
                  <Link
                    href="/scan"
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                  >
                    Open scanner
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </TabsContent>

              <TabsContent value="findings" className="mt-4 space-y-2">
                {findings.slice(0, 3).map((finding) => (
                  <div
                    key={finding.id}
                    className="flex items-start gap-2.5 rounded-lg border border-border bg-surface/40 px-3 py-2.5"
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-1.5 shrink-0 rounded-full",
                        finding.severity === "high" || finding.severity === "critical"
                          ? "bg-destructive"
                          : finding.severity === "medium"
                            ? "bg-warning"
                            : "bg-info",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-xs font-medium">{finding.title}</p>
                        <SeverityBadge severity={finding.severity} />
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        {finding.summary}
                      </p>
                    </div>
                    {finding.evidence ? (
                      <span className="shrink-0 font-mono text-[9px] text-muted-foreground">
                        L{finding.evidence.line}
                      </span>
                    ) : null}
                  </div>
                ))}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-muted-foreground">
                    Showing 3 of {findings.length} review signals
                  </span>
                  <Button asChild variant="link" size="sm" className="h-auto px-0 text-[11px]">
                    <Link href="/scan">Run your own scan</Link>
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="integrity" className="mt-4">
                <div className="rounded-xl border border-border bg-surface/40 p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-lg border border-brand/25 bg-brand/10 text-brand-strong dark:text-brand">
                      <Fingerprint className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-medium">Tamper-evident report</p>
                      <p className="text-[10px] text-muted-foreground">
                        SHA-256 computed in this browser
                      </p>
                    </div>
                    <Badge variant="success" className="ml-auto">
                      <CheckCheck className="size-3" />
                      Sealed
                    </Badge>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <p className="mb-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                        Report fingerprint
                      </p>
                      {sealing ? (
                        <Skeleton className="h-5 w-56" />
                      ) : (
                        <HashDisplay hash={report.reportHash} />
                      )}
                    </div>
                    <div>
                      <p className="mb-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                        Source fingerprint
                      </p>
                      {sealing ? (
                        <Skeleton className="h-5 w-56" />
                      ) : (
                        <HashDisplay hash={report.sourceHash} />
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-2 border-t border-border pt-3 text-[10px] leading-relaxed text-muted-foreground">
                    <LockKeyhole className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                    Integrity proves the report has not changed since sealing. It is not an
                    on-chain attestation or a security audit.
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <div className="absolute -top-5 -right-3 hidden animate-float items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 shadow-xl md:flex">
        <span className="flex size-6 items-center justify-center rounded-md bg-brand/15 text-brand-strong dark:text-brand">
          <Fingerprint className="size-3.5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[10px] font-medium">SHA-256 sealed</p>
          <p className="font-mono text-[9px] text-muted-foreground">tamper-evident</p>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 shadow-xl md:flex">
        <span className="flex size-6 items-center justify-center rounded-md bg-brand/15 text-brand-strong dark:text-brand">
          <LockKeyhole className="size-3.5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[10px] font-medium">Source stays local</p>
          <p className="font-mono text-[9px] text-muted-foreground">never uploaded</p>
        </div>
      </div>
    </div>
  );
}

function PreviewStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "danger" | "warning" | "success";
}) {
  return (
    <div className="rounded-lg border border-border bg-surface/40 px-3 py-2">
      <p className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          "mt-0.5 text-lg font-semibold tabular-nums",
          tone === "danger" && "text-destructive",
          tone === "warning" && "text-warning",
          tone === "success" && "text-success",
        )}
      >
        {value}
      </p>
    </div>
  );
}
