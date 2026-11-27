import { readinessReportSchema as sourceReportSchema } from "@/lib/readiness/report";
import { readinessReportSchema as deploymentReportSchema } from "@/lib/readiness-v2/types";
import type { OnChainScanResult } from "@/lib/onchain/types";

export type DriftFieldId = "runtime-bytecode" | "proxy-implementation" | "ownership-controls" | "contract-verification" | "github-commit" | "token-configuration" | "readiness-results";
export type DriftAvailability = "available" | "unavailable" | "not-applicable";
export interface DriftField { id: DriftFieldId; label: string; value: string | null; availability: DriftAvailability; important: boolean; }
export interface DriftSnapshot { kind: "onchain-readiness" | "deployment-readiness" | "source-readiness"; label: string; generatedAt: string; network: string; address: string | null; fields: DriftField[]; source: unknown; }
export interface DriftChange { id: DriftFieldId; label: string; previous: DriftField; current: DriftField; classification: "changed" | "unchanged" | "unavailable"; warning: string | null; }
export interface DriftComparison { schemaVersion: "1.0"; kind: "chainready-drift-comparison"; generatedAt: string; previous: Omit<DriftSnapshot, "source">; current: Omit<DriftSnapshot, "source">; changes: DriftChange[]; summary: { changed: number; unchanged: number; unavailable: number; warnings: number; }; disclaimer: string; }

const FIELD_META: Record<DriftFieldId, { label: string; important: boolean }> = {
  "runtime-bytecode": { label: "Runtime bytecode", important: true },
  "proxy-implementation": { label: "Proxy implementation", important: true },
  "ownership-controls": { label: "Known ownership controls", important: true },
  "contract-verification": { label: "Contract verification", important: true },
  "github-commit": { label: "GitHub commit", important: true },
  "token-configuration": { label: "Declared token configuration", important: true },
  "readiness-results": { label: "Readiness results", important: false },
};

function field(id: DriftFieldId, value: string | null, availability: DriftAvailability = value ? "available" : "unavailable"): DriftField { return { id, label: FIELD_META[id].label, value, availability, important: FIELD_META[id].important }; }
function stable(value: unknown): unknown { if (value === null || typeof value !== "object") return value; if (Array.isArray(value)) return value.map(stable); return Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]): [string, unknown] => [key, stable(item)])); }
function serialized(value: unknown) { return JSON.stringify(stable(value)); }
function record(value: unknown): Record<string, unknown> | null { return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null; }

function isOnchain(value: unknown): value is OnChainScanResult { const item = record(value); return item?.kind === "onchain-readiness" && record(item.contract) !== null && Array.isArray(item.checks); }

export function snapshotFromReport(input: unknown): DriftSnapshot {
  if (isOnchain(input)) {
    const contract = input.contract;
    const implementation = contract.eip1967Implementation ?? contract.implementations[0] ?? null;
    const owners = [...contract.ownerAddresses].sort();
    const token = contract.erc20 ? serialized({ name: contract.erc20.name, symbol: contract.erc20.symbol, decimals: contract.erc20.decimals, officialToken: contract.officialTokenSymbol }) : null;
    return { kind: "onchain-readiness", label: contract.name ?? input.address, generatedAt: input.generatedAt, network: input.network, address: input.address, source: input, fields: [field("runtime-bytecode", contract.bytecodeHash), field("proxy-implementation", implementation, implementation ? "available" : contract.proxyType ? "unavailable" : "not-applicable"), field("ownership-controls", owners.length || contract.privilegedFunctions.length ? serialized({ owners, admin: contract.eip1967Admin, functions: [...contract.privilegedFunctions].sort(), roles: contract.roleBasedAccessControl }) : null), field("contract-verification", contract.verification === "unknown" ? null : contract.verification), field("github-commit", null, "not-applicable"), field("token-configuration", token, contract.erc20 ? "available" : "not-applicable"), field("readiness-results", serialized({ verdict: input.verdict, summary: input.summary }))] };
  }
  const deployment = deploymentReportSchema.safeParse(input);
  if (deployment.success) {
    const report = deployment.data;
    const commitCheck = report.checks.find((check) => check.id.includes("commit"));
    const observedCommit = commitCheck?.evidence.find((evidence) => /commit/i.test(evidence.label))?.value ?? report.project.expectedCommit;
    return { kind: "deployment-readiness", label: report.project.name, generatedAt: report.generatedAt, network: report.project.network, address: report.project.contractAddress, source: input, fields: [field("runtime-bytecode", report.checks.find((check) => check.id.includes("bytecode"))?.evidence[0]?.value ?? null), field("proxy-implementation", report.checks.find((check) => check.id.includes("proxy"))?.evidence.find((evidence) => /implementation/i.test(evidence.label))?.value ?? null), field("ownership-controls", report.checks.find((check) => check.category === "contract-controls") ? serialized(report.checks.filter((check) => check.category === "contract-controls").map((check) => ({ id: check.id, status: check.status }))) : null), field("contract-verification", report.checks.find((check) => check.category === "contract-verification")?.status ?? null), field("github-commit", observedCommit), field("token-configuration", report.checks.find((check) => /token/i.test(check.id)) ? serialized(report.checks.filter((check) => /token/i.test(check.id)).map((check) => ({ id: check.id, status: check.status, evidence: check.evidence }))) : null), field("readiness-results", serialized({ score: report.summary.score, recommendation: report.summary.recommendation, evidenceCoverage: report.summary.evidenceCoverage, checks: report.checks.map((check) => ({ id: check.id, status: check.status })) }))] };
  }
  const source = sourceReportSchema.safeParse(input);
  if (source.success) {
    const report = source.data;
    return { kind: "source-readiness", label: report.contractName, generatedAt: report.createdAt, network: report.network, address: null, source: input, fields: [field("runtime-bytecode", null, "not-applicable"), field("proxy-implementation", null, "not-applicable"), field("ownership-controls", serialized(report.checks.filter((check) => check.category === "access").map((check) => ({ id: check.id, status: check.status })))), field("contract-verification", null, "not-applicable"), field("github-commit", null, "not-applicable"), field("token-configuration", null, "not-applicable"), field("readiness-results", serialized({ score: report.score, grade: report.grade, checks: report.checks.map((check) => ({ id: check.id, status: check.status })) }))] };
  }
  throw new Error("The file is not a supported ChainReady source, deployment, or on-chain report.");
}

function publicSnapshot(snapshot: DriftSnapshot): Omit<DriftSnapshot, "source"> { const { source: _source, ...value } = snapshot; void _source; return value; }
export function compareDrift(previous: DriftSnapshot, current: DriftSnapshot, now = new Date()): DriftComparison {
  const changes = previous.fields.map((before): DriftChange => { const after = current.fields.find((item) => item.id === before.id) ?? field(before.id, null); const unavailable = before.availability === "unavailable" || after.availability === "unavailable"; const comparable = before.availability === "available" && after.availability === "available"; const changed = comparable && before.value !== after.value; const classification = unavailable || !comparable ? "unavailable" : changed ? "changed" : "unchanged"; return { id: before.id, label: before.label, previous: before, current: after, classification, warning: changed && before.important ? `${before.label} changed. Confirm that this deployment change is expected.` : null }; });
  return { schemaVersion: "1.0", kind: "chainready-drift-comparison", generatedAt: now.toISOString(), previous: publicSnapshot(previous), current: publicSnapshot(current), changes, summary: { changed: changes.filter((item) => item.classification === "changed").length, unchanged: changes.filter((item) => item.classification === "unchanged").length, unavailable: changes.filter((item) => item.classification === "unavailable").length, warnings: changes.filter((item) => item.warning).length }, disclaimer: "DriftGuard compares available report evidence. It is not a security audit and unavailable evidence is never treated as unchanged." };
}
