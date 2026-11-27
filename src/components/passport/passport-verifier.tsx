"use client";

import { useState } from "react";
import { ArrowUpRight, CircleAlert, FileCheck2, LoaderCircle, Search, Upload } from "lucide-react";
import { useReadContract } from "wagmi";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { hashPassportReport } from "@/lib/passport/canonical";
import { CHAIN_READY_REGISTRY_ABI, parsePassportReference, REGISTRY_ADDRESSES, type PassportReference } from "@/lib/passport/registry";
import { classifyPassportVerification } from "@/lib/passport/verification";
import { getQieNetwork, type QieNetworkId } from "@/lib/qie";
import { readinessReportSchema, type ReadinessReport } from "@/lib/readiness-v2/types";

interface Query { reference: PassportReference; report: ReadinessReport; computedHash: string; }

export function PassportVerifier({ initialIdentifier = "" }: { initialIdentifier?: string }) {
  const [networkId, setNetworkId] = useState<QieNetworkId>(() => parsePassportReference(initialIdentifier)?.network ?? "testnet");
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [json, setJson] = useState("");
  const [query, setQuery] = useState<Query | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const registry = REGISTRY_ADDRESSES[networkId];
  const network = getQieNetwork(networkId);
  const read = useReadContract({ address: registry ?? undefined, abi: CHAIN_READY_REGISTRY_ABI, functionName: "getRelease", args: query ? [query.reference.publisher, query.reference.projectId, query.reference.releaseId] : undefined, chainId: network.chainId, query: { enabled: Boolean(registry && query && query.reference.network === networkId), retry: false } });

  async function loadFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 2_000_000) { setError("Reports are limited to 2 MB."); return; }
    setJson(await file.text());
    setError(null);
  }

  async function verify() {
    setError(null); setQuery(null); setChecking(true);
    try {
      const reference = parsePassportReference(identifier);
      if (!reference) throw new Error("Enter a valid crp1 passport identifier.");
      const parsed = readinessReportSchema.safeParse(JSON.parse(json));
      if (!parsed.success) throw new Error("The uploaded file is not a valid ChainReady deployment-readiness report.");
      const computedHash = await hashPassportReport(parsed.data);
      setQuery({ reference, report: parsed.data, computedHash });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Verification failed.");
    } finally { setChecking(false); }
  }

  const commitment = read.data;
  const status = query ? classifyPassportVerification({ report: query.report, selectedNetwork: networkId, computedHash: query.computedHash, commitment: commitment ?? null, unavailable: !registry || read.isError }) : null;
  const statusLabel = status ? ({ verified: "VERIFIED HASH MATCH", modified: "REPORT MODIFIED", missing: "COMMITMENT MISSING", revoked: "REVOKED", "wrong-network": "WRONG NETWORK", unavailable: "VERIFICATION UNAVAILABLE" } as const)[status] : null;

  return <div className="container-page py-10"><div className="grid gap-5 lg:grid-cols-[400px_1fr]"><Card><CardHeader><CardTitle>Independent passport check</CardTitle></CardHeader><CardContent className="space-y-4">
    <div><Label htmlFor="passport-identifier">Passport identifier</Label><Input id="passport-identifier" className="mt-2 font-mono text-[10px]" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="crp1:testnet:0x…:0x…:0x…" maxLength={250}/></div>
    <div><Label htmlFor="passport-network">QIE network</Label><Select value={networkId} onValueChange={(value) => { setNetworkId(value as QieNetworkId); setQuery(null); }}><SelectTrigger id="passport-network" className="mt-2 w-full"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="testnet">QIE Testnet · 1983</SelectItem><SelectItem value="mainnet">QIE Mainnet · 1990</SelectItem></SelectContent></Select></div>
    <div><Label htmlFor="passport-file">Exported report</Label><label htmlFor="passport-file" className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground hover:bg-muted/40"><Upload className="size-4"/>Upload JSON (max 2 MB)</label><input id="passport-file" type="file" accept="application/json,.json" className="sr-only" onChange={(event) => void loadFile(event.target.files?.[0])}/></div>
    <div><Label htmlFor="passport-json">Or paste report JSON</Label><Textarea id="passport-json" className="mt-2 min-h-32 font-mono text-[10px]" value={json} onChange={(event) => setJson(event.target.value)} placeholder="Paste the exported report…" maxLength={2_000_000}/></div>
    {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}<Button className="w-full" onClick={() => void verify()} disabled={checking || !json.trim()}>{checking ? <LoaderCircle className="animate-spin"/> : <Search/>}Verify passport</Button>
  </CardContent></Card><div>{!query ? <Card><CardContent className="p-10 text-center"><FileCheck2 className="mx-auto size-8 text-muted-foreground"/><p className="mt-3 font-medium">No passport checked yet</p><p className="mt-1 text-sm text-muted-foreground">The report hash is recomputed locally before ChainReady reads the exact publisher-scoped registry record from QIE.</p></CardContent></Card> : read.isLoading && registry ? <Card><CardContent className="flex min-h-64 items-center justify-center gap-2"><LoaderCircle className="animate-spin"/>Reading QIE registry…</CardContent></Card> : <Card><CardHeader className="flex-row items-center justify-between gap-2"><CardTitle>Passport evidence</CardTitle><Badge variant={status === "verified" ? "success" : status === "unavailable" || status === "missing" ? "warning" : "danger"}>{statusLabel}</Badge></CardHeader><CardContent className="space-y-3 text-xs">
      {status === "wrong-network" ? <Alert variant="warning"><CircleAlert/><div><AlertTitle>Wrong network selected</AlertTitle><AlertDescription>The report declares {query.report.project.network}, but {network.name} is selected.</AlertDescription></div></Alert> : null}
      {status === "modified" ? <Alert variant="danger"><CircleAlert/><div><AlertTitle>Report hash does not match</AlertTitle><AlertDescription>The file contents differ from its embedded hash or from the on-chain commitment.</AlertDescription></div></Alert> : null}
      {status === "missing" ? <Alert variant="warning"><CircleAlert/><div><AlertTitle>Commitment missing</AlertTitle><AlertDescription>No commitment exists for this identifier on the selected registry.</AlertDescription></div></Alert> : null}
      {status === "unavailable" ? <Alert><CircleAlert/><div><AlertTitle>Verification unavailable</AlertTitle><AlertDescription>{registry ? "The QIE RPC or registry read is currently unavailable." : `No reviewed registry address is configured for ${network.name}.`}</AlertDescription></div></Alert> : null}
      <Row label="Publisher" value={query.reference.publisher}/><Row label="Report hash (computed)" value={query.computedHash}/>{commitment ? <><Row label="Report hash (chain)" value={commitment.reportHash}/><Row label="Scan block" value={commitment.scanBlock.toString()}/><Row label="Published" value={new Date(Number(commitment.publishedAt) * 1000).toISOString()}/></> : null}
      {registry ? <a href={`${network.explorerUrl}/address/${registry}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">Open genuine registry record<ArrowUpRight className="size-3"/></a> : null}
      <Alert><div><AlertTitle>Integrity, not an audit</AlertTitle><AlertDescription>A verified match proves that this wallet published the report hash. It does not prove every finding is accurate, certify safety, or establish a real-world identity.</AlertDescription></div></Alert>
    </CardContent></Card>}</div></div></div>;
}

function Row({ label, value }: { label: string; value: string }) { return <div className="rounded-lg border border-border p-3"><p className="font-mono text-[9px] uppercase text-muted-foreground">{label}</p><p className="mt-1 break-all font-mono">{value}</p></div>; }
