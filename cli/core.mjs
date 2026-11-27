import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

export const EXIT = { PASS: 0, POLICY_FAILED: 1, UNAVAILABLE_OR_USAGE: 2 };

export function parseOptions(args) {
  const options = { _: [] };
  for (let index = 0; index < args.length; index += 1) {
    const value = args[index];
    if (!value.startsWith("--")) { options._.push(value); continue; }
    const key = value.slice(2); const next = args[index + 1];
    if (!next || next.startsWith("--")) options[key] = true;
    else { options[key] = next; index += 1; }
  }
  return options;
}

function assertUnicode(value) { for (let index = 0; index < value.length; index += 1) { const code = value.charCodeAt(index); if (code >= 0xd800 && code <= 0xdbff) { const next = value.charCodeAt(index + 1); if (next < 0xdc00 || next > 0xdfff) throw new Error("Unpaired Unicode surrogate."); index += 1; } else if (code >= 0xdc00 && code <= 0xdfff) throw new Error("Unpaired Unicode surrogate."); } }
export function canonicalize(value) {
  if (value === null) return "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "string") { assertUnicode(value); return JSON.stringify(value); }
  if (typeof value === "number") { if (!Number.isFinite(value)) throw new Error("Non-finite JSON number."); return JSON.stringify(value); }
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(",")}}`;
  throw new Error(`Unsupported JSON value: ${typeof value}.`);
}
function sha256(value) { return createHash("sha256").update(value).digest("hex"); }
export function verifyReport(report) {
  if (!report || typeof report !== "object") return { ok: false, kind: "unknown", error: "Report must be a JSON object." };
  if (report.kind === "deployment-readiness") {
    if (!report.integrity?.reportHash) return { ok: false, kind: report.kind, error: "Deployment report has no integrity hash." };
    const { integrity: _integrity, ...payload } = report; void _integrity;
    const computedHash = `0x${sha256(canonicalize(payload))}`;
    return { ok: computedHash.toLowerCase() === report.integrity.reportHash.toLowerCase(), kind: report.kind, declaredHash: report.integrity.reportHash, computedHash, score: report.summary?.score ?? null, recommendation: report.summary?.recommendation ?? null };
  }
  if (report.analyzer?.mode === "static-source") {
    const { reportHash: _reportHash, ...payload } = report; void _reportHash;
    const computedHash = sha256(canonicalize(payload));
    return { ok: computedHash.toLowerCase() === String(report.reportHash).toLowerCase(), kind: "source-readiness", declaredHash: report.reportHash, computedHash, score: report.score ?? null, recommendation: report.grade ?? null };
  }
  if (report.kind === "onchain-readiness") return { ok: true, kind: report.kind, score: null, recommendation: report.verdict ?? null, note: "On-chain reports contain observed evidence but are not cryptographically sealed." };
  return { ok: false, kind: "unknown", error: "Unsupported ChainReady report kind." };
}

function value(value) { return value === null || value === undefined || value === "unknown" ? null : typeof value === "string" ? value : canonicalize(value); }
export function driftSnapshot(report) {
  if (report?.kind === "onchain-readiness") { const contract = report.contract ?? {}; return { label: contract.name ?? report.address, network: report.network, generatedAt: report.generatedAt, fields: { runtimeBytecode: value(contract.bytecodeHash), proxyImplementation: value(contract.eip1967Implementation ?? contract.implementations?.[0]), ownershipControls: value(contract.ownerAddresses?.length || contract.privilegedFunctions?.length ? { owners: [...(contract.ownerAddresses ?? [])].sort(), admin: contract.eip1967Admin, functions: [...(contract.privilegedFunctions ?? [])].sort(), roles: contract.roleBasedAccessControl } : null), contractVerification: value(contract.verification), githubCommit: null, tokenConfiguration: value(contract.erc20 ? { ...contract.erc20, officialToken: contract.officialTokenSymbol } : null), readinessResults: value({ verdict: report.verdict, summary: report.summary }) } }; }
  if (report?.kind === "deployment-readiness") { const checks = report.checks ?? []; const commit = checks.find((item) => String(item.id).includes("commit")); return { label: report.project?.name, network: report.project?.network, generatedAt: report.generatedAt, fields: { runtimeBytecode: value(checks.find((item) => String(item.id).includes("bytecode"))?.evidence?.[0]?.value), proxyImplementation: value(checks.find((item) => String(item.id).includes("proxy"))?.evidence?.find((item) => /implementation/i.test(item.label))?.value), ownershipControls: value(checks.filter((item) => item.category === "contract-controls").map((item) => ({ id: item.id, status: item.status }))), contractVerification: value(checks.find((item) => item.category === "contract-verification")?.status), githubCommit: value(commit?.evidence?.find((item) => /commit/i.test(item.label))?.value ?? report.project?.expectedCommit), tokenConfiguration: value(checks.filter((item) => /token/i.test(item.id)).map((item) => ({ id: item.id, status: item.status, evidence: item.evidence }))), readinessResults: value({ score: report.summary?.score, recommendation: report.summary?.recommendation, evidenceCoverage: report.summary?.evidenceCoverage, checks: checks.map((item) => ({ id: item.id, status: item.status })) }) } }; }
  if (report?.analyzer?.mode === "static-source") return { label: report.contractName, network: report.network, generatedAt: report.createdAt, fields: { runtimeBytecode: null, proxyImplementation: null, ownershipControls: value((report.checks ?? []).filter((item) => item.category === "access").map((item) => ({ id: item.id, status: item.status }))), contractVerification: null, githubCommit: null, tokenConfiguration: null, readinessResults: value({ score: report.score, grade: report.grade, checks: (report.checks ?? []).map((item) => ({ id: item.id, status: item.status })) }) } };
  throw new Error("Unsupported ChainReady report kind.");
}
export function compareReports(previousReport, currentReport) { const previous = driftSnapshot(previousReport); const current = driftSnapshot(currentReport); const labels = { runtimeBytecode: "Runtime bytecode", proxyImplementation: "Proxy implementation", ownershipControls: "Known ownership controls", contractVerification: "Contract verification", githubCommit: "GitHub commit", tokenConfiguration: "Declared token configuration", readinessResults: "Readiness results" }; const important = new Set(Object.keys(labels).filter((key) => key !== "readinessResults")); const changes = Object.entries(labels).map(([id, label]) => { const before = previous.fields[id]; const after = current.fields[id]; const classification = before === null || after === null ? "unavailable" : before === after ? "unchanged" : "changed"; return { id, label, previous: before, current: after, classification, warning: classification === "changed" && important.has(id) ? `${label} changed. Confirm that this is expected.` : null }; }); return { schemaVersion: "1.0", kind: "chainready-drift-comparison", generatedAt: new Date().toISOString(), previous, current, changes, summary: { changed: changes.filter((item) => item.classification === "changed").length, unchanged: changes.filter((item) => item.classification === "unchanged").length, unavailable: changes.filter((item) => item.classification === "unavailable").length, warnings: changes.filter((item) => item.warning).length }, disclaimer: "DriftGuard compares available evidence and is not a security audit. Unavailable evidence is never treated as unchanged." }; }

export async function scanContract({ chain, address, api = process.env.CHAINREADY_API_URL || "http://localhost:3000" }) { const network = chain === "qie-mainnet" ? "mainnet" : chain === "qie-testnet" ? "testnet" : null; if (!network) throw new Error("--chain must be qie-mainnet or qie-testnet."); if (!/^0x[0-9a-fA-F]{40}$/.test(address ?? "")) throw new Error("--address must be a 0x-prefixed EVM address."); const response = await fetch(`${api.replace(/\/$/, "")}/api/contract/scan`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ network, address }), signal: AbortSignal.timeout(35_000) }); const body = await response.json().catch(() => null); if (!response.ok) throw new Error(body?.error || `Scan API failed (${response.status}).`); return body; }
async function loadJson(path) { if (!path || typeof path !== "string") throw new Error("A JSON file path is required."); return JSON.parse(await readFile(path, "utf8")); }
function policyResult(config, evidence) { const failures = []; const unavailable = []; const policy = config.policy ?? {}; if (evidence.report) { if (!evidence.verification?.ok) failures.push("Report integrity verification failed."); const score = evidence.verification?.score; if (typeof policy.minimumScore === "number" && (typeof score !== "number" || score < policy.minimumScore)) (typeof score === "number" ? failures : unavailable).push(`Minimum score ${policy.minimumScore} was not established.`); if (Array.isArray(policy.allowedRecommendations) && !policy.allowedRecommendations.includes(evidence.verification?.recommendation)) failures.push(`Recommendation ${evidence.verification?.recommendation ?? "unknown"} is not allowed.`); } if (evidence.scan) { const summary = evidence.scan.summary ?? {}; if (typeof policy.maxFailures === "number" && (summary.fail ?? 0) > policy.maxFailures) failures.push(`Observed ${summary.fail} failed checks; maximum is ${policy.maxFailures}.`); if (typeof policy.maxWarnings === "number" && (summary.warn ?? 0) > policy.maxWarnings) failures.push(`Observed ${summary.warn} warnings; maximum is ${policy.maxWarnings}.`); if (typeof policy.maxUnknown === "number" && (summary.unknown ?? 0) > policy.maxUnknown) unavailable.push(`Observed ${summary.unknown} unknown checks; maximum is ${policy.maxUnknown}.`); if (policy.requireVerifiedContract === true && evidence.scan.contract?.verification !== "verified") (evidence.scan.contract?.verification === "unknown" ? unavailable : failures).push("Fully verified contract evidence is required."); } if (policy.failOnDrift === true && evidence.comparison?.summary.changed > 0) failures.push(`Observed ${evidence.comparison.summary.changed} drift changes.`); return { ok: failures.length === 0 && unavailable.length === 0, failures, unavailable, exitCode: failures.length ? EXIT.POLICY_FAILED : unavailable.length ? EXIT.UNAVAILABLE_OR_USAGE : EXIT.PASS }; }

export async function runCommand(argv) {
  const [command, ...rest] = argv; const options = parseOptions(rest);
  if (command === "--help" || command === "-h" || command === "help") return { exitCode: EXIT.PASS, output: { usage: ["chainready scan --chain qie-mainnet --address 0x... [--api URL]", "chainready verify --report report.json", "chainready compare --previous old.json --current new.json", "chainready ci --config chainready.config.json"], exitCodes: { 0: "pass", 1: "confirmed policy or integrity failure", 2: "unavailable evidence or usage error" } } };
  if (command === "--help" || command === "-h" || command === "help") return { exitCode: EXIT.PASS, output: { usage: ["chainready scan --chain qie-mainnet --address 0x... [--api URL]", "chainready verify --report report.json", "chainready compare --previous old.json --current new.json", "chainready ci --config chainready.config.json"], exitCodes: { 0: "pass", 1: "confirmed policy or integrity failure", 2: "unavailable evidence or usage error" } } };
  if (command === "scan") return { exitCode: EXIT.PASS, output: await scanContract({ chain: options.chain, address: options.address, api: options.api }) };
  if (command === "verify") { const report = await loadJson(options.report); const result = verifyReport(report); return { exitCode: result.ok ? EXIT.PASS : EXIT.POLICY_FAILED, output: result }; }
  if (command === "compare") { const previous = await loadJson(options.previous); const current = await loadJson(options.current); return { exitCode: EXIT.PASS, output: compareReports(previous, current) }; }
  if (command === "ci") { const config = await loadJson(options.config); const evidence = {}; if (config.report) { evidence.report = await loadJson(config.report); evidence.verification = verifyReport(evidence.report); } if (config.scan) evidence.scan = await scanContract(config.scan); if (config.previous && config.current) evidence.comparison = compareReports(await loadJson(config.previous), await loadJson(config.current)); const result = policyResult(config, evidence); return { exitCode: result.exitCode, output: { kind: "chainready-ci-result", ...result, evidence } }; }
  throw new Error("Usage: chainready <scan|verify|compare|ci> [options]");
}
