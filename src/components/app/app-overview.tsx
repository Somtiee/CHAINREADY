"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FileSearch,
  Fingerprint,
  FolderKanban,
  Gauge,
  Layers,
  Radio,
  ScanLine,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { ReadinessBadge } from "@/components/common/badges";
import { EmptyState } from "@/components/common/empty-state";
import { MetricCard } from "@/components/common/metric-card";
import { LocalOnlyNotice } from "@/components/common/notices";
import { ReportQuickActions } from "@/components/reports/report-quick-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { QIE_NETWORKS } from "@/lib/qie";
import { getAllReports, getWorkspaceStats } from "@/lib/workspace/selectors";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { formatDate, truncateMiddle } from "@/lib/utils";

export function AppOverview() {
  const { projects, hydrated } = useWorkspace();
  const stats = useMemo(() => getWorkspaceStats(projects), [projects]);
  const recentReports = useMemo(() => getAllReports(projects).slice(0, 6), [projects]);

  if (!hydrated) return <OverviewSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            Deployment readiness, in one place.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Track local projects, review sealed reports, and keep the evidence for the next
            QIE deployment decision.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild>
            <Link href="/scan">
              <ScanLine className="size-4" aria-hidden="true" />
              New scan
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/verify">
              <Fingerprint className="size-4" aria-hidden="true" />
              Verify report
            </Link>
          </Button>
        </div>
      </div>

      <LocalOnlyNotice />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Projects"
          value={stats.projectCount}
          hint={stats.projectCount === 0 ? "No projects yet" : "Stored in this browser"}
          icon={<FolderKanban aria-hidden="true" />}
          tone="brand"
        />
        <MetricCard
          label="Sealed scans"
          value={stats.scanCount}
          hint={`${stats.projectsWithReports} project${stats.projectsWithReports === 1 ? "" : "s"} with reports`}
          icon={<Layers aria-hidden="true" />}
        />
        <MetricCard
          label="Avg latest score"
          value={stats.averageScore === null ? "—" : `${stats.averageScore}`}
          hint={stats.averageScore === null ? "Run a scan to populate" : "Across latest project reports"}
          icon={<Gauge aria-hidden="true" />}
          tone={
            stats.averageScore !== null && stats.averageScore < 70 ? "warning" : "default"
          }
        />
        <MetricCard
          label="High-impact signals"
          value={stats.highFindings + stats.criticalFindings}
          hint="Latest report per project"
          icon={<TriangleAlert aria-hidden="true" />}
          tone={stats.highFindings + stats.criticalFindings > 0 ? "danger" : "default"}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_0.9fr]">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between border-b border-border bg-surface/40 py-3.5">
            <div>
              <CardTitle className="text-sm">Recent scans</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Newest sealed reports across local projects.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/app/projects">
                Projects
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>

          {recentReports.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contract</TableHead>
                  <TableHead className="hidden md:table-cell">Project</TableHead>
                  <TableHead className="hidden sm:table-cell">Network</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead className="hidden lg:table-cell">Date</TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentReports.map((row) => (
                  <TableRow key={`${row.projectId}-${row.report.id}`}>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="max-w-[180px] truncate text-sm font-medium">
                          {row.report.contractName}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                          {truncateMiddle(row.report.reportHash, 8, 6)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-[150px] truncate text-sm text-muted-foreground md:table-cell">
                      {row.projectName}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="outline">
                        {row.report.network === "mainnet" ? "1990" : "1983"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm tabular-nums">
                          {row.report.score}
                        </span>
                        <ReadinessBadge grade={row.report.grade} />
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                      {formatDate(row.report.createdAt)}
                    </TableCell>
                    <TableCell>
                      <ReportQuickActions report={row.report} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <CardContent className="p-5">
              <EmptyState
                icon={<FileSearch aria-hidden="true" />}
                title="No sealed reports yet"
                description="Run a readiness scan, then save the sealed report to a project. It will show up here with its score and fingerprint."
                action={
                  <Button asChild>
                    <Link href="/scan">
                      <ScanLine className="size-4" aria-hidden="true" />
                      Run your first scan
                    </Link>
                  </Button>
                }
                className="border-0 bg-transparent py-10"
              />
            </CardContent>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 pt-0">
              {[
                {
                  href: "/scan",
                  icon: ScanLine,
                  title: "Scan a contract",
                  description: "Static review and sealed report",
                },
                {
                  href: "/compare",
                  icon: Layers,
                  title: "Compare builds",
                  description: "Diff two reports in a project",
                },
                {
                  href: "/verify",
                  icon: Fingerprint,
                  title: "Verify evidence",
                  description: "Recompute a report fingerprint",
                },
                {
                  href: "/network",
                  icon: Radio,
                  title: "Check QIE health",
                  description: "Live RPC and chain status",
                },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/60"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground [&_svg]:size-3.5 group-hover:text-brand-strong dark:group-hover:text-brand">
                    <action.icon aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{action.title}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {action.description}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-3.5 text-muted-foreground/50 transition-colors group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">QIE networks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {[QIE_NETWORKS.mainnet, QIE_NETWORKS.testnet].map((network) => (
                <a
                  key={network.id}
                  href={network.explorerUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface/40 px-3 py-2.5 transition-colors hover:border-foreground/20"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`size-1.5 rounded-full ${network.testnet ? "bg-warning" : "bg-brand-strong"}`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium">{network.name}</span>
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {network.chainId}
                  </span>
                </a>
              ))}
              <p className="pt-1 text-[11px] leading-relaxed text-muted-foreground">
                Network health is checked live on the network page. No deployment execution
                in Phase 1.
              </p>
            </CardContent>
          </Card>

          <div className="rounded-xl border border-dashed border-border bg-surface/40 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-brand-strong dark:text-brand" aria-hidden="true" />
              <p className="text-xs font-medium">Local workspace</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              Reports are readiness evidence, not audits. Optional wallet-owned cloud projects
              live under Cloud dashboard when persistence is configured; this workspace stays local.
            </p>
            <Link
              href="/docs#roadmap"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium underline-offset-4 hover:underline"
            >
              Read the roadmap
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-9 w-80 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="hidden h-10 w-48 sm:block" />
      </div>
      <Skeleton className="h-14 w-full" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.6fr_0.9fr]">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  );
}
