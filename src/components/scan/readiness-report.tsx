"use client";

import { Download, ExternalLink, Printer, RotateCcw } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ReadinessCheck, ReadinessReport } from "@/lib/readiness-v2/types";
import { downloadJson, formatDateTime } from "@/lib/utils";
import { CloudSaveReport } from "@/components/scan/cloud-save-report";
import { PublishPassport } from "@/components/passport/publish-passport";

const STATUS = { pass: { label: "PASS", variant: "success" }, fail: { label: "FAIL", variant: "danger" }, warn: { label: "WARN", variant: "warning" }, unknown: { label: "UNKNOWN", variant: "muted" }, "not-applicable": { label: "NOT APPLICABLE", variant: "outline" } } as const;
const RECOMMENDATION = { ready: "Ready", review: "Review required", "not-ready": "Not ready", incomplete: "Evidence incomplete" } as const;

function Finding({ check }: { check: ReadinessCheck }) {
  const meta = STATUS[check.status];
  return <AccordionItem value={check.id}><AccordionTrigger><span className="flex min-w-0 items-center gap-2"><Badge variant={meta.variant}>{meta.label}</Badge><span>{check.title}</span>{check.mandatory ? <span className="font-mono text-[9px] uppercase text-muted-foreground">Mandatory</span> : null}</span></AccordionTrigger><AccordionContent className="space-y-3"><p>{check.explanation}</p>{check.evidence.length ? <div className="grid gap-2 sm:grid-cols-2">{check.evidence.map((item, index) => <div key={`${item.label}-${index}`} className="rounded-lg border border-border bg-surface/50 p-3"><p className="font-mono text-[9px] uppercase tracking-wider">{item.label}</p>{item.href ? <a href={item.href} target="_blank" rel="noreferrer" className="mt-1 inline-flex max-w-full items-center gap-1 break-all text-xs text-foreground underline underline-offset-2">{item.value}<ExternalLink className="size-3 shrink-0" /></a> : <p className="mt-1 break-all text-xs text-foreground">{item.value}</p>}</div>)}</div> : null}<div className="rounded-lg border border-brand/20 bg-brand/5 p-3 text-xs"><span className="font-medium text-foreground">Recommended fix: </span>{check.recommendation}</div></AccordionContent></AccordionItem>;
}

export function ReadinessReportView({ report, onRescan }: { report: ReadinessReport; onRescan: () => void }) {
  return <div className="space-y-5 print:space-y-3">
    <Card><CardHeader className="flex-row items-center justify-between border-b border-border bg-surface/50"><CardTitle>Deployment readiness report</CardTitle><div className="flex flex-wrap gap-2 print:hidden"><CloudSaveReport report={report}/><Button size="sm" variant="outline" onClick={() => downloadJson(`${report.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "chainready"}-readiness.json`, report)}><Download />JSON</Button><Button size="sm" variant="outline" onClick={() => window.print()}><Printer />Print</Button><Button size="sm" onClick={onRescan}><RotateCcw />Rescan</Button></div></CardHeader><CardContent className="p-5">
      <div className="grid gap-5 md:grid-cols-[180px_1fr]"><div className="rounded-xl border border-border bg-surface/40 p-5 text-center"><p className="text-5xl font-semibold tracking-tight">{report.summary.score}</p><p className="mt-1 font-mono text-[10px] uppercase text-muted-foreground">Overall / 100</p><Badge className="mt-3" variant={report.summary.recommendation === "ready" ? "success" : report.summary.recommendation === "not-ready" ? "danger" : "warning"}>{RECOMMENDATION[report.summary.recommendation]}</Badge></div><div><div className="flex items-center justify-between text-xs"><span>Evidence coverage</span><span className="font-mono">{report.summary.evidenceCoverage}%</span></div><Progress value={report.summary.evidenceCoverage} className="mt-2"/><div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Passed", report.summary.passed], ["Failed", report.summary.failed], ["Warnings", report.summary.warnings], ["Unknown", report.summary.unknown]].map(([label, value]) => <div key={String(label)} className="rounded-lg border border-border p-3"><p className="text-xl font-semibold">{value}</p><p className="text-[10px] text-muted-foreground">{label}</p></div>)}</div><p className="mt-4 text-xs text-muted-foreground">Scanned {formatDateTime(report.generatedAt)} · QIE {report.project.network} · <a href={report.links.explorer} target="_blank" rel="noreferrer" className="underline underline-offset-2">Explorer</a>{report.links.github ? <> · <a href={report.links.github} target="_blank" rel="noreferrer" className="underline underline-offset-2">GitHub</a></> : null}</p></div></div>
    </CardContent></Card>
    {report.summary.blockingCheckIds.length ? <Alert variant="danger"><div><AlertTitle>Release conclusion is blocked</AlertTitle><AlertDescription>{report.summary.blockingCheckIds.length} mandatory check(s) failed or lack evidence. ChainReady will not label this release Ready.</AlertDescription></div></Alert> : null}
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{report.categories.map((category) => <Card key={category.id}><CardContent className="p-4"><div className="flex justify-between gap-2 text-xs"><span className="font-medium">{category.label}</span><span className="font-mono">{category.score === null ? "N/A" : `${category.score}%`}</span></div><Progress value={category.score ?? 0} className="mt-3"/><p className="mt-2 text-[10px] text-muted-foreground">{category.applicableChecks} applicable check(s)</p></CardContent></Card>)}</div>
    {report.categories.map((category) => { const checks = report.checks.filter((check) => check.category === category.id); return <Card key={`findings-${category.id}`}><CardHeader className="border-b border-border bg-surface/40 py-3"><CardTitle className="text-sm">{category.label}</CardTitle></CardHeader><CardContent className="px-5 py-0"><Accordion type="multiple">{checks.map((check) => <Finding key={check.id} check={check}/>)}</Accordion></CardContent></Card>; })}
    <PublishPassport report={report}/>
    <Alert><div><AlertTitle>Not a security audit</AlertTitle><AlertDescription>{report.disclaimer}</AlertDescription></div></Alert>
  </div>;
}

