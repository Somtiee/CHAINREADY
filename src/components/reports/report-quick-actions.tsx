"use client";

import { useRouter } from "next/navigation";
import {
  Download,
  Fingerprint,
  MoreHorizontal,
  ScanLine,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { stashReportForVerification } from "@/lib/readiness/handoff";
import type { ReadinessReport } from "@/lib/readiness/types";
import { downloadJson } from "@/lib/utils";

export function ReportQuickActions({
  report,
  align = "end",
}: {
  report: ReadinessReport;
  align?: "start" | "end";
}) {
  const router = useRouter();

  function handleVerify() {
    stashReportForVerification(report);
    router.push("/verify?from=scan");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Actions for ${report.contractName}`}
        >
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-48">
        <DropdownMenuLabel className="truncate">{report.contractName}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() =>
            downloadJson(`chainready-${report.id.slice(-8)}.json`, report)
          }
        >
          <Download className="size-4" aria-hidden="true" />
          Download JSON
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleVerify}>
          <Fingerprint className="size-4" aria-hidden="true" />
          Verify integrity
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/scan">
            <ScanLine className="size-4" aria-hidden="true" />
            Scan another build
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
