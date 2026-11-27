import Link from "next/link";
import {
  ArrowUpRight,
  CircleAlert,
  CircleCheck,
  Info,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { CopyButton } from "@/components/common/copy-button";
import { HashDisplay } from "@/components/common/hash-display";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ONCHAIN_STATUS_META,
  type OnChainCheck,
  type OnChainScanResult,
  type OnChainStatus,
  type OnChainVerdict,
} from "@/lib/onchain/types";
import { QIE_NETWORKS, qieExplorerAddress, qieExplorerTransaction } from "@/lib/qie";
import { cn, formatDateTime, formatNumber } from "@/lib/utils";

const STATUS_BADGE: Record<
  OnChainStatus,
  { variant: "success" | "warning" | "danger" | "outline" | "muted"; icon: typeof CircleCheck }
> = {
  pass: { variant: "success", icon: CircleCheck },
  warn: { variant: "warning", icon: TriangleAlert },
  fail: { variant: "danger", icon: CircleAlert },
  unknown: { variant: "outline", icon: Info },
  "not-applicable": { variant: "muted", icon: Info },
};

const VERDICT_META: Record<
  OnChainVerdict,
  {
    label: string;
    description: string;
    variant: "success" | "warning" | "danger" | "outline";
    icon: typeof CircleCheck;
  }
> = {
  pass: {
    label: "Evidence complete",
    description:
      "Every check that applies to this address completed without a failing or review signal.",
    variant: "success",
    icon: CircleCheck,
  },
  review: {
    label: "Needs review",
    description:
      "At least one check found something that needs a human decision. Read the evidence before relying on this contract.",
    variant: "warning",
    icon: TriangleAlert,
  },
  fail: {
    label: "Blocking issue",
    description:
      "At least one check failed. Do not treat this contract as deployment-ready until the failure is understood.",
    variant: "danger",
    icon: CircleAlert,
  },
  incomplete: {
    label: "Incomplete data",
    description:
      "One or more checks could not complete. Unknown is not a pass; re-run the scan or inspect the contract directly.",
    variant: "outline",
    icon: Info,
  },
};

function StatusBadge({ status }: { status: OnChainStatus }) {
  const meta = STATUS_BADGE[status];
  const Icon = meta.icon;
  return (
    <Badge variant={meta.variant}>
      <Icon aria-hidden="true" />
      {ONCHAIN_STATUS_META[status].label}
    </Badge>
  );
}

function EvidenceValue({ value }: { value: string }) {
  if (/^0x[0-9a-fA-F]{64}$/.test(value) || /^0x[0-9a-fA-F]{40}$/.test(value)) {
    return (
      <span className="inline-flex min-w-0 items-center gap-1">
        <code className="break-all font-mono text-[11px] text-foreground/80">{value}</code>
        <CopyButton value={value} label="Copy value" />
      </span>
    );
  }
  return <span className="break-words text-[11px] text-foreground/80">{value}</span>;
}

function CheckCard({ check }: { check: OnChainCheck }) {
  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-[-0.01em]">{check.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{check.summary}</p>
        </div>
        <StatusBadge status={check.status} />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{check.detail}</p>

      {check.evidence && check.evidence.length > 0 ? (
        <dl className="mt-3 grid gap-1.5 rounded-lg border border-border bg-surface/40 p-3">
          {check.evidence.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2"
            >
              <dt className="shrink-0 font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase sm:w-40">
                {item.label}
              </dt>
              <dd className="min-w-0">
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-baseline gap-1 break-all font-mono text-[11px] text-brand-strong underline decoration-border underline-offset-2 hover:decoration-current dark:text-brand"
                  >
                    <EvidenceValue value={item.value} />
                    <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <EvidenceValue value={item.value} />
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {check.recommendation ? (
        <p className="mt-3 rounded-lg border border-brand/20 bg-brand/6 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">Next step:</span>{" "}
          {check.recommendation}
        </p>
      ) : null}
    </li>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-xs leading-relaxed text-foreground/90">{children}</dd>
    </div>
  );
}

const VERIFICATION_LABEL = {
  verified: "Verified source",
  partial: "Partially verified",
  unverified: "Source not verified",
  unknown: "Verification unknown",
} as const;

const VERIFICATION_TONE = {
  verified: "text-success",
  partial: "text-warning",
  unverified: "text-warning",
  unknown: "text-muted-foreground",
} as const;

export function OnChainScanResult({ result }: { result: OnChainScanResult }) {
  const verdict = VERDICT_META[result.verdict];
  const VerdictIcon = verdict.icon;
  const network = QIE_NETWORKS[result.network];
  const contract = result.contract;
  const explorerAddress = qieExplorerAddress(network, result.address);
  const deploymentLink = contract.deploymentTransactionHash
    ? qieExplorerTransaction(network, contract.deploymentTransactionHash)
    : null;

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border bg-surface/50 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-sm">On-chain readiness</CardTitle>
            <div className="flex items-center gap-1.5">
              <Badge variant="outline">
                <ShieldCheck aria-hidden="true" />
                Read-only
              </Badge>
              <Badge variant={verdict.variant}>
                <VerdictIcon aria-hidden="true" />
                {verdict.label}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-5">
          <div>
            <p className="text-sm font-semibold tracking-[-0.01em]">
              {contract.name ?? "Unnamed contract"}
            </p>
            <div className="mt-2">
              <HashDisplay hash={result.address} label="Address" />
            </div>
            <p className="mt-2 font-mono text-[10px] text-muted-foreground">
              {result.networkName} · chain {result.chainId} ·{" "}
              {formatDateTime(result.generatedAt)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {verdict.description}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {(
              ["pass", "warn", "fail", "unknown", "not-applicable"] as OnChainStatus[]
            ).map((status) => (
              <div
                key={status}
                className="rounded-lg border border-border bg-surface/40 px-2.5 py-2"
              >
                <p className="font-mono text-[8.5px] tracking-[0.1em] text-muted-foreground uppercase">
                  {ONCHAIN_STATUS_META[status].shortLabel}
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-lg font-semibold tabular-nums",
                    status === "pass" && "text-success",
                    status === "warn" && "text-warning",
                    status === "fail" && "text-destructive",
                    status === "unknown" && "text-foreground",
                    status === "not-applicable" && "text-muted-foreground",
                  )}
                >
                  {result.summary[status]}
                </p>
              </div>
            ))}
          </div>

          <dl className="grid gap-4 rounded-xl border border-border bg-surface/40 p-4 sm:grid-cols-2">
            <Fact label="Source verification">
              <span className={VERIFICATION_TONE[contract.verification]}>
                {VERIFICATION_LABEL[contract.verification]}
              </span>
              {contract.compilerVersion ? (
                <span className="text-muted-foreground"> · {contract.compilerVersion}</span>
              ) : null}
            </Fact>

            <Fact label="ABI">
              {contract.abiAvailable
                ? `${formatNumber(contract.abiFunctionCount ?? 0)} callable function${
                    contract.abiFunctionCount === 1 ? "" : "s"
                  }`
                : "No published ABI"}
            </Fact>

            <Fact label="Runtime bytecode">
              {contract.isContract && contract.bytecodeSize !== null ? (
                <>
                  {formatNumber(contract.bytecodeSize)} bytes
                  <span className="text-muted-foreground">
                    {" "}
                    ·{" "}
                    {contract.bytecodeMatchesExplorer === null
                      ? "Explorer bytecode not compared"
                      : contract.bytecodeMatchesExplorer
                        ? "Matches explorer"
                        : "Differs from explorer"}
                  </span>
                </>
              ) : (
                "No runtime bytecode"
              )}
            </Fact>

            <Fact label="Proxy">
              {contract.proxyType ??
                (contract.eip1967Implementation
                  ? "EIP-1967 implementation"
                  : "No standard proxy signal")}
              {contract.implementations.length > 0 ? (
                <div className="mt-1 space-y-0.5">
                  {contract.implementations.map((implementation) => (
                    <a
                      key={implementation}
                      href={qieExplorerAddress(network, implementation)}
                      target="_blank"
                      rel="noreferrer"
                      className="block break-all font-mono text-[10px] text-brand-strong underline decoration-border underline-offset-2 hover:decoration-current dark:text-brand"
                    >
                      {implementation}
                    </a>
                  ))}
                </div>
              ) : null}
            </Fact>

            <Fact label="Owner authority">
              {contract.ownerAddresses.length > 0 ? (
                <div className="space-y-0.5">
                  {contract.ownerAddresses.map((owner) => (
                    <a
                      key={owner}
                      href={qieExplorerAddress(network, owner)}
                      target="_blank"
                      rel="noreferrer"
                      className="block break-all font-mono text-[10px] text-brand-strong underline decoration-border underline-offset-2 hover:decoration-current dark:text-brand"
                    >
                      {owner}
                    </a>
                  ))}
                  <span className="block text-[10px] text-muted-foreground">
                    Detected via {contract.ownerSource === "abi" ? "published ABI getter" : "standard RPC getter"}
                  </span>
                </div>
              ) : (
                "No live owner address detected"
              )}
            </Fact>

            <Fact label="Privileged functions">
              {contract.privilegedFunctions.length > 0 ? (
                <span className="font-mono text-[10px]">
                  {contract.privilegedFunctions.join(", ")}
                </span>
              ) : (
                "None matched by name"
              )}
              {contract.roleBasedAccessControl ? (
                <span className="block text-[10px] text-muted-foreground">
                  AccessControl-style roles detected
                </span>
              ) : null}
            </Fact>

            <Fact label="ERC-20 metadata">
              {contract.erc20 ? (
                <>
                  {contract.erc20.name ?? "Unknown name"} ·{" "}
                  {contract.erc20.symbol ?? "No symbol"} ·{" "}
                  {contract.erc20.decimals !== null
                    ? `${contract.erc20.decimals} decimals`
                    : "decimals unknown"}
                  {contract.erc20.formattedTotalSupply ? (
                    <span className="block text-muted-foreground">
                      Supply {contract.erc20.formattedTotalSupply}{" "}
                      {contract.erc20.symbol ?? ""} · source: {contract.erc20.source}
                    </span>
                  ) : null}
                </>
              ) : (
                "No ERC-20 metadata detected"
              )}
            </Fact>

            <Fact label="Deployment">
              {contract.deploymentTransactionHash ? (
                <>
                  {deploymentLink ? (
                    <a
                      href={deploymentLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 break-all font-mono text-[10px] text-brand-strong underline decoration-border underline-offset-2 hover:decoration-current dark:text-brand"
                    >
                      {contract.deploymentTransactionHash}
                      <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    contract.deploymentTransactionHash
                  )}
                  {contract.deploymentBlockNumber !== null ? (
                    <span className="block text-muted-foreground">
                      Block {formatNumber(contract.deploymentBlockNumber)}
                    </span>
                  ) : null}
                  {contract.creatorAddress ? (
                    <span className="block break-all font-mono text-[10px] text-muted-foreground">
                      Deployer {contract.creatorAddress}
                    </span>
                  ) : null}
                </>
              ) : (
                "No creation transaction reported"
              )}
            </Fact>
          </dl>

          <div className="rounded-lg border border-border bg-surface/40 p-3">
            <HashDisplay hash={contract.bytecodeHash ?? ""} label="Bytecode" emptyLabel="Not computed" />
            <p className="mt-2 border-t border-border pt-2 text-[10px] leading-relaxed text-muted-foreground">
              keccak256 of the runtime bytecode returned by eth_getCode. This identifies the
              observed code; it does not prove safety or authorship.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={explorerAddress}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-strong underline decoration-border underline-offset-2 hover:decoration-current dark:text-brand"
            >
              Open in QIE explorer
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
            {contract.officialTokenSymbol ? (
              <Badge variant="brand">Official token · {contract.officialTokenSymbol}</Badge>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="onchain-checks-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="onchain-checks-heading"
              className="text-sm font-semibold tracking-[-0.01em]"
            >
              Checks · {result.checks.length}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Unavailable data is reported as Unknown, never as a pass.
            </p>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            {result.requestBudget.used}/{result.requestBudget.limit} requests used
          </span>
        </div>
        <ul className="space-y-3">
          {result.checks.map((check) => (
            <CheckCard key={check.id} check={check} />
          ))}
        </ul>
      </section>

      <div className="rounded-xl border border-border bg-surface/40 p-4">
        <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
          RPC evidence
        </p>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          <Fact label="Active endpoint">
            <span className="break-all font-mono text-[10px]">
              {result.rpc.endpoint ?? "No endpoint answered"}
            </span>
          </Fact>
          <Fact label="Latest block">
            {result.rpc.blockNumber !== null
              ? formatNumber(result.rpc.blockNumber)
              : "Unavailable"}
            {result.rpc.gasPriceGwei !== null ? (
              <span className="text-muted-foreground">
                {" "}
                · {result.rpc.gasPriceGwei.toFixed(4)} gwei
              </span>
            ) : null}
          </Fact>
          <Fact label="Endpoints tried">
            <span className="break-all font-mono text-[10px]">
              {result.rpc.attemptedEndpoints.length > 0
                ? result.rpc.attemptedEndpoints.join(", ")
                : "None"}
            </span>
          </Fact>
          <Fact label="Explorer">
            {result.explorer.reachable ? "Reachable" : "Unreachable"}
            {result.explorer.error ? (
              <span className="block text-[10px] text-muted-foreground">
                {result.explorer.error}
              </span>
            ) : null}
          </Fact>
        </dl>
      </div>

      <Alert variant="warning">
        <Info aria-hidden="true" />
        <div>
          <AlertTitle>Reconnaissance, not an audit</AlertTitle>
          <AlertDescription>
            <p>{result.disclaimer}</p>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {result.limitations.map((limitation) => (
                <li key={limitation}>{limitation}</li>
              ))}
            </ul>
            <p className="mt-2">
              Need a shareable record?{" "}
              <Link
                href="/verify"
                className="font-medium underline underline-offset-2"
              >
                Verify a sealed source report
              </Link>{" "}
              or review{" "}
              <Link href="/network" className="font-medium underline underline-offset-2">
                live QIE network health
              </Link>
              .
            </p>
          </AlertDescription>
        </div>
      </Alert>
    </div>
  );
}
