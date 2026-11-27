"use client";

import { useEffect, useState } from "react";
import { useAccount, useBalance } from "wagmi";
import {
  ArrowUpRight,
  CircleAlert,
  Copy,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { WalletButton } from "@/components/web3/wallet-button";
import { QIE_NETWORK_LIST, qieExplorerAddress } from "@/lib/qie";
import { useMounted } from "@/lib/use-mounted";
import { copyText, truncateMiddle } from "@/lib/utils";

export function WalletPanel() {
  const mounted = useMounted();
  const [copied, setCopied] = useState(false);
  const { address, isConnected, chain } = useAccount();
  const network = chain
    ? QIE_NETWORK_LIST.find((item) => item.chainId === chain.id) ?? null
    : null;
  const { data: balance, isLoading: balanceLoading } = useBalance({
    address,
    query: { enabled: Boolean(address && network) },
  });

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between border-b border-border bg-surface/40 py-3.5">
        <div className="flex items-center gap-2">
          <Wallet className="size-4 text-brand-strong dark:text-brand" aria-hidden="true" />
          <CardTitle className="text-sm">QIE wallet</CardTitle>
        </div>
        <WalletButton />
      </CardHeader>
      <CardContent className="p-5">
        {!mounted ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        ) : !isConnected || !address ? (
          <div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Connect QIE Wallet or another compatible injected EVM wallet to read your QIE
              address and native balance. Authentication signatures are requested only from the dashboard.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {QIE_NETWORK_LIST.map((item) => (
                <Badge key={item.id} variant="outline">
                  {item.name} · {item.chainId}
                </Badge>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                  Address
                </p>
                <p className="mt-1 font-mono text-sm">{truncateMiddle(address, 10, 8)}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant={network ? "success" : "warning"}>
                  {network ? network.shortName : `Chain ${chain?.id ?? "unknown"}`}
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Copy wallet address"
                  onClick={() => {
                    void copyText(address)
                      .then(() => setCopied(true))
                      .catch(() => {});
                  }}
                >
                  {copied ? (
                    <span className="text-[10px] text-success">Copied</span>
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface/40 p-3">
              <p className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
                Native balance
              </p>
              <p className="mt-1 text-xl font-semibold tracking-[-0.03em] tabular-nums">
                {balanceLoading ? (
                  <span className="text-muted-foreground">Loading…</span>
                ) : balance ? (
                  <>
                    {Number(balance.formatted).toLocaleString("en-US", {
                      maximumFractionDigits: 4,
                    })}{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      {balance.symbol}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Unavailable</span>
                )}
              </p>
            </div>

            {network ? (
              <a
                href={qieExplorerAddress(network, address)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
              >
                View address on {network.shortName} explorer
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </a>
            ) : (
              <p className="flex items-start gap-2 text-xs leading-relaxed text-warning">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                This wallet is on an unsupported chain. Switch to QIE Mainnet or Testnet from
                the wallet menu to read a balance.
              </p>
            )}

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Balance access is read-only. ChainReady never requests approvals or transactions.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
