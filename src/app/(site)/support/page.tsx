import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CircleAlert } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { SupportPayment } from "@/components/payments/support-payment";
import { Button } from "@/components/ui/button";
import { Web3Provider } from "@/components/web3-provider";

export const metadata: Metadata = {
  title: "Support ChainReady",
  description:
    "Review ChainReady's voluntary QUSDC support architecture. Production transfers remain disabled pending an authorized treasury review.",
};

export default function SupportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Transparent funding"
        title="Support ChainReady—without gating the product."
        description="Public scans, reports, verification, DriftGuard, the CLI, project management, and Release Passport publication remain free. A future QUSDC contribution is voluntary and never changes scan results."
        actions={
          <Button asChild variant="outline">
            <Link href="/docs">
              Read product documentation <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        }
      />
      <div className="container-page py-10 lg:py-14">
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
          <p>
            Test-only implementation. ChainReady has no production treasury address and cannot
            submit a live support transfer. Never send funds to an address shown by an unreviewed build.
          </p>
        </div>
        <Web3Provider>
          <SupportPayment />
        </Web3Provider>
      </div>
    </>
  );
}
