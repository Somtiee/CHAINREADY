"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  FileJson2,
  Fingerprint,
  FlaskConical,
  LoaderCircle,
  ScanLine,
  ShieldCheck,
  ShieldQuestion,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { HashDisplay } from "@/components/common/hash-display";
import { ReadinessBadge } from "@/components/common/badges";
import { ScoreGauge } from "@/components/common/score-gauge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { buildDemoReport, DEMO_CONTRACT_SOURCE } from "@/lib/readiness/demo";
import {
  clearVerificationHandoff,
  readVerificationHandoff,
} from "@/lib/readiness/handoff";
import {
  sealReport,
  verifyReportPayload,
  type VerificationCheck,
  type VerificationResult,
} from "@/lib/readiness/report";
import { getErrorMessage, formatDateTime, cn } from "@/lib/utils";

const MAX_REPORT_BYTES = 1_000_000;

export function VerifyWorkspace({ autoLoad = false }: { autoLoad?: boolean }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [handoffLoaded, setHandoffLoaded] = useState(false);

  useEffect(() => {
    if (!autoLoad) return;
    const handoff = readVerificationHandoff();
    if (!handoff) return;
    // This one-time read must happen after hydration: sessionStorage is not
    // available during server rendering, so a lazy initializer would mismatch.
    /* eslint-disable react-hooks/set-state-in-effect */
    setInput(handoff);
    setHandoffLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    clearVerificationHandoff();
  }, [autoLoad]);

  async function handleVerify() {
    setError(null);
    if (!input.trim()) {
      setError("Paste a ChainReady report JSON or open a report file first.");
      return;
    }

    setVerifying(true);
    try {
      const verification = await verifyReportPayload(input);
      setResult(verification);
    } catch (verifyError) {
      setError(getErrorMessage(verifyError, "Verification could not be completed."));
      setResult(null);
    } finally {
      setVerifying(false);
    }
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (file.size > MAX_REPORT_BYTES) {
      setError("That report file is too large. ChainReady reports are normally under 1 MB.");
      return;
    }
    try {
      const text = await file.text();
      setInput(text);
      setResult(null);
      setHandoffLoaded(false);
    } catch (readError) {
      setError(getErrorMessage(readError, "Could not read that file."));
    }
  }

  async function loadSampleReport() {
    setError(null);
    setLoadingSample(true);
    try {
      const sealed = await sealReport(buildDemoReport(), DEMO_CONTRACT_SOURCE);
      setInput(JSON.stringify(sealed, null, 2));
      setResult(null);
      setHandoffLoaded(false);
    } catch (sampleError) {
      setError(getErrorMessage(sampleError, "Could not build the sample report."));
    } finally {
      setLoadingSample(false);
    }
  }

  function clearAll() {
    setInput("");
    setResult(null);
    setError(null);
    setHandoffLoaded(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/50 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-brand-strong dark:text-brand">
                <FileJson2 className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold tracking-[-0.01em]">Report JSON</p>
                <p className="font-mono text-[10px] text-muted-foreground">
                  schema v1.0 · SHA-256
                </p>
              </div>
            </div>
            <Badge variant="outline">
              <ShieldCheck className="size-3" />
              Offline check
            </Badge>
          </div>

          <CardContent className="space-y-4 p-5">
            {handoffLoaded ? (
              <div className="flex items-start gap-2.5 rounded-lg border border-brand/25 bg-brand/8 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                <ScanLine
                  className="mt-0.5 size-3.5 shrink-0 text-brand-strong dark:text-brand"
                  aria-hidden="true"
                />
                <span>
                  <span className="font-medium text-foreground">Loaded from your last scan.</span>{" "}
                  The report is in this tab only. It was not uploaded anywhere.
                </span>
              </div>
            ) : null}

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="report-json"
                  className="text-sm font-medium leading-none"
                >
                  Paste a sealed report
                </label>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {input.length.toLocaleString("en-US")} chars
                </span>
              </div>
              <Textarea
                id="report-json"
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setHandoffLoaded(false);
                }}
                placeholder={`{\n  "schemaVersion": "1.0",\n  "reportHash": "…",\n  "checks": […]\n}`}
                spellCheck={false}
                className="mt-2 min-h-[360px] resize-y font-mono text-[11.5px] leading-5"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-3.5" aria-hidden="true" />
                Open report file
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="sr-only"
                aria-label="Open a ChainReady report JSON file"
                onChange={(event) => {
                  void handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={loadSampleReport}
                disabled={loadingSample}
              >
                {loadingSample ? (
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <FlaskConical className="size-3.5" aria-hidden="true" />
                )}
                Load sample report
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearAll}
                disabled={!input}
                className="ml-auto text-muted-foreground"
              >
                Clear
              </Button>
            </div>

            {error ? (
              <Alert variant="danger">
                <CircleAlert aria-hidden="true" />
                <div>
                  <AlertTitle>Verification error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </div>
              </Alert>
            ) : null}

            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handleVerify}
              disabled={verifying}
            >
              {verifying ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Fingerprint className="size-4" aria-hidden="true" />
              )}
              {verifying ? "Recomputing fingerprint…" : "Verify report"}
            </Button>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Verification recomputes the SHA-256 fingerprint and score from the report
              contents. Nothing is sent to a server.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:sticky lg:top-24">
          {result ? (
            <VerificationResultPanel result={result} />
          ) : (
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border bg-surface/50 py-3.5">
                <CardTitle className="text-sm">Verification result</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-surface/40 px-6 py-10 text-center">
                  <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
                    <ShieldQuestion className="size-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 text-base font-semibold tracking-[-0.02em]">
                    Nothing verified yet
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Paste a report from a ChainReady scan, or load the sample to see how a
                    sealed report is checked.
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-border pt-4">
                  {[
                    "Report schema and required fields",
                    "SHA-256 fingerprint over canonical contents",
                    "Score, grade, summary, and category recomputation",
                    "Creation timestamp and analyzer metadata",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                    >
                      <CircleCheck
                        className="mt-0.5 size-3.5 shrink-0 text-brand-strong dark:text-brand"
                        aria-hidden="true"
                      />
                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-start gap-2 rounded-lg border border-warning/25 bg-warning/8 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
                  A valid fingerprint proves the file has not changed. It does not prove who
                  created it. A separately published Release Passport can prove that a
                  publisher committed to the same canonical hash on QIE.
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <section className="mt-10" aria-labelledby="verify-scope-heading">
        <p className="eyebrow">Integrity model</p>
        <h2 id="verify-scope-heading" className="mt-2 text-2xl font-semibold tracking-[-0.035em]">
          What a passing check means
        </h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            {
              title: "Internal consistency",
              body: "The declared hash matches the canonical report contents. Change one field and verification fails.",
            },
            {
              title: "Recomputable score",
              body: "The score, grade, summary, and category totals must match what the reported checks produce.",
            },
            {
              title: "Explicit limits",
              body: "File verification alone has no wallet signature, on-chain anchor, or proof of authorship. Release Passport verification is a separate flow.",
            },
          ].map((item, index) => (
            <div key={item.title} className="rounded-xl border border-border bg-card p-5">
              <span className="font-mono text-[10px] text-brand-strong dark:text-brand">
                0{index + 1}
              </span>
              <h3 className="mt-2 text-sm font-semibold tracking-[-0.01em]">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          Need a report to test?{" "}
          <Link href="/scan" className="font-medium text-foreground underline underline-offset-4">
            Run a scan
          </Link>{" "}
          and use “Verify this report”, or load the sample report above.
        </p>
      </section>
    </div>
  );
}

function VerificationResultPanel({ result }: { result: VerificationResult }) {
  const status = result.ok ? (result.checks.some((check) => check.status === "warn") ? "warn" : "pass") : "fail";

  return (
    <Card className="overflow-hidden">
      <div
        className={cn(
          "border-b px-5 py-4",
          status === "pass" && "border-success/25 bg-success/8",
          status === "warn" && "border-warning/25 bg-warning/8",
          status === "fail" && "border-destructive/25 bg-destructive/8",
        )}
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg border",
              status === "pass" && "border-success/30 bg-success/10 text-success",
              status === "warn" && "border-warning/30 bg-warning/10 text-warning",
              status === "fail" && "border-destructive/30 bg-destructive/10 text-destructive",
            )}
          >
            {status === "pass" ? (
              <ShieldCheck className="size-[18px]" aria-hidden="true" />
            ) : status === "warn" ? (
              <TriangleAlert className="size-[18px]" aria-hidden="true" />
            ) : (
              <CircleX className="size-[18px]" aria-hidden="true" />
            )}
          </span>
          <div>
            <h2 className="text-base font-semibold tracking-[-0.02em]">
              {status === "pass"
                ? "Integrity verified"
                : status === "warn"
                  ? "Verified with a scope note"
                  : "Verification failed"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {status === "pass"
                ? "The report matches its fingerprint and recomputes cleanly."
                : status === "warn"
                  ? "The report is internally consistent, but it is not an authenticity proof."
                  : "At least one integrity check failed. Do not trust this report as-is."}
            </p>
          </div>
        </div>
      </div>

      <CardContent className="space-y-5 p-5">
        <div>
          <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
            Checks
          </p>
          <div className="mt-2.5 space-y-2">
            {result.checks.map((check) => (
              <VerificationCheckRow key={check.id} check={check} />
            ))}
          </div>
        </div>

        {result.report ? (
          <>
            <div className="rounded-xl border border-border bg-surface/40 p-4">
              <div className="flex flex-wrap items-center gap-4">
                <ScoreGauge
                  score={result.report.score}
                  grade={result.report.grade}
                  size={104}
                  strokeWidth={8}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{result.report.contractName}</p>
                  <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                    {result.report.network === "mainnet" ? "QIE Mainnet" : "QIE Testnet"} ·{" "}
                    {result.report.summary.total} checks
                  </p>
                  <div className="mt-2">
                    <ReadinessBadge grade={result.report.grade} />
                  </div>
                </div>
              </div>
              <dl className="mt-4 space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
                    Created
                  </dt>
                  <dd className="text-xs text-foreground/80">
                    {formatDateTime(result.report.createdAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
                    Analyzer
                  </dt>
                  <dd className="text-xs text-foreground/80">
                    {result.report.analyzer.name} v{result.report.analyzer.version}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-surface/40 p-3">
              <HashDisplay hash={result.declaredHash ?? ""} label="Declared" emptyLabel="Missing" />
              <HashDisplay hash={result.computedHash ?? ""} label="Computed" emptyLabel="Missing" />
            </div>
          </>
        ) : null}

        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          <ShieldQuestion className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          File integrity is not authorship. Use the separate Release Passport verifier to
          compare a canonical report hash with a configured QIE registry commitment.
        </div>
      </CardContent>
    </Card>
  );
}

function VerificationCheckRow({ check }: { check: VerificationCheck }) {
  const Icon =
    check.status === "pass" ? CircleCheck : check.status === "warn" ? TriangleAlert : CircleX;
  const color =
    check.status === "pass"
      ? "text-success"
      : check.status === "warn"
        ? "text-warning"
        : "text-destructive";

  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-border bg-background/60 px-3 py-2.5">
      <Icon className={cn("mt-0.5 size-3.5 shrink-0", color)} aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-xs font-medium">{check.label}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{check.detail}</p>
      </div>
    </div>
  );
}
