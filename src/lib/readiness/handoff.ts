"use client";

import type { ReadinessReport } from "./types";

export const VERIFY_HANDOFF_KEY = "chainready.verify.handoff.v1";

export function stashReportForVerification(report: ReadinessReport): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.sessionStorage.setItem(VERIFY_HANDOFF_KEY, JSON.stringify(report));
    return true;
  } catch {
    return false;
  }
}

export function readVerificationHandoff(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.sessionStorage.getItem(VERIFY_HANDOFF_KEY);
    if (!value) return null;
    JSON.parse(value);
    return value;
  } catch {
    return null;
  }
}

export function clearVerificationHandoff() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(VERIFY_HANDOFF_KEY);
  } catch {
    // Session storage may be unavailable; nothing to clean up.
  }
}
