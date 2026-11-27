"use client";

import { useState } from "react";
import { ArrowRight, Download, FileUp, LoaderCircle, Radar, ScanSearch, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { compareDrift, snapshotFromReport, type DriftComparison, type DriftSnapshot } from "@/lib/drift/compare";
import type { QieNetworkId } from "@/lib/qie";
import { downloadJson } from "@/lib/utils";

export function DriftGuardWorkspace() {
  const [previous, setPrevious] = useState<DriftSnapshot | null>(null);
  const [current, setCurrent] = useState<DriftSnapshot | null>(null);
  const [comparison, setComparison] = useState<DriftComparison | null>(null);
  const [network, setNetwork] = useState<QieNetworkId>("testnet");
  const [address, setAddress] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadReport(file: File | undefined, target: "previous" | "current") {
    if (!file) return;
    if (file.size > 2_000_000) { setError("Reports are limited to 2 MB."); return; }
    try {
      const snapshot = snapshotFromReport(JSON.parse(await file.text()));
      if (target === "previous") setPrevious(snapshot); else setCurrent(snapshot);
      setComparison(null); setError(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not read the report."); }
  }

  async function scanCurrent() {
    setScanning(true); setError(null);
    try {
      const response = await fetch("/api/contract/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ network, address }) });
      const body = await response.json(); if (!response.ok) throw new Error(body.error || "The QIE scan failed.");
      setCurrent(snapshotFromReport(body)); setComparison(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The QIE scan failed."); }
    finally { setScanning(false); }
  }

  function runComparison() { if (previous && current) setComparison(compareDrift(previous, current)); }
  function exportComparison() { if (!comparison) return; downloadJson(`chainready-drift-${Date.now()}.json`, comparison); }

  return <section className="container-page py-8 sm:py-10" aria-labelledby="driftguard-title">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="eyebrow">DriftGuard</p><h2 id="driftguard-title" className="mt-2 text-2xl font-semibold tracking-[-0.035em]">Compare deployment evidence, not assumptions.</h2><p className="mt-1.5 max-w-3xl text-sm text-muted-foreground">Upload previous and current ChainReady reports, or upload a baseline and run a fresh read-only QIE scan. Missing evidence remains unavailable.</p></div><Badge variant="outline"><Radar className="size-3"/>Manual · free</Badge></div>
    <div className="mt-5 grid gap-4 lg:grid-cols-2"><ReportInput label="Previous state" snapshot={previous} inputId="drift-previous" onFile={(file) => void loadReport(file, "previous")}/><Card><CardHeader><CardTitle className="text-sm">Current state</CardTitle></CardHeader><CardContent className="space-y-4"><ReportFileInput inputId="drift-current" onFile={(file) => void loadReport(file, "current")}/><div className="flex items-center gap-3 text-[10px] uppercase tracking-wide text-muted-foreground"><span className="h-px flex-1 bg-border"/>or scan QIE now<span className="h-px flex-1 bg-border"/></div><div className="grid gap-3 sm:grid-cols-[160px_1fr]"><Select value={network} onValueChange={(value) => setNetwork(value as QieNetworkId)}><SelectTrigger aria-label="Current QIE network"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="testnet">QIE Testnet</SelectItem><SelectItem value="mainnet">QIE Mainnet</SelectItem></SelectContent></Select><Input value={address} onChange={(event) => setAddress(event.target.value)} placeholder="0x contract address" className="font-mono text-xs" maxLength={64}/></div><Button variant="outline" className="w-full" onClick={() => void scanCurrent()} disabled={scanning || !address.trim()}>{scanning ? <LoaderCircle className="animate-spin"/> : <ScanSearch/>}Run current read-only scan</Button>{current ? <SnapshotSummary snapshot={current}/> : null}</CardContent></Card></div>
    {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}<div className="mt-4 flex flex-wrap gap-2"><Button onClick={runComparison} disabled={!previous || !current}><ArrowRight/>Compare states</Button>{comparison ? <Button variant="outline" onClick={exportComparison}><Download/>Export comparison JSON</Button> : null}</div>
    {comparison ? <ComparisonResults comparison={comparison}/> : null}
  </section>;
}

function ReportInput({ label, snapshot, inputId, onFile }: { label: string; snapshot: DriftSnapshot | null; inputId: string; onFile: (file: File | undefined) => void }) { return <Card><CardHeader><CardTitle className="text-sm">{label}</CardTitle></CardHeader><CardContent className="space-y-4"><ReportFileInput inputId={inputId} onFile={onFile}/>{snapshot ? <SnapshotSummary snapshot={snapshot}/> : <p className="text-xs text-muted-foreground">Accepts source-readiness, deployment-readiness, or on-chain-readiness JSON.</p>}</CardContent></Card>; }
function ReportFileInput({ inputId, onFile }: { inputId: string; onFile: (file: File | undefined) => void }) { return <div><Label htmlFor={inputId}>ChainReady report JSON</Label><label htmlFor={inputId} className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground hover:bg-muted/40"><FileUp className="size-4"/>Choose report (max 2 MB)</label><input id={inputId} className="sr-only" type="file" accept="application/json,.json" onChange={(event) => onFile(event.target.files?.[0])}/></div>; }
function SnapshotSummary({ snapshot }: { snapshot: DriftSnapshot }) { return <div className="rounded-lg border border-border bg-surface/40 p-3"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-medium">{snapshot.label}</p><Badge variant="outline">{snapshot.kind.replace("-readiness", "")}</Badge></div><p className="mt-1 font-mono text-[10px] text-muted-foreground">{snapshot.network}{snapshot.address ? ` · ${snapshot.address}` : ""}</p></div>; }
function ComparisonResults({ comparison }: { comparison: DriftComparison }) { return <div className="mt-6 space-y-4"><div className="grid gap-3 sm:grid-cols-4">{([ ["Confirmed changes", comparison.summary.changed, "danger"], ["Unchanged", comparison.summary.unchanged, "success"], ["Unavailable", comparison.summary.unavailable, "warning"], ["Important warnings", comparison.summary.warnings, "danger"] ] as const).map(([label, value, tone]) => <Card key={label}><CardContent className="p-4"><p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p><p className={`mt-1 text-2xl font-semibold ${tone === "danger" ? "text-destructive" : tone === "success" ? "text-success" : "text-warning"}`}>{value}</p></CardContent></Card>)}</div><div className="grid gap-3">{comparison.changes.map((change) => <Card key={change.id}><CardContent className="p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{change.label}</p><Badge variant={change.classification === "changed" ? "danger" : change.classification === "unchanged" ? "success" : "warning"}>{change.classification}</Badge></div><div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_1fr]"><Value label="Previous" value={change.previous.value} availability={change.previous.availability}/><ArrowRight className="hidden size-4 self-center text-muted-foreground sm:block"/><Value label="Current" value={change.current.value} availability={change.current.availability}/></div>{change.warning ? <p className="mt-3 flex items-start gap-2 text-xs text-warning"><TriangleAlert className="mt-0.5 size-3.5 shrink-0"/>{change.warning}</p> : null}</CardContent></Card>)}</div><p className="text-xs text-muted-foreground">{comparison.disclaimer}</p></div>; }
function Value({ label, value, availability }: { label: string; value: string | null; availability: string }) { return <div className="min-w-0 rounded-lg border border-border p-3"><p className="text-[9px] uppercase tracking-wide text-muted-foreground">{label} · {availability}</p><p className="mt-1 break-all font-mono text-[10px]">{value ?? "No comparable evidence"}</p></div>; }
