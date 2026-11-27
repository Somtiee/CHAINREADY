"use client";

import { ClipboardCheck, FileCode2, ScanSearch } from "lucide-react";
import { OnChainScanPanel } from "@/components/scan/onchain-scan-panel";
import { ReadinessScanPanel } from "@/components/scan/readiness-scan-panel";
import { ScanWorkspace } from "@/components/scan/scan-workspace";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { QieNetworkId } from "@/lib/qie";

export function ScanModeTabs({
  initialNetwork,
  initialMode,
  initialAddress,
}: {
  initialNetwork: QieNetworkId;
  initialMode: "source" | "onchain" | "readiness";
  initialAddress: string;
}) {
  return (
    <Tabs defaultValue={initialMode} className="gap-0">
      <div className="border-b border-border bg-surface/30">
        <div className="container-page py-3">
          <TabsList className="w-full sm:w-fit" aria-label="Scan mode">
            <TabsTrigger value="source">
              <FileCode2 className="size-3.5" aria-hidden="true" />
              Source scan
            </TabsTrigger>
            <TabsTrigger value="onchain">
              <ScanSearch className="size-3.5" aria-hidden="true" />
              On-chain scan
            </TabsTrigger>
            <TabsTrigger value="readiness">
              <ClipboardCheck className="size-3.5" aria-hidden="true" />
              Release report
            </TabsTrigger>
          </TabsList>
        </div>
      </div>

      <TabsContent
        value="source"
        forceMount
        className="data-[state=inactive]:hidden"
      >
        <ScanWorkspace initialNetwork={initialNetwork} />
      </TabsContent>

      <TabsContent value="readiness" forceMount className="data-[state=inactive]:hidden">
        <ReadinessScanPanel initialNetwork={initialNetwork} initialAddress={initialAddress} />
      </TabsContent>

      <TabsContent
        value="onchain"
        forceMount
        className="data-[state=inactive]:hidden"
      >
        <OnChainScanPanel
          initialNetwork={initialNetwork}
          initialAddress={initialAddress}
        />
      </TabsContent>
    </Tabs>
  );
}
