"use client";

import { useSyncExternalStore } from "react";
import {
  getWorkspaceServerSnapshot,
  getWorkspaceSnapshot,
  subscribeWorkspace,
} from "./store";
import { useMounted } from "@/lib/use-mounted";

export function useWorkspace() {
  const workspace = useSyncExternalStore(
    subscribeWorkspace,
    getWorkspaceSnapshot,
    getWorkspaceServerSnapshot,
  );
  const hydrated = useMounted();

  return { workspace, projects: workspace.projects, hydrated };
}
