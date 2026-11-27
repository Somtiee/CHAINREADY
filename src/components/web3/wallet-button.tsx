"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  LogOut,
  Plug,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QIE_NETWORKS, qieExplorerAddress } from "@/lib/qie";
import { useMounted } from "@/lib/use-mounted";
import { copyText, truncateMiddle } from "@/lib/utils";

export function WalletButton({ className }: { className?: string }) {
  const mounted = useMounted();
  const [copied, setCopied] = useState(false);
  const { address, isConnected, chain } = useAccount();
  const { connectors, connect, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: switching } = useSwitchChain();

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  if (!mounted) {
    return (
      <Button variant="outline" size="sm" className={className} disabled>
        <Wallet className="size-3.5" aria-hidden="true" />
        Connect wallet
      </Button>
    );
  }

  if (!isConnected || !address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className={className}>
            <Wallet className="size-3.5" aria-hidden="true" />
            Connect wallet
            <ChevronDown className="size-3 opacity-50" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>QIE / EVM wallet</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="px-2 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Connecting reveals your address and network. Dashboard sign-in may separately request
            a one-time authentication signature. Release Passport publication separately requires
            an explicit, reviewed registry transaction when a registry is configured.
          </div>
          <DropdownMenuSeparator />
          {connectors.length > 0 ? (
            connectors.map((connector) => (
              <DropdownMenuItem
                key={connector.uid}
                disabled={isPending}
                onSelect={() => connect({ connector })}
              >
                <Plug className="size-4" aria-hidden="true" />
                {connector.name}
              </DropdownMenuItem>
            ))
          ) : (
            <div className="px-2 py-2 text-xs text-muted-foreground">
              No browser wallet detected. Install an EVM wallet extension to connect.
            </div>
          )}
          {error ? (
            <div className="mx-1 mt-1 flex items-start gap-1.5 rounded-md bg-destructive/8 px-2 py-2 text-[11px] leading-relaxed text-destructive">
              <TriangleAlert className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
              {error.message.split("\n")[0]}
            </div>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const network =
    chain?.id === QIE_NETWORKS.mainnet.chainId
      ? QIE_NETWORKS.mainnet
      : chain?.id === QIE_NETWORKS.testnet.chainId
        ? QIE_NETWORKS.testnet
        : null;
  const localPaymentNetwork =
    process.env.NEXT_PUBLIC_CHAINREADY_PAYMENT_MODE === "local" && chain?.id === 31_337;
  const supportedNetwork = Boolean(network || localPaymentNetwork);
  const explorerUrl = network ? qieExplorerAddress(network, address) : null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <span
            className={`size-1.5 rounded-full ${supportedNetwork ? "bg-brand-strong" : "bg-warning"}`}
            aria-hidden="true"
          />
          <span className="font-mono text-[11px]">{truncateMiddle(address, 6, 4)}</span>
          <span className="hidden text-[10px] text-muted-foreground sm:inline">
            {network ? network.shortName : localPaymentNetwork ? "Local" : "Unsupported"}
          </span>
          <ChevronDown className="size-3 opacity-50" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          {network
            ? network.name
            : localPaymentNetwork
              ? "Local Hardhat · test only"
              : `Unsupported chain ${chain?.id ?? "unknown"}`}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            void copyText(address).then(() => setCopied(true)).catch(() => {});
          }}
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? "Address copied" : "Copy address"}
        </DropdownMenuItem>
        {explorerUrl ? (
          <DropdownMenuItem asChild>
            <a href={explorerUrl} target="_blank" rel="noreferrer noopener">
              <ArrowUpRight className="size-4" aria-hidden="true" />
              View on explorer
            </a>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        {network ? (
          <>
            <DropdownMenuLabel>Switch QIE network</DropdownMenuLabel>
            {[QIE_NETWORKS.mainnet, QIE_NETWORKS.testnet].filter((item) => item.chainId !== chain?.id).map((item) => (
              <DropdownMenuItem key={item.id} disabled={switching} onSelect={() => switchChain({ chainId: item.chainId })}>
                <span className="size-1.5 rounded-full bg-brand-strong" aria-hidden="true" />{item.name}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        ) : (
          <>
            <DropdownMenuLabel>Switch to QIE</DropdownMenuLabel>
            {[QIE_NETWORKS.mainnet, QIE_NETWORKS.testnet].map((item) => (
              <DropdownMenuItem
                key={item.id}
                disabled={switching}
                onSelect={() => switchChain({ chainId: item.chainId })}
              >
                <span className="size-1.5 rounded-full bg-brand-strong" aria-hidden="true" />
                {item.name}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onSelect={() => disconnect()} className="text-destructive focus:text-destructive">
          <LogOut className="size-4" aria-hidden="true" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
