"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CircleAlert,
  FileText,
  FolderKanban,
  MoreHorizontal,
  ScanLine,
  Search,
  Trash2,
} from "lucide-react";
import { ReadinessBadge } from "@/components/common/badges";
import { EmptyState } from "@/components/common/empty-state";
import { LocalOnlyNotice } from "@/components/common/notices";
import { ReportQuickActions } from "@/components/reports/report-quick-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { QIE_NETWORKS, qieExplorerAddress } from "@/lib/qie";
import { getLatestReport } from "@/lib/workspace/selectors";
import { deleteProject } from "@/lib/workspace/store";
import type { Project } from "@/lib/workspace/types";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { formatDate, truncateMiddle } from "@/lib/utils";

export function ProjectsView() {
  const { projects, hydrated } = useWorkspace();
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(term) ||
        project.description.toLowerCase().includes(term) ||
        project.contractAddress?.toLowerCase().includes(term) ||
        project.reports.some((report) =>
          report.contractName.toLowerCase().includes(term),
        ),
    );
  }, [projects, query]);

  const reportCount = projects.reduce((sum, project) => sum + project.reports.length, 0);

  function handleDelete() {
    if (!deleteTarget) return;
    const result = deleteProject(deleteTarget.id);
    if (!result.ok) {
      setDeleteError(result.error);
      return;
    }
    setDeleteTarget(null);
    setDeleteError(null);
  }

  if (!hydrated) return <ProjectsSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow">Projects</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            Your readiness evidence.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {projects.length === 0
              ? "Projects group scans for the same contract or release so the history stays together."
              : `${projects.length} project${projects.length === 1 ? "" : "s"} and ${reportCount} sealed report${reportCount === 1 ? "" : "s"} stored in this browser.`}
          </p>
        </div>
        <Button asChild>
          <Link href="/scan">
            <ScanLine className="size-4" aria-hidden="true" />
            New scan
          </Link>
        </Button>
      </div>

      <LocalOnlyNotice />

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban aria-hidden="true" />}
          title="No projects yet"
          description="Run a scan and choose “Save to project” to create your first project. Projects keep reports, fingerprints, and build comparisons together."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/scan">
                  <ScanLine className="size-4" aria-hidden="true" />
                  Run a scan
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/docs#quickstart">Read the quickstart</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search projects and contracts…"
                className="pl-9"
                aria-label="Search projects"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Showing {filtered.length} of {projects.length}
            </p>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search aria-hidden="true" />}
              title="No matching projects"
              description="Try a different name, contract, or address."
              action={
                <Button type="button" variant="outline" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {filtered.map((project) => {
                const latest = getLatestReport(project);
                const network = QIE_NETWORKS[project.network];

                return (
                  <Card key={project.id} className="overflow-hidden">
                    <CardHeader className="gap-0 border-b border-border bg-surface/40 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="truncate text-base font-semibold tracking-[-0.02em]">
                              {project.name}
                            </h2>
                            <Badge variant={project.network === "mainnet" ? "outline" : "brand"}>
                              {network.shortName}
                            </Badge>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {project.description || "No project description."}
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Actions for ${project.name}`}
                            >
                              <MoreHorizontal className="size-4" aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem asChild>
                              <Link href={`/scan?network=${project.network}`}>
                                <ScanLine className="size-4" aria-hidden="true" />
                                Scan this project
                              </Link>
                            </DropdownMenuItem>
                            {project.contractAddress ? (
                              <DropdownMenuItem asChild>
                                <a
                                  href={qieExplorerAddress(network, project.contractAddress)}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                >
                                  <ArrowUpRight className="size-4" aria-hidden="true" />
                                  View contract
                                </a>
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onSelect={() => {
                                setDeleteError(null);
                                setDeleteTarget(project);
                              }}
                            >
                              <Trash2 className="size-4" aria-hidden="true" />
                              Delete project
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <FileText className="size-3" aria-hidden="true" />
                          {project.reports.length} report{project.reports.length === 1 ? "" : "s"}
                        </span>
                        <span>Updated {formatDate(project.updatedAt)}</span>
                        {project.contractAddress ? (
                          <span className="inline-flex items-center gap-1 font-mono">
                            {truncateMiddle(project.contractAddress, 6, 4)}
                          </span>
                        ) : (
                          <span>No contract address</span>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="p-0">
                      {latest ? (
                        <>
                          <div className="flex items-center justify-between gap-4 px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex size-12 flex-col items-center justify-center rounded-lg border border-border bg-surface">
                                <span className="text-lg font-semibold tabular-nums">
                                  {latest.score}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-medium">Latest readiness</p>
                                <p className="font-mono text-[10px] text-muted-foreground">
                                  {latest.contractName} · {formatDate(latest.createdAt)}
                                </p>
                              </div>
                            </div>
                            <ReadinessBadge grade={latest.grade} />
                          </div>

                          {project.reports.length > 1 ? (
                            <div className="border-t border-border px-2 py-2">
                              <p className="px-3 py-1 font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
                                Report history
                              </p>
                              {project.reports.slice(0, 3).map((report) => (
                                <div
                                  key={report.id}
                                  className="flex items-center gap-2 rounded-md px-3 py-1.5 hover:bg-muted/40"
                                >
                                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                                    {report.score}
                                  </span>
                                  <span className="min-w-0 flex-1 truncate text-xs">
                                    {report.contractName}
                                  </span>
                                  <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
                                    {formatDate(report.createdAt)}
                                  </span>
                                  <ReportQuickActions report={report} />
                                </div>
                              ))}
                            </div>
                          ) : null}

                          <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-3">
                            <Link
                              href={`/compare?project=${project.id}`}
                              className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                              Compare reports
                            </Link>
                            <Button asChild variant="ghost" size="sm">
                              <Link href={`/scan?network=${project.network}`}>
                                <ScanLine className="size-3.5" aria-hidden="true" />
                                Scan again
                              </Link>
                            </Button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-start gap-3 px-5 py-6">
                          <p className="text-sm text-muted-foreground">
                            No reports in this project yet.
                          </p>
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/scan?network=${project.network}`}>
                              <ScanLine className="size-3.5" aria-hidden="true" />
                              Run the first scan
                            </Link>
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CircleAlert className="size-4 text-destructive" aria-hidden="true" />
              Delete project?
            </DialogTitle>
            <DialogDescription>
              This removes <span className="font-medium text-foreground">{deleteTarget?.name}</span>{" "}
              and its {deleteTarget?.reports.length ?? 0} local report
              {deleteTarget?.reports.length === 1 ? "" : "s"} from this browser. Downloaded
              reports are not affected.
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2.5 text-xs text-destructive"
            >
              {deleteError}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteTarget(null);
                setDeleteError(null);
              }}
            >
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete}>
              <Trash2 className="size-4" aria-hidden="true" />
              Delete project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-10 w-full sm:w-80" />
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-56 w-full" />
        ))}
      </div>
    </div>
  );
}
