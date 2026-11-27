import type { ReadinessReport } from "@/lib/readiness-v2/types";
import type { QieNetworkId } from "@/lib/qie";

export type PassportVerificationStatus = "verified" | "modified" | "missing" | "revoked" | "wrong-network" | "unavailable";

export function classifyPassportVerification(input: {
  report: ReadinessReport;
  selectedNetwork: QieNetworkId;
  computedHash: string;
  commitment?: { reportHash: string; revoked: boolean } | null;
  unavailable?: boolean;
}): PassportVerificationStatus {
  if (input.report.project.network !== input.selectedNetwork) return "wrong-network";
  if (input.computedHash.toLowerCase() !== input.report.integrity.reportHash.toLowerCase()) return "modified";
  if (input.unavailable) return "unavailable";
  if (!input.commitment) return "missing";
  if (input.commitment.revoked) return "revoked";
  return input.commitment.reportHash.toLowerCase() === input.computedHash.toLowerCase() ? "verified" : "modified";
}
