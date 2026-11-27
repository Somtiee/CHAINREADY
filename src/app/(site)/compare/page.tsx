import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { GitCompareArrows, ScanLine } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { CompareWorkspace } from "@/components/compare/compare-workspace";
import { DriftGuardWorkspace } from "@/components/compare/driftguard-workspace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Compare reports",
  description:
    "Compare two ChainReady readiness reports to see score movement, regressions, resolved findings, and what is still open.",
};

export default function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  return (
    <>
      <PageHeader
        eyebrow="DriftGuard"
        title="See what changed between builds and deployments."
        description="Compare saved scans, uploaded reports, deployment evidence, or a fresh read-only QIE scan. Unavailable evidence is never treated as unchanged."
        actions={
          <>
            <Badge variant="outline">
              <GitCompareArrows className="size-3" />
              Local comparison
            </Badge>
            <Button asChild>
              <Link href="/scan">
                <ScanLine className="size-4" aria-hidden="true" />
                New scan
              </Link>
            </Button>
          </>
        }
      />
      <DriftGuardWorkspace />
      <div className="border-t border-border"><div className="container-page pt-8"><p className="eyebrow">Saved source scans</p><h2 className="mt-2 text-2xl font-semibold">Compare local workspace reports.</h2></div>
      <Suspense fallback={<ComparePageSkeleton />}>
        <CompareContent searchParams={searchParams} />
      </Suspense>
      </div>
    </>
  );
}

async function CompareContent({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const params = await searchParams;
  return <CompareWorkspace initialProjectId={params.project} />;
}

function ComparePageSkeleton() {
  return (
    <div className="container-page py-8 sm:py-10 lg:py-12">
      <Skeleton className="h-24 w-full" />
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}
