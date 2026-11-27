"use client";

import { isAddress } from "viem";
import type { QieNetworkId } from "@/lib/qie";
import { readinessReportSchema } from "@/lib/readiness/report";
import type { ReadinessReport } from "@/lib/readiness/types";
import type {
  CreateProjectInput,
  Project,
  StoreResult,
  Workspace,
} from "./types";

export const WORKSPACE_STORAGE_KEY = "chainready.workspace.v1";
export const WORKSPACE_EVENT = "chainready:workspace-change";
const MAX_REPORTS_PER_PROJECT = 20;

const EMPTY_WORKSPACE: Workspace = Object.freeze({
  version: 1,
  projects: [],
});

let cachedRaw: string | null | undefined;
let cachedWorkspace: Workspace = EMPTY_WORKSPACE;

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function isNetwork(value: unknown): value is QieNetworkId {
  return value === "mainnet" || value === "testnet";
}

function normalizeProject(value: unknown): Project | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;

  if (
    typeof record.id !== "string" ||
    typeof record.name !== "string" ||
    typeof record.createdAt !== "string" ||
    typeof record.updatedAt !== "string" ||
    !isNetwork(record.network)
  ) {
    return null;
  }

  const reports: ReadinessReport[] = [];
  if (Array.isArray(record.reports)) {
    for (const report of record.reports) {
      const parsed = readinessReportSchema.safeParse(report);
      if (parsed.success) {
        reports.push(report as ReadinessReport);
      }
    }
  }

  return {
    id: record.id,
    name: record.name,
    description: typeof record.description === "string" ? record.description : "",
    network: record.network,
    contractAddress:
      typeof record.contractAddress === "string" ? record.contractAddress : null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    reports: reports
      .sort(
        (left, right) =>
          new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
      )
      .slice(0, MAX_REPORTS_PER_PROJECT),
  };
}

function normalizeWorkspace(raw: string): Workspace {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return EMPTY_WORKSPACE;
    const record = parsed as Record<string, unknown>;
    if (record.version !== 1 || !Array.isArray(record.projects)) {
      return EMPTY_WORKSPACE;
    }

    const projects = record.projects
      .map(normalizeProject)
      .filter((project): project is Project => project !== null)
      .sort(
        (left, right) =>
          new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
      );

    return { version: 1, projects };
  } catch {
    return EMPTY_WORKSPACE;
  }
}

export function getWorkspaceSnapshot(): Workspace {
  if (typeof window === "undefined") return EMPTY_WORKSPACE;

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
  } catch {
    return EMPTY_WORKSPACE;
  }

  if (raw === cachedRaw && cachedWorkspace) return cachedWorkspace;

  cachedRaw = raw;
  cachedWorkspace = raw ? normalizeWorkspace(raw) : EMPTY_WORKSPACE;
  return cachedWorkspace;
}

export function getWorkspaceServerSnapshot(): Workspace {
  return EMPTY_WORKSPACE;
}

export function subscribeWorkspace(listener: () => void) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === WORKSPACE_STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };

  window.addEventListener(WORKSPACE_EVENT, listener);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(WORKSPACE_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function writeWorkspace(workspace: Workspace): StoreResult<Workspace> {
  if (typeof window === "undefined") {
    return { ok: false, error: "The local workspace is only available in the browser." };
  }

  try {
    const serialized = JSON.stringify(workspace);
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedWorkspace = workspace;
    window.dispatchEvent(new Event(WORKSPACE_EVENT));
    return { ok: true, data: workspace };
  } catch (error) {
    const message =
      error instanceof DOMException && error.name === "QuotaExceededError"
        ? "Browser storage is full. Delete an old project or report and try again."
        : "Could not write to browser storage. Check that storage is enabled.";
    return { ok: false, error: message };
  }
}

function withProject(
  workspace: Workspace,
  projectId: string,
  update: (project: Project) => Project,
): Workspace | null {
  const index = workspace.projects.findIndex((project) => project.id === projectId);
  if (index === -1) return null;
  const projects = [...workspace.projects];
  projects[index] = update(projects[index]);
  return { ...workspace, projects };
}

export function createProject(input: CreateProjectInput): StoreResult<Project> {
  const name = input.name.trim();
  if (name.length < 2) {
    return { ok: false, error: "Project name must be at least 2 characters." };
  }
  if (name.length > 80) {
    return { ok: false, error: "Project name must be 80 characters or fewer." };
  }

  const address = input.contractAddress?.trim() || null;
  if (address && !isAddress(address)) {
    return { ok: false, error: "Enter a valid EVM contract address, or leave it blank." };
  }

  const now = new Date().toISOString();
  const project: Project = {
    id: createId("proj"),
    name,
    description: input.description?.trim().slice(0, 240) ?? "",
    network: input.network,
    contractAddress: address,
    createdAt: now,
    updatedAt: now,
    reports: [],
  };

  const workspace = getWorkspaceSnapshot();
  const result = writeWorkspace({
    version: 1,
    projects: [project, ...workspace.projects],
  });

  return result.ok ? { ok: true, data: project } : result;
}

export function deleteProject(projectId: string): StoreResult<true> {
  const workspace = getWorkspaceSnapshot();
  const projects = workspace.projects.filter((project) => project.id !== projectId);
  if (projects.length === workspace.projects.length) {
    return { ok: false, error: "Project not found." };
  }
  const result = writeWorkspace({ version: 1, projects });
  return result.ok ? { ok: true, data: true } : result;
}

export function saveReportToProject(
  projectId: string,
  report: ReadinessReport,
): StoreResult<Project> {
  const workspace = getWorkspaceSnapshot();
  const now = new Date().toISOString();

  const next = withProject(workspace, projectId, (project) => {
    const reports = [
      report,
      ...project.reports.filter((existing) => existing.id !== report.id),
    ]
      .sort(
        (left, right) =>
          new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
      )
      .slice(0, MAX_REPORTS_PER_PROJECT);

    return { ...project, reports, updatedAt: now };
  });

  if (!next) return { ok: false, error: "Project not found." };

  const result = writeWorkspace(next);
  if (!result.ok) return result;
  const saved = next.projects.find((project) => project.id === projectId);
  return saved
    ? { ok: true, data: saved }
    : { ok: false, error: "Project not found after saving." };
}

export function createProjectWithReport(
  input: CreateProjectInput,
  report: ReadinessReport,
): StoreResult<Project> {
  const created = createProject(input);
  if (!created.ok) return created;
  return saveReportToProject(created.data.id, report);
}

export function getProject(projectId: string): Project | null {
  return (
    getWorkspaceSnapshot().projects.find((project) => project.id === projectId) ?? null
  );
}
