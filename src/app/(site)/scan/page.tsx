import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Fingerprint, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { ScanModeTabs } from "@/components/scan/scan-mode-tabs";
import { ScanWorkspaceSkeleton } from "@/components/scan/scan-workspace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Web3Provider } from "@/components/web3-provider";

export const metadata: Metadata = {
  title: "Readiness scanner",
  description:
    "Scan Solidity source in your browser or run a read-only on-chain readiness check against a deployed QIE mainnet or testnet contract.",
};

export default function ScanPage({
  searchParams,
}: {
  searchParams: Promise<{
    network?: string;
    mode?: string;
    address?: string;
  }>;
}) {
  return (
    <>
      <PageHeader
        eyebrow="Readiness scanner"
        title="Know what you're shipping."
        description="Scan Solidity in your browser, or inspect a deployed QIE contract by address with read-only public data. Source stays local; on-chain scans send only the public address and network."
        actions={
          <>
            <Badge variant="outline">
              <ShieldCheck className="size-3" />
              Source + on-chain
            </Badge>
            <Button asChild variant="outline">
              <Link href="/verify">
                <Fingerprint className="size-4" aria-hidden="true" />
                Verify a report
              </Link>
            </Button>
          </>
        }
      />
      <Web3Provider><Suspense fallback={<ScanWorkspaceSkeleton />}>
        <ScanContent searchParams={searchParams} />
      </Suspense></Web3Provider>
    </>
  );
}

async function ScanContent({
  searchParams,
}: {
  searchParams: Promise<{
    network?: string;
    mode?: string;
    address?: string;
  }>;
}) {
  const params = await searchParams;
  const initialNetwork = params.network === "mainnet" ? "mainnet" : "testnet";
  const initialMode = params.mode === "onchain" ? "onchain" : params.mode === "readiness" ? "readiness" : "source";
  const initialAddress =
    typeof params.address === "string" ? params.address.trim().slice(0, 64) : "";

  return (
    <ScanModeTabs
      initialNetwork={initialNetwork}
      initialMode={initialMode}
      initialAddress={initialAddress}
    />
  );
}
