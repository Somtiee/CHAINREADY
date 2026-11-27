import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Radio } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { NetworkWorkspace } from "@/components/network/network-workspace";
import { Web3Provider } from "@/components/web3-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "QIE network health",
  description:
    "Live QIE mainnet and testnet RPC health with fallback endpoints: chain ID, block height, gas price, latency, explorer API reachability, and a read-only wallet connection.",
};

export default function NetworkPage() {
  return (
    <>
      <PageHeader
        eyebrow="QIE network"
        title="Check the chain before the deploy."
        description="Live RPC checks for QIE Mainnet (1990) and Testnet (1983): fallback endpoint probing, chain ID match, latest block, gas price, latency, and explorer API reachability. Connect a wallet read-only to inspect your QIE balance."
        actions={
          <>
            <Badge variant="outline">
              <Radio className="size-3" />
              Live RPC
            </Badge>
            <Button asChild variant="outline">
              <Link href="/docs#qie-networks">
                <BookOpen className="size-4" aria-hidden="true" />
                Network docs
              </Link>
            </Button>
          </>
        }
      />
      <Web3Provider>
        <NetworkWorkspace />
      </Web3Provider>
    </>
  );
}
