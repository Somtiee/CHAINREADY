"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CircleAlert,
  CircleCheck,
  Droplets,
  Gauge,
  Radio,
  RefreshCw,
  Server,
  TriangleAlert,
} from "lucide-react";
import { CopyButton } from "@/components/common/copy-button";
import { WalletPanel } from "@/components/network/wallet-panel";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { NetworkHealth, NetworkStatus, NetworkStatusResponse } from "@/lib/network";
import { QIE_NETWORKS } from "@/lib/qie";
import { SITE } from "@/lib/site";
import {
  cn,
  formatDateTime,
  formatNumber,
  getErrorMessage,
} from "@/lib/utils";

const STATUS_META: Record<
  NetworkHealth,
  { label: string; variant: "success" | "warning" | "danger"; dot: string }
> = {
  operational: { label: "Operational", variant: "success", dot: "bg-success" },
  degraded: { label: "Degraded", variant: "warning", dot: "bg-warning" },
  unreachable: { label: "Unreachable", variant: "danger", dot: "bg-destructive" },
};

function describeLoadError(error: unknown) {
  return getErrorMessage(
    error,
    "Could not reach the network health endpoint. Check your connection and try again.",
  );
}

export function NetworkWorkspace() {
  const [data, setData] = useState<NetworkStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestStatus = useCallback(async () => {
    const response = await fetch("/api/network/status", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`The health endpoint returned HTTP ${response.status}.`);
    }
    return (await response.json()) as NetworkStatusResponse;
  }, []);

  useEffect(() => {
    let active = true;

    requestStatus()
      .then((body) => {
        if (!active) return;
        setData(body);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(describeLoadError(loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestStatus]);

  async function refresh() {
    setRefreshing(true);
    setError(null);
    try {
      setData(await requestStatus());
    } catch (loadError) {
      setError(describeLoadError(loadError));
    } finally {
      setRefreshing(false);
    }
  }

  async function retry() {
    setLoading(true);
    setError(null);
    try {
      setData(await requestStatus());
    } catch (loadError) {
      setError(describeLoadError(loadError));
    } finally {
      setLoading(false);
    }
  }

  const operational =
    data?.networks.filter((network) => network.status === "operational").length ?? 0;
  const total = data?.networks.length ?? 0;

  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-lg border",
                operational === total && total > 0
                  ? "border-success/25 bg-success/8 text-success"
                  : operational > 0
                    ? "border-warning/25 bg-warning/8 text-warning"
                    : "border-border bg-surface text-muted-foreground",
              )}
            >
              <Activity className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-[-0.01em]">
                {loading
                  ? "Checking QIE RPCs…"
                  : total > 0
                    ? `${operational} of ${total} networks operational`
                    : "Network status unavailable"}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {data
                  ? `Checked ${formatDateTime(data.checkedAt)}`
                  : "Live chain ID, block height, and gas price checks."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <Radio className="size-3" />
              Public RPC
            </Badge>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refresh()}
              disabled={refreshing || loading}
            >
              <RefreshCw
                className={cn("size-3.5", refreshing && "animate-spin")}
                aria-hidden="true"
              />
              {refreshing ? "Refreshing…" : "Refresh"}
            </Button>
          </div>
        </div>
      </Card>

      {error ? (
        <Alert variant="danger" className="mt-4">
          <CircleAlert aria-hidden="true" />
          <div>
            <AlertTitle>Health check failed</AlertTitle>
            <AlertDescription>
              {error}{" "}
              <button
                type="button"
                onClick={() => void retry()}
                className="font-medium underline underline-offset-2"
              >
                Retry
              </button>
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {loading
          ? Array.from({ length: 2 }).map((_, index) => <NetworkCardSkeleton key={index} />)
          : data?.networks.map((network) => (
              <NetworkCard key={network.id} network={network} />
            ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <WalletPanel />

        <Card>
          <CardHeader className="border-b border-border bg-surface/40 py-3.5">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Server className="size-4 text-brand-strong dark:text-brand" aria-hidden="true" />
              How this is checked
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              The ChainReady API probes the documented QIE RPC endpoints, keeps the first
              endpoint that reports the expected chain ID, and returns chain ID, latest
              block, gas price, latency, and explorer API reachability. Fallbacks are
              reported, not hidden.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["eth_chainId", "eth_blockNumber", "eth_gasPrice", "explorer /api/v2/stats"].map(
                (method) => (
                  <Badge key={method} variant="outline">
                    {method}
                  </Badge>
                ),
              )}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface/40 px-3 py-2">
              <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground">
                GET /api/network/status
              </code>
              <CopyButton value="/api/network/status" label="Copy health endpoint" />
            </div>
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              A successful check means the public RPC responded at that moment. It is not an
              uptime SLA, validator health check, or finality guarantee.
            </p>
            <Button asChild variant="ghost" size="sm" className="h-auto px-0">
              <Link href="/docs#qie-networks">
                Network reference in the docs
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <ResourceLink
          title="QIE developer docs"
          description="Official network and tooling reference."
          href={SITE.docsUrl}
          icon={<Server aria-hidden="true" />}
        />
        <ResourceLink
          title="Testnet faucet"
          description="Get free testnet QIE before you deploy."
          href={QIE_NETWORKS.testnet.faucetUrl ?? SITE.qieUrl}
          icon={<Droplets aria-hidden="true" />}
        />
        <ResourceLink
          title="QIE developer portal"
          description="Programs, resources, and ecosystem links."
          href={SITE.qieDevelopersUrl}
          icon={<Gauge aria-hidden="true" />}
        />
      </div>
    </div>
  );
}

function NetworkCard({ network }: { network: NetworkStatus }) {
  const meta = STATUS_META[network.status];
  const qie = QIE_NETWORKS[network.id];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border bg-surface/40 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className={cn("size-2 rounded-full", meta.dot)} aria-hidden="true" />
            <CardTitle className="text-sm">{network.name}</CardTitle>
            <Badge variant="outline">{network.expectedChainId}</Badge>
          </div>
          <Badge variant={meta.variant}>{meta.label}</Badge>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        <div className="grid grid-cols-3 gap-2">
          <NetworkMetric
            label="Block height"
            value={
              network.blockNumber === null ? "—" : formatNumber(network.blockNumber)
            }
          />
          <NetworkMetric
            label="Gas price"
            value={
              network.gasPriceGwei === null
                ? "—"
                : `${network.gasPriceGwei.toFixed(4)}`
            }
            suffix={network.gasPriceGwei === null ? undefined : "gwei"}
          />
          <NetworkMetric
            label="Latency"
            value={network.latencyMs.toLocaleString("en-US")}
            suffix="ms"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-surface/40 px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-xs">
            {network.chainIdMatches ? (
              <CircleCheck className="size-3.5 text-success" aria-hidden="true" />
            ) : (
              <CircleAlert className="size-3.5 text-destructive" aria-hidden="true" />
            )}
            <span className="text-muted-foreground">Chain ID</span>
            <span className="font-mono text-[11px]">
              expected {network.expectedChainId}
              {network.observedChainId !== null
                ? ` · observed ${network.observedChainId}`
                : ""}
            </span>
          </div>
          <Badge variant={network.chainIdMatches ? "success" : "danger"}>
            {network.chainIdMatches ? "Match" : "Mismatch"}
          </Badge>
        </div>

        {network.error ? (
          <p className="mt-3 rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs leading-relaxed text-destructive">
            {network.error}
          </p>
        ) : null}

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2">
          <span className="shrink-0 font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
            RPC
          </span>
          <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground/75">
            {network.activeRpcUrl ?? network.rpcUrl}
          </code>
          <CopyButton
            value={network.activeRpcUrl ?? network.rpcUrl}
            label="Copy RPC URL"
          />
        </div>

        {network.activeRpcUrl && network.activeRpcUrl !== network.rpcUrl ? (
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Primary <code className="font-mono">{network.rpcUrl}</code> did not answer;
            ChainReady used a documented fallback endpoint.
          </p>
        ) : null}

        {network.attemptedRpcs.length > 1 ? (
          <details className="mt-2 rounded-lg border border-border bg-surface/40 px-3 py-2">
            <summary className="cursor-pointer font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
              Endpoint attempts · {network.attemptedRpcs.length}
            </summary>
            <ul className="mt-2 space-y-1.5">
              {network.attemptedRpcs.map((attempt) => (
                <li
                  key={attempt.url}
                  className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-muted-foreground"
                >
                  <span className={attempt.ok ? "text-success" : "text-destructive"}>
                    {attempt.ok ? "OK" : "FAIL"}
                  </span>
                  <span className="min-w-0 break-all">{attempt.url}</span>
                  <span className="tabular-nums">· {attempt.latencyMs} ms</span>
                  {attempt.error ? <span className="break-words">· {attempt.error}</span> : null}
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border bg-surface/40 px-3 py-2.5">
          <span className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
            Explorer API
          </span>
          <Badge variant={network.explorer.reachable ? "success" : "danger"}>
            {network.explorer.reachable ? "Reachable" : "Unavailable"}
          </Badge>
          {network.explorer.reachable ? (
            <span className="text-[11px] text-muted-foreground">
              {network.explorer.totalBlocks !== null
                ? `${formatNumber(network.explorer.totalBlocks)} blocks`
                : "stats unavailable"}
              {" · "}
              {network.explorer.latencyMs} ms
            </span>
          ) : (
            <span className="min-w-0 break-words text-[11px] text-muted-foreground">
              {network.explorer.error ?? "No explorer response."}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <a
            href={network.explorerUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
          >
            Explorer
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </a>
          <Link
            href={`/scan?mode=onchain&network=${network.id}`}
            className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
          >
            Scan a contract
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </Link>
          {network.faucetUrl ? (
            <a
              href={network.faucetUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
            >
              Faucet
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ) : (
            <span className="text-muted-foreground">Production network</span>
          )}
          <span className="ml-auto font-mono text-[10px] text-muted-foreground">
            {qie.nativeCurrency.symbol} · {qie.nativeCurrency.decimals} decimals
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function NetworkMetric({
  label,
  value,
  suffix,
}: {
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface/40 px-3 py-2.5">
      <p className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 truncate text-lg font-semibold tracking-[-0.03em] tabular-nums">
        {value}
        {suffix ? (
          <span className="ml-1 text-[10px] font-normal text-muted-foreground">{suffix}</span>
        ) : null}
      </p>
    </div>
  );
}

function NetworkCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full" />
        ))}
      </div>
      <Skeleton className="mt-4 h-10 w-full" />
      <Skeleton className="mt-3 h-8 w-full" />
    </div>
  );
}

function ResourceLink({
  title,
  description,
  href,
  icon,
}: {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground [&_svg]:size-3.5 group-hover:text-brand-strong dark:group-hover:text-brand">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-sm font-medium">
          {title}
          <ArrowUpRight className="size-3 text-muted-foreground/50" aria-hidden="true" />
        </span>
        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
          {description}
        </span>
      </span>
    </a>
  );
}
