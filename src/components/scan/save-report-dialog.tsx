"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookmarkPlus, CircleCheck, FolderPlus, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ReadinessReport } from "@/lib/readiness/types";
import {
  createProjectWithReport,
  saveReportToProject,
} from "@/lib/workspace/store";
import type { Project } from "@/lib/workspace/types";
import { useWorkspace } from "@/lib/workspace/use-workspace";
import { cn } from "@/lib/utils";

const NEW_PROJECT = "__new__";

export function SaveReportDialog({
  open,
  onOpenChange,
  report,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: ReadinessReport;
  onSaved?: (project: Project) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookmarkPlus className="size-4 text-brand-strong dark:text-brand" aria-hidden="true" />
            Save this report
          </DialogTitle>
          <DialogDescription>
            Reports are stored in this browser&apos;s local workspace. Source code is never
            saved — only the sealed report.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <SaveReportForm
            key={report.id}
            report={report}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function SaveReportForm({
  report,
  onOpenChange,
  onSaved,
}: {
  report: ReadinessReport;
  onOpenChange: (open: boolean) => void;
  onSaved?: (project: Project) => void;
}) {
  const { projects, hydrated } = useWorkspace();
  const [target, setTarget] = useState<string>(NEW_PROJECT);
  const [name, setName] = useState(() => report.contractName.replace(/\.sol$/i, ""));
  const [description, setDescription] = useState(
    () => `Readiness scans for ${report.contractName}.`,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Project | null>(null);

  async function handleSave() {
    setError(null);
    setSaving(true);

    try {
      if (target === NEW_PROJECT) {
        const result = createProjectWithReport(
          {
            name,
            description,
            network: report.network,
          },
          report,
        );
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setSaved(result.data);
        onSaved?.(result.data);
      } else {
        const result = saveReportToProject(target, report);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setSaved(result.data);
        onSaved?.(result.data);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {saved ? (
        <div className="rounded-xl border border-success/25 bg-success/8 p-4">
          <div className="flex items-start gap-2.5">
            <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">Saved to {saved.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                The report fingerprint is stored with the project. You can download or
                compare it from the workspace.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href="/app/projects">
                View projects
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="save-target">Save to</Label>
              <Select value={target} onValueChange={setTarget} disabled={!hydrated}>
                <SelectTrigger id="save-target" className="w-full">
                  <SelectValue placeholder="Choose a project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name} · {project.reports.length} report
                      {project.reports.length === 1 ? "" : "s"}
                    </SelectItem>
                  ))}
                  <SelectItem value={NEW_PROJECT}>
                    <span className="inline-flex items-center gap-1.5">
                      <FolderPlus className="size-3.5" aria-hidden="true" />
                      New project
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
              {!hydrated ? (
                <p className="text-[11px] text-muted-foreground">Reading local workspace…</p>
              ) : null}
            </div>

            {target === NEW_PROJECT ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="project-name">Project name</Label>
                  <Input
                    id="project-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Payroll vault"
                    maxLength={80}
                    autoComplete="off"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project-description">Description</Label>
                  <Textarea
                    id="project-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="What this project covers and what you are preparing to ship."
                    maxLength={240}
                    className="min-h-20"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    {description.length}/240 characters
                  </p>
                </div>
              </>
            ) : (
              <p className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                This report will be added to the selected project. Up to 20 reports are
                kept per project.
              </p>
            )}

            {error ? (
              <p
                role="alert"
                className="rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2.5 text-xs text-destructive"
              >
                {error}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={saving || !hydrated}>
              {saving ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <BookmarkPlus className="size-4" aria-hidden="true" />
              )}
              {saving ? "Saving…" : "Save report"}
            </Button>
          </DialogFooter>
        </>
      )}

      <p className={cn("text-[11px] leading-relaxed text-muted-foreground", saved && "hidden")}>
        This action saves to this browser. Authenticated cloud storage is a separate,
        optional workspace feature and may be unavailable on this deployment.
      </p>
    </>
  );
}
