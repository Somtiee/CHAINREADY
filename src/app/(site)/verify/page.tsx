import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ScanLine } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { VerifyWorkspace } from "@/components/verify/verify-workspace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PassportVerifier } from "@/components/passport/passport-verifier";
import { Web3Provider } from "@/components/web3-provider";

export const metadata: Metadata = {
  title: "Verify a report",
  description:
    "Recompute the SHA-256 fingerprint and score of a ChainReady readiness report. Verification runs entirely in your browser.",
};

export default function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <>
      <PageHeader
        eyebrow="Report integrity"
        title="Verify the evidence, not a screenshot."
        description="Paste a sealed ChainReady report to recompute its SHA-256 fingerprint and score locally. A passing check proves internal consistency — it does not prove authorship."
        actions={
          <>
            <Badge variant="outline">Client-side</Badge>
            <Button asChild>
              <Link href="/scan">
                <ScanLine className="size-4" aria-hidden="true" />
                Run a scan
              </Link>
            </Button>
          </>
        }
      />
      <Suspense fallback={<VerifySkeleton />}>
        <VerifyContent searchParams={searchParams} />
      </Suspense>
      <div className="border-t border-border"><div className="container-page pt-10"><p className="eyebrow">QIE Release Passport</p><h2 className="mt-2 text-2xl font-semibold">Compare an exported report with its on-chain commitment.</h2></div><Web3Provider><PassportVerifier /></Web3Provider></div>
    </>
  );
}

async function VerifyContent({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const params = await searchParams;
  return <VerifyWorkspace autoLoad={params.from === "scan"} />;
}

function VerifySkeleton() {
  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div className="rounded-xl border border-border bg-card p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-5 h-[360px] w-full" />
          <Skeleton className="mt-4 h-12 w-full" />
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-5 h-48 w-full" />
          <Skeleton className="mt-4 h-20 w-full" />
        </div>
      </div>
    </div>
  );
}
