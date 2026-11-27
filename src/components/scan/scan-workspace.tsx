"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookmarkPlus,
  CircleAlert,
  Download,
  FileCode2,
  FileSearch,
  Fingerprint,
  FlaskConical,
  LoaderCircle,
  ScanLine,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { CategoryBars } from "@/components/common/category-bars";
import {
  DemoBadge,
  LocalBadge,
  ReadinessBadge,
} from "@/components/common/badges";
import { EmptyState } from "@/components/common/empty-state";
import { FindingCard } from "@/components/common/finding-card";
import { HashDisplay } from "@/components/common/hash-display";
import { ScoreGauge } from "@/components/common/score-gauge";
import { SaveReportDialog } from "@/components/scan/save-report-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { QIE_NETWORK_LIST, type QieNetworkId } from "@/lib/qie";
import { analyzeSource } from "@/lib/readiness/analyze";
import { DEMO_CONTRACT_NAME, DEMO_CONTRACT_SOURCE } from "@/lib/readiness/demo";
import { stashReportForVerification } from "@/lib/readiness/handoff";
import { sealReport } from "@/lib/readiness/report";
import {
  CHECK_CATEGORIES,
  GRADE_META,
  SEVERITY_RANK,
  type CheckCategory,
  type ReadinessCheck,
  type ReadinessReport,
} from "@/lib/readiness/types";
import type { Project } from "@/lib/workspace/types";
import { cn, downloadJson, formatDateTime, getErrorMessage, pluralize } from "@/lib/utils";

const MAX_SOURCE_CHARS = 200_000;
const MAX_FILE_BYTES = 400_000;

type StatusFilter = "review" | "all" | "pass" | "info";

const STATUS_ORDER: Record<ReadinessCheck["status"], number> = {
  fail: 0,
  warn: 1,
  info: 2,
  pass: 3,
};

const CATEGORY_ORDER: Record<CheckCategory, number> = {
  security: 0,
  access: 1,
  deployment: 2,
  upgradeability: 3,
  "code-quality": 4,
};

export function ScanWorkspace({ initialNetwork = "testnet" }: { initialNetwork?: QieNetworkId }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [source, setSource] = useState("");
  const [contractName, setContractName] = useState("Contract.sol");
  const [network, setNetwork] = useState<QieNetworkId>(initialNetwork);
  const [report, setReport] = useState<ReadinessReport | null>(null);
  const [scannedInput, setScannedInput] = useState<{
    source: string;
    contractName: string;
    network: QieNetworkId;
  } | null>(null);
  const [phase, setPhase] = useState<"idle" | "analyzing" | "ready">("idle");
  const [error, setError] = useState<string | null>(null);
  const [sampleLoaded, setSampleLoaded] = useState(false);
  const [savedProject, setSavedProject] = useState<Project | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("review");
  const [categoryFilter, setCategoryFilter] = useState<CheckCategory | "all">("all");

  const lineCount = useMemo(() => (source ? source.split(/\r\n|\r|\n/).length : 0), [source]);
  const isStale = Boolean(
    report &&
      scannedInput &&
      (source !== scannedInput.source ||
        contractName !== scannedInput.contractName ||
        network !== scannedInput.network),
  );

  const counts = useMemo(() => {
    const checks = report?.checks ?? [];
    return {
      review: checks.filter((check) => check.status === "fail" || check.status === "warn")
        .length,
      all: checks.length,
      pass: checks.filter((check) => check.status === "pass").length,
      info: checks.filter((check) => check.status === "info").length,
    };
  }, [report]);

  const visibleChecks = useMemo(() => {
    if (!report) return [];
    return report.checks
      .filter((check) => {
        if (statusFilter === "review" && check.status !== "fail" && check.status !== "warn") {
          return false;
        }
        if (statusFilter === "pass" && check.status !== "pass") return false;
        if (statusFilter === "info" && check.status !== "info") return false;
        if (categoryFilter !== "all" && check.category !== categoryFilter) return false;
        return true;
      })
      .sort(
        (left, right) =>
          STATUS_ORDER[left.status] - STATUS_ORDER[right.status] ||
          SEVERITY_RANK[left.severity] - SEVERITY_RANK[right.severity] ||
          CATEGORY_ORDER[left.category] - CATEGORY_ORDER[right.category] ||
          left.title.localeCompare(right.title),
      );
  }, [report, statusFilter, categoryFilter]);

  function loadSample() {
    setSource(DEMO_CONTRACT_SOURCE);
    setContractName(DEMO_CONTRACT_NAME);
    setNetwork("testnet");
    setSampleLoaded(true);
    setError(null);
    setPhase(report ? "ready" : "idle");
  }

  function clearAll() {
    setSource("");
    setContractName("Contract.sol");
    setNetwork(initialNetwork);
    setReport(null);
    setScannedInput(null);
    setSavedProject(null);
    setSampleLoaded(false);
    setError(null);
    setPhase("idle");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (file.size > MAX_FILE_BYTES) {
      setError("That file is too large for the Phase 1 scanner. Use a source file under 400 KB.");
      return;
    }
    try {
      const text = await file.text();
      if (!text.trim()) {
        setError("That file is empty.");
        return;
      }
      setSource(text);
      setContractName(file.name || "Contract.sol");
      setSampleLoaded(false);
    } catch (readError) {
      setError(getErrorMessage(readError, "Could not read that file."));
    }
  }

  async function handleAnalyze() {
    setError(null);
    setSavedProject(null);

    if (!source.trim()) {
      setError("Paste Solidity source, open a .sol file, or load the sample contract first.");
      return;
    }
    if (source.length < 30) {
      setError("This source is too short to analyze. Paste the complete contract source.");
      return;
    }
    if (source.length > MAX_SOURCE_CHARS) {
      setError("Source is limited to 200,000 characters in Phase 1. Split large files.");
      return;
    }

    setPhase("analyzing");

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 320));
      const draft = analyzeSource(source, { network, contractName });
      const sealed = await sealReport(draft, source);
      setReport(sealed);
      setScannedInput({ source, contractName, network });
      setStatusFilter("review");
      setCategoryFilter("all");
      setPhase("ready");

      if (window.matchMedia("(max-width: 1023px)").matches) {
        window.setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }
    } catch (analyzeError) {
      setPhase(report ? "ready" : "idle");
      setError(
        getErrorMessage(
          analyzeError,
          "The scan could not be completed. Check the source and try again.",
        ),
      );
    }
  }

  function handleDownload() {
    if (!report) return;
    const slug = report.contractName.replace(/\.sol$/i, "").replace(/[^a-z0-9-]+/gi, "-").toLowerCase();
    downloadJson(`chainready-${slug || "report"}-${report.id.slice(-8)}.json`, report);
  }

  function handleVerify() {
    if (!report) return;
    stashReportForVerification(report);
    router.push("/verify?from=scan");
  }

  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <div className="grid items-start gap-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/50 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-brand-strong dark:text-brand">
                <FileCode2 className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold tracking-[-0.01em]">Source input</p>
                <p className="font-mono text-[10px] text-muted-foreground">
                  static-source · Phase 1
                </p>
              </div>
            </div>
            <LocalBadge />
          </div>

          <CardContent className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-[1fr_190px]">
              <div className="space-y-2">
                <Label htmlFor="contract-name">Contract name</Label>
                <Input
                  id="contract-name"
                  value={contractName}
                  onChange={(event) => setContractName(event.target.value)}
                  placeholder="MyContract.sol"
                  maxLength={96}
                  autoComplete="off"
                  spellCheck={false}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="network">Target network</Label>
                <Select
                  value={network}
                  onValueChange={(value) => setNetwork(value as QieNetworkId)}
                >
                  <SelectTrigger id="network" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {QIE_NETWORK_LIST.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} · {item.chainId}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <Label htmlFor="source">Solidity source</Label>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {lineCount} lines · {source.length.toLocaleString("en-US")} chars
                </span>
              </div>
              <Textarea
                id="source"
                value={source}
                onChange={(event) => {
                  setSource(event.target.value);
                  if (event.target.value !== DEMO_CONTRACT_SOURCE) setSampleLoaded(false);
                }}
                placeholder={`// SPDX-License-Identifier: MIT\npragma solidity ^0.8.24;\n\ncontract MyContract {\n    // Paste your contract here\n}`}
                spellCheck={false}
                maxLength={MAX_SOURCE_CHARS}
                className="mt-2 min-h-[360px] resize-y font-mono text-[12.5px] leading-6"
                aria-describedby="source-help"
              />
              <p id="source-help" className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Analyzed in this browser. Source is not uploaded or included in the saved
                report.
              </p>
            </div>

            {sampleLoaded ? (
              <div className="flex items-start gap-2.5 rounded-lg border border-brand/25 bg-brand/8 px-3 py-2.5">
                <FlaskConical
                  className="mt-0.5 size-3.5 shrink-0 text-brand-strong dark:text-brand"
                  aria-hidden="true"
                />
                <div className="text-xs leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">Sample source loaded.</span>{" "}
                  The demo contract is intentionally flawed. The scan is real, but the
                  contract is illustrative.
                </div>
                <DemoBadge className="ml-auto hidden sm:inline-flex" />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={loadSample}>
                <FlaskConical className="size-3.5" aria-hidden="true" />
                Load sample
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-3.5" aria-hidden="true" />
                Open .sol file
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".sol,.txt,text/plain"
                className="sr-only"
                aria-label="Open a Solidity source file"
                onChange={(event) => {
                  void handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearAll}
                disabled={!source && !report}
                className="text-muted-foreground"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Clear
              </Button>
            </div>

            {isStale ? (
              <Alert variant="warning">
                <TriangleAlert aria-hidden="true" />
                <div>
                  <AlertTitle>Input changed since this scan</AlertTitle>
                  <AlertDescription>
                    The report on the right reflects the previous source or network. Run the
                    scan again before saving or sharing it.
                  </AlertDescription>
                </div>
              </Alert>
            ) : null}

            {error ? (
              <Alert variant="danger">
                <CircleAlert aria-hidden="true" />
                <div>
                  <AlertTitle>Scan not started</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </div>
              </Alert>
            ) : null}

            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handleAnalyze}
              disabled={phase === "analyzing"}
            >
              {phase === "analyzing" ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <ScanLine className="size-4" aria-hidden="true" />
              )}
              {phase === "analyzing" ? "Analyzing and sealing…" : "Analyze source"}
            </Button>
          </CardContent>
        </Card>

        <div ref={resultRef} className="scroll-mt-24 lg:sticky lg:top-24">
          {report ? (
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border bg-surface/50 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-sm">Latest report</CardTitle>
                  <div className="flex items-center gap-1.5">
                    {sampleLoaded ? <DemoBadge /> : null}
                    <ReadinessBadge grade={report.grade} />
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 p-5">
                <div className="flex flex-wrap items-center gap-5">
                  <ScoreGauge score={report.score} grade={report.grade} size={124} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold tracking-[-0.01em]">
                      {report.contractName}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      {report.network === "mainnet" ? "QIE Mainnet" : "QIE Testnet"} ·{" "}
                      {report.checks.length} checks
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {GRADE_META[report.grade].description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <ReportStat label="Critical" value={report.summary.critical} tone="critical" />
                  <ReportStat label="High" value={report.summary.high} tone="danger" />
                  <ReportStat label="Medium" value={report.summary.medium} tone="warning" />
                  <ReportStat label="Passed" value={report.summary.passed} tone="success" />
                </div>

                <div>
                  <p className="mb-2.5 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                    Category breakdown
                  </p>
                  <CategoryBars categories={report.categories} compact />
                </div>

                <div className="space-y-2 rounded-lg border border-border bg-surface/40 p-3">
                  <HashDisplay hash={report.reportHash} label="Report" />
                  <HashDisplay hash={report.sourceHash} label="Source" />
                  <p className="border-t border-border pt-2 text-[10px] leading-relaxed text-muted-foreground">
                    Sealed {formatDateTime(report.createdAt)}. SHA-256 proves internal
                    consistency, not authenticity or deployment safety.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button type="button" onClick={() => setSaveOpen(true)}>
                    <BookmarkPlus className="size-4" aria-hidden="true" />
                    {savedProject ? "Save again" : "Save to project"}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleDownload}>
                    <Download className="size-4" aria-hidden="true" />
                    Download
                  </Button>
                </div>
                <Button type="button" variant="ghost" className="w-full" onClick={handleVerify}>
                  <Fingerprint className="size-4" aria-hidden="true" />
                  Verify this report
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>

                {savedProject ? (
                  <p className="rounded-lg border border-success/25 bg-success/8 px-3 py-2 text-xs text-success">
                    Saved to {savedProject.name}.{" "}
                    <Link href="/app/projects" className="font-medium underline underline-offset-2">
                      Open projects
                    </Link>
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border bg-surface/50 py-3.5">
                <CardTitle className="text-sm">Report preview</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <EmptyState
                  icon={<FileSearch aria-hidden="true" />}
                  title={phase === "analyzing" ? "Analyzing source…" : "No scan yet"}
                  description={
                    phase === "analyzing"
                      ? "Running static checks and computing the SHA-256 fingerprints in your browser."
                      : "Add Solidity source and run a scan. A sealed report will appear here with a score, category breakdown, and line-level findings."
                  }
                  className="border-0 bg-transparent px-2 py-6"
                />
                {phase === "analyzing" ? (
                  <div className="space-y-2.5">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                ) : (
                  <ul className="mt-2 space-y-2.5 border-t border-border pt-4">
                    {[
                      "Weighted score across five categories",
                      "Line-level evidence for each signal",
                      "SHA-256 report and source fingerprints",
                      "Downloadable JSON you can verify offline",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                      >
                        <ShieldCheck
                          className="mt-0.5 size-3.5 shrink-0 text-brand-strong dark:text-brand"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {report ? (
        <section className="mt-10" aria-labelledby="findings-heading">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Checks</p>
              <h2 id="findings-heading" className="mt-2 text-2xl font-semibold tracking-[-0.035em]">
                Every signal, with evidence
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {pluralize(report.checks.length, "check")} evaluated against this source.
                Failed and warned checks are shown first.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={categoryFilter}
                onValueChange={(value) =>
                  setCategoryFilter(value as CheckCategory | "all")
                }
              >
                <SelectTrigger size="sm" className="w-[190px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {Object.entries(CHECK_CATEGORIES).map(([id, meta]) => (
                    <SelectItem key={id} value={id}>
                      {meta.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Tabs
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as StatusFilter)}
            className="mt-5"
          >
            <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
              <TabsTrigger value="review">Needs review · {counts.review}</TabsTrigger>
              <TabsTrigger value="all">All · {counts.all}</TabsTrigger>
              <TabsTrigger value="pass">Passed · {counts.pass}</TabsTrigger>
              <TabsTrigger value="info">Notes · {counts.info}</TabsTrigger>
            </TabsList>
          </Tabs>

          {visibleChecks.length > 0 ? (
            <div className="mt-4 space-y-3">
              {visibleChecks.map((check) => (
                <FindingCard key={check.id} check={check} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-border bg-surface/40 px-6 py-10 text-center">
              <p className="text-sm font-medium">No checks in this view</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try another status or category filter.
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface/40 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
              Static review only. Not a security audit or a deployment guarantee.
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Analyzer {report.analyzer.version}</Badge>
              <Badge variant="outline">{report.analyzer.mode}</Badge>
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-10" aria-labelledby="scope-heading">
          <p className="eyebrow">Phase 1 scope</p>
          <h2 id="scope-heading" className="mt-2 text-2xl font-semibold tracking-[-0.035em]">
            What the scanner looks for
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(CHECK_CATEGORIES).map(([id, meta]) => (
              <div key={id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{meta.label}</p>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {meta.weight}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {meta.description}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-border bg-surface/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            The analyzer is heuristic and regex-based. It strips comments before matching,
            but it does not compile, execute, or symbolically evaluate the contract. Always
            pair it with tests and a human review.
          </div>
        </section>
      )}

      {report ? (
        <SaveReportDialog
          open={saveOpen}
          onOpenChange={setSaveOpen}
          report={report}
          onSaved={setSavedProject}
        />
      ) : null}
    </div>
  );
}

function ReportStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "critical" | "danger" | "warning" | "success";
}) {
  return (
    <div className="rounded-lg border border-border bg-surface/40 px-2.5 py-2">
      <p className="font-mono text-[8.5px] tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          "mt-0.5 text-lg font-semibold tabular-nums",
          tone === "critical" && "text-critical",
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

export function ScanWorkspaceSkeleton() {
  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <div className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
        <div className="rounded-xl border border-border bg-card p-5">
          <Skeleton className="h-5 w-36" />
          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_190px]">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="mt-4 h-[360px] w-full" />
          <Skeleton className="mt-4 h-12 w-full" />
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <Skeleton className="h-5 w-32" />
          <div className="mt-6 flex items-center gap-5">
            <Skeleton className="size-28 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-3 w-full" />
            </div>
          </div>
          <Skeleton className="mt-6 h-24 w-full" />
          <Skeleton className="mt-4 h-10 w-full" />
        </div>
      </div>
    </div>
  );
}
