import type { QieNetworkId } from "@/lib/qie";
import type { ReadinessReport } from "@/lib/readiness/types";

export interface Project {
  id: string;
  name: string;
  description: string;
  network: QieNetworkId;
  contractAddress: string | null;
  createdAt: string;
  updatedAt: string;
  reports: ReadinessReport[];
}

export interface Workspace {
  version: 1;
  projects: Project[];
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  network: QieNetworkId;
  contractAddress?: string | null;
}

export type StoreResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
