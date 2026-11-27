"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  CircleAlert,
  LoaderCircle,
  Radio,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";
import { OnChainScanResult } from "@/components/scan/onchain-result";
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
import { parseContractAddress } from "@/lib/onchain/address";
import type { OnChainScanResult as OnChainScanResultData } from "@/lib/onchain/types";
import { QIE_NETWORK_LIST, type QieNetworkId } from "@/lib/qie";

type Phase = "idle" | "scanning" | "ready";

function isScanResult(value: unknown): value is OnChainScanResultData {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    record.kind === "onchain-readiness" &&
    typeof record.address === "string" &&
    Array.isArray(record.checks) &&
    typeof record.summary === "object" &&
    record.summary !== null
  );
}

export function OnChainScanPanel({
  initialNetwork = "testnet",
  initialAddress = "",
}: {
  initialNetwork?: QieNetworkId;
  initialAddress?: string;
}) {
  const resultRef = useRef<HTMLDivElement>(null);
  const [network, setNetwork] = useState<QieNetworkId>(initialNetwork);
  const [address, setAddress] = useState(initialAddress);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<OnChainScanResultData | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleScan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = parseContractAddress(address);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    setPhase("scanning");

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 35_000);

    try {
      const response = await fetch("/api/contract/scan", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ network, address: parsed.address }),
        cache: "no-store",
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => null)) as unknown;

      if (!response.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          typeof (payload as Record<string, unknown>).error === "string"
            ? ((payload as Record<string, unknown>).error as string)
            : `The scan endpoint returned HTTP ${response.status}.`;
        setError(message);
        setPhase(result ? "ready" : "idle");
        return;
      }

      if (!isScanResult(payload)) {
        setError("The scan endpoint returned an unexpected response.");
        setPhase(result ? "ready" : "idle");
        return;
      }

      setResult(payload);
      setPhase("ready");

      if (window.matchMedia("(max-width: 1023px)").matches) {
        window.setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }
    } catch (scanError) {
      setError(
        scanError instanceof Error && scanError.name === "AbortError"
          ? "The scan timed out after 35 seconds. QIE RPC or explorer services may be slow; try again."
          : "Could not reach the scan endpoint. Check your connection and try again.",
      );
      setPhase(result ? "ready" : "idle");
    } finally {
      window.clearTimeout(timer);
    }
  }

  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <div className="grid gap-5 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-6">
        <Card className="lg:sticky lg:top-24">
          <CardHeader className="border-b border-border bg-surface/50 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm">Scan a deployed contract</CardTitle>
              <Badge variant="outline">
                <Radio aria-hidden="true" />
                Live
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-5">
            <form onSubmit={handleScan} className="space-y-4">
              <div>
                <Label htmlFor="onchain-network">QIE network</Label>
                <Select
                  value={network}
                  onValueChange={(value) => setNetwork(value as QieNetworkId)}
                >
                  <SelectTrigger id="onchain-network" className="mt-2 w-full">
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

              <div>
                <Label htmlFor="onchain-address">Contract address</Label>
                <Input
                  id="onchain-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="0x…"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="mt-2 font-mono text-xs"
                  aria-describedby="onchain-address-help"
                />
                <p
                  id="onchain-address-help"
                  className="mt-2 text-[11px] leading-relaxed text-muted-foreground"
                >
                  Paste a deployed QIE contract. The scanner reads public bytecode,
                  explorer metadata, and standard getters. It does not connect a wallet.
                </p>
              </div>

              {error ? (
                <Alert variant="danger">
                  <CircleAlert aria-hidden="true" />
                  <div>
                    <AlertTitle>Scan not completed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </div>
                </Alert>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={phase === "scanning"}
              >
                {phase === "scanning" ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ScanSearch className="size-4" aria-hidden="true" />
                )}
                {phase === "scanning" ? "Scanning QIE…" : "Run on-chain scan"}
              </Button>
            </form>

            <div className="mt-4 space-y-2 rounded-lg border border-border bg-surface/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <p className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                Read-only and account-free. Only the public address and selected network are
                sent to ChainReady.
              </p>
              <p>
                Results reflect public data at scan time and are not a security audit.{" "}
                <Link
                  href="/network"
                  className="font-medium text-foreground underline underline-offset-2"
                >
                  Check RPC health
                </Link>
                .
              </p>
            </div>
          </CardContent>
        </Card>

        <div ref={resultRef} className="scroll-mt-24">
          {result ? (
            <OnChainScanResult result={result} />
          ) : (
            <Card>
              <CardHeader className="border-b border-border bg-surface/50 py-3.5">
                <CardTitle className="text-sm">On-chain report</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="rounded-xl border border-dashed border-border bg-surface/30 px-5 py-10 text-center">
                  <ScanSearch
                    className="mx-auto size-7 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-medium">
                    {phase === "scanning" ? "Scanning QIE…" : "No on-chain scan yet"}
                  </p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
                    {phase === "scanning"
                      ? "Checking bytecode, explorer verification, deployment evidence, ERC-20 metadata, proxy slots, and owner authority through read-only QIE endpoints."
                      : "Enter a deployed contract address to check twelve public readiness signals. Unavailable data is shown as Unknown, never as a pass."}
                  </p>
                </div>

                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {[
                    "Address and network validation",
                    "Runtime bytecode and keccak256 hash",
                    "Explorer source verification and ABI",
                    "Deployment transaction evidence",
                    "ERC-20 metadata",
                    "EIP-1967 proxy detection",
                    "Owner and privileged functions",
                    "Official token matching",
                  ].map((item) => (
                    <p
                      key={item}
                      className="rounded-lg border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground"
                    >
                      {item}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
