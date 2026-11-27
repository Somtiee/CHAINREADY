"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CircleAlert, ScanSearch, Search } from "lucide-react";
import { isAddress } from "viem";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  QIE_NETWORK_LIST,
  qieExplorerAddress,
  type QieNetworkId,
} from "@/lib/qie";

export function ExploreAddressLookup() {
  const [address, setAddress] = useState("");
  const [networkId, setNetworkId] = useState<QieNetworkId>("testnet");
  const [error, setError] = useState<string | null>(null);
  const network = QIE_NETWORK_LIST.find((item) => item.id === networkId)!;
  const validAddress = isAddress(address.trim(), { strict: false });
  const scanHref = `/scan?mode=onchain&network=${networkId}&address=${encodeURIComponent(
    address.trim(),
  )}`;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = address.trim();

    if (!value) {
      setError("Enter a QIE address to open it in the official explorer.");
      return;
    }
    if (!isAddress(value)) {
      setError("That is not a valid EVM address. Expected a 0x-prefixed 40-character hex value.");
      return;
    }

    setError(null);
    window.open(
      qieExplorerAddress(network, value),
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="explore-address">Address or contract</Label>
        <Input
          id="explore-address"
          value={address}
          onChange={(event) => {
            setAddress(event.target.value);
            if (error) setError(null);
          }}
          placeholder="0x…"
          spellCheck={false}
          autoComplete="off"
          className="font-mono text-xs"
          aria-describedby="explore-address-help"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          <Label htmlFor="explore-network">Network</Label>
          <Select
            value={networkId}
            onValueChange={(value) => setNetworkId(value as QieNetworkId)}
          >
            <SelectTrigger id="explore-network" className="w-full">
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
        <div className="flex items-end">
          <Button type="submit" className="w-full sm:w-auto">
            <Search className="size-4" aria-hidden="true" />
            Open explorer
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2.5 text-xs leading-relaxed text-destructive"
        >
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">Official explorer</Badge>
        <p id="explore-address-help" className="text-[11px] leading-relaxed text-muted-foreground">
          Opens {network.explorerUrl.replace("https://", "")} in a new tab. ChainReady does
          not index contracts, but the on-chain scan reads public data for one address.
        </p>
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center">
        {validAddress ? (
          <Button asChild variant="outline" className="sm:w-auto">
            <Link href={scanHref}>
              <ScanSearch className="size-4" aria-hidden="true" />
              Run on-chain scan
            </Link>
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled className="sm:w-auto">
            <ScanSearch className="size-4" aria-hidden="true" />
            Run on-chain scan
          </Button>
        )}
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Read-only bytecode, verification, proxy, owner, and token checks. No wallet
          connection.
        </p>
      </div>
    </form>
  );
}
