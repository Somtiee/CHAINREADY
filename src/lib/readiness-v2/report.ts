import { createHash, randomUUID } from "node:crypto";
import { getQieNetwork, qieExplorerAddress, type QieNetworkId } from "@/lib/qie";
import { scanContract } from "@/lib/onchain/scan";
import type { OnChainCheck, OnChainStatus } from "@/lib/onchain/types";
import { inspectGithubRepository, type GithubRepositoryEvidence } from "./github";
import { scoreReadiness } from "./score";
import { readinessReportSchema, type ReadinessCategory, type ReadinessCheck, type ReadinessReport } from "./types";
import { hashPassportReport } from "@/lib/passport/canonical";

export interface GenerateReadinessInput {
  projectName: string;
  network: QieNetworkId;
  contractAddress: string;
  githubRepository?: string | null;
  expectedCommit?: string | null;
  applicationUrl?: string | null;
  now?: Date;
}

const MAP: Record<string, { category: ReadinessCategory; mandatory: boolean; critical: boolean }> = {
  address: { category: "deployment", mandatory: true, critical: true },
  network: { category: "qie-integration", mandatory: true, critical: true },
  bytecode: { category: "deployment", mandatory: true, critical: true },
  "bytecode-hash": { category: "deployment", mandatory: true, critical: false },
  verification: { category: "contract-verification", mandatory: true, critical: false },
  abi: { category: "contract-verification", mandatory: true, critical: false },
  deployment: { category: "deployment", mandatory: false, critical: false },
  erc20: { category: "configuration", mandatory: false, critical: false },
  proxy: { category: "contract-controls", mandatory: false, critical: false },
  privileged: { category: "contract-controls", mandatory: false, critical: false },
  "official-token": { category: "qie-integration", mandatory: false, critical: false },
  rpc: { category: "qie-integration", mandatory: true, critical: true },
};

function status(value: OnChainStatus) { return value; }
function fromOnChain(check: OnChainCheck): ReadinessCheck {
  const meta = MAP[check.id];
  return {
    id: `onchain:${check.id}`,
    category: meta.category,
    title: check.title,
    status: status(check.status),
    mandatory: meta.mandatory,
    critical: meta.critical,
    explanation: `${check.summary} ${check.detail}`.trim(),
    evidence: check.evidence ?? [],
    recommendation: check.recommendation ?? (check.status === "pass" || check.status === "not-applicable" ? "No action required for this evidence." : "Review the on-chain evidence and resolve the condition before release."),
  };
}

function githubChecks(data: GithubRepositoryEvidence | null, expectedCommit: string | null): ReadinessCheck[] {
  const unavailable = !data;
  const check = (id: string, title: string, value: ReadinessCheck["status"], explanation: string, recommendation: string, evidence: ReadinessCheck["evidence"] = [], mandatory = false): ReadinessCheck => ({ id: `github:${id}`, category: "repository-documentation", title, status: value, mandatory, critical: false, explanation, evidence, recommendation });
  if (unavailable) {
    return ["repository", "readme", "license", "latest-commit", "ci", "tests", "declared-commit"].map((id) => check(id, id === "repository" ? "Public repository" : id.replaceAll("-", " "), "not-applicable", "No GitHub repository was supplied for this optional check.", "Add a public GitHub repository to include this evidence."));
  }
  const errored = Boolean(data.error);
  const commonEvidence = [{ label: "Repository", value: data.fullName, href: data.url }];
  const items: ReadinessCheck[] = [
    check("repository", "Public repository", errored ? "unknown" : data.exists && data.isPublic ? "pass" : "fail", data.error ?? (data.exists && data.isPublic ? "The repository exists and is publicly accessible through GitHub REST." : "The repository was not publicly accessible through GitHub REST."), "Confirm the URL and make the repository public.", commonEvidence, true),
    check("readme", "README", errored || data.readme === null ? "unknown" : data.readme ? "pass" : "warn", data.readme ? "GitHub exposes a repository README." : "No repository README was found.", "Add a README with setup, deployment, network, and verification instructions.", commonEvidence),
    check("license", "License", errored ? "unknown" : data.license ? "pass" : "warn", data.license ? `GitHub detected license ${data.license}.` : "GitHub did not detect a license.", "Add an appropriate LICENSE file and confirm its terms.", data.license ? [...commonEvidence, { label: "License", value: data.license }] : commonEvidence),
    check("latest-commit", "Latest commit", errored || !data.latestCommit ? "unknown" : "pass", data.latestCommit ? `Latest commit: ${data.latestCommit.message}` : "Latest commit metadata was unavailable.", "Confirm the repository has an accessible commit history.", data.latestCommit ? [{ label: "Commit", value: data.latestCommit.sha.slice(0, 12), href: data.latestCommit.url }, ...(data.latestCommit.date ? [{ label: "Committed", value: data.latestCommit.date }] : [])] : commonEvidence),
    check("ci", "CI configuration", errored ? "unknown" : data.ciIndicators.length ? "pass" : "warn", data.ciIndicators.length ? "CI indicators were found in public repository metadata." : "No GitHub Actions configuration indicator was found.", "Add automated build, lint, typecheck, and test workflows.", data.ciIndicators.map((value) => ({ label: "Indicator", value }))),
    check("tests", "Test configuration", errored ? "unknown" : data.testIndicators.length ? "pass" : "warn", data.testIndicators.length ? "Test configuration indicators were found at the repository root." : "No common test directory or configuration was found at the repository root.", "Add and document automated contract and application tests.", data.testIndicators.map((value) => ({ label: "Indicator", value }))),
  ];
  items.push(expectedCommit ? check("declared-commit", "Declared release commit", errored ? "unknown" : data.declaredCommitExists ? "pass" : "fail", data.declaredCommitExists ? "The declared commit exists in the public repository." : "The declared commit was not found in the public repository.", "Use the exact commit SHA being assessed and ensure it is publicly reachable.", data.declaredCommitUrl ? [{ label: "Declared commit", value: expectedCommit, href: data.declaredCommitUrl }] : [{ label: "Declared commit", value: expectedCommit }], true) : check("declared-commit", "Declared release commit", "not-applicable", "No expected Git commit was supplied.", "Supply the exact release commit for reproducible evidence."));
  return items;
}

export async function generateReadinessReport(input: GenerateReadinessInput): Promise<ReadinessReport> {
  const now = input.now ?? new Date();
  const network = getQieNetwork(input.network);
  const repository = input.githubRepository ? await inspectGithubRepository(input.githubRepository, input.expectedCommit) : null;
  const onchain = await scanContract({ network: input.network, address: input.contractAddress, now });
  const checks = [
    ...onchain.checks.map(fromOnChain),
    ...githubChecks(repository, input.expectedCommit ?? null),
    { id: "configuration:application-url", category: "configuration", title: "Application URL", status: input.applicationUrl ? "pass" : "not-applicable", mandatory: false, critical: false, explanation: input.applicationUrl ? "A syntactically valid application URL is recorded as report metadata. ChainReady did not fetch it." : "No application URL was supplied.", evidence: input.applicationUrl ? [{ label: "Application", value: input.applicationUrl, href: input.applicationUrl }] : [], recommendation: input.applicationUrl ? "Review the application independently; this URL was not probed." : "Optionally add the public application URL as metadata." } satisfies ReadinessCheck,
  ];
  const scored = scoreReadiness(checks);
  const projectSeed = `${input.projectName}|${input.network}|${onchain.address}|${now.toISOString()}`;
  const draft = {
    schemaVersion: "1.0", kind: "deployment-readiness", reportId: `${randomUUID()}-${createHash("sha256").update(projectSeed).digest("hex").slice(0, 12)}`, generatedAt: now.toISOString(),
    project: { name: input.projectName, network: input.network, chainId: network.chainId, contractAddress: onchain.address, scanBlockNumber: onchain.rpc?.blockNumber ?? null, githubRepository: repository?.url ?? null, expectedCommit: input.expectedCommit ?? null, applicationUrl: input.applicationUrl ?? null },
    checks, categories: scored.categories, summary: { score: scored.score, evidenceCoverage: scored.evidenceCoverage, passed: scored.passed, failed: scored.failed, warnings: scored.warnings, unknown: scored.unknown, notApplicable: scored.notApplicable, recommendation: scored.recommendation, blockingCheckIds: scored.blockingCheckIds },
    links: { explorer: qieExplorerAddress(network, onchain.address), github: repository?.url ?? null },
    limitations: ["GitHub checks inspect public metadata and file names only; repository code is never downloaded or executed.", "Application URLs are stored as metadata and are not fetched or availability-tested by ChainReady.", "Public RPC and explorer evidence can be delayed or unavailable and describes only the scan time."],
    disclaimer: "ChainReady readiness scoring is evidence-based deployment guidance, not a security audit, guarantee, or proof that a contract is safe.",
  };
  const reportHash = await hashPassportReport(draft);
  return readinessReportSchema.parse({ ...draft, integrity: { canonicalization: "RFC8785", hashAlgorithm: "SHA-256", reportHash } });
}

