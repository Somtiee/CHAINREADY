import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { compareReports, runCommand, verifyReport } from "../../../cli/core.mjs";

const report = { schemaVersion: "1.0", kind: "onchain-readiness", generatedAt: "2026-11-23T00:00:00.000Z", network: "testnet", address: "0x0000000000000000000000000000000000000001", verdict: "pass", summary: { pass: 1, warn: 0, fail: 0, unknown: 0, "not-applicable": 0 }, checks: [], contract: { bytecodeHash: "0xaaa", implementations: [], ownerAddresses: [], privilegedFunctions: [], verification: "verified", erc20: null } };

describe("ChainReady CLI", () => {
  it("verifies supported on-chain evidence without claiming a seal", () => { expect(verifyReport(report)).toMatchObject({ ok: true, kind: "onchain-readiness" }); });
  it("compares reports and reports bytecode drift", () => { const result = compareReports(report, { ...report, contract: { ...report.contract, bytecodeHash: "0xbbb" } }); expect(result.summary.changed).toBe(1); expect(result.summary.warnings).toBe(1); });
  it("uses deterministic CI exit codes for policy failures and unavailable evidence", async () => { const directory = await mkdtemp(join(tmpdir(), "chainready-cli-")); const reportPath = join(directory, "report.json"); const failConfigPath = join(directory, "fail.json"); const unavailableConfigPath = join(directory, "unavailable.json"); await writeFile(reportPath, JSON.stringify(report)); await writeFile(failConfigPath, JSON.stringify({ report: reportPath, policy: { allowedRecommendations: ["fail"] } })); await writeFile(unavailableConfigPath, JSON.stringify({ report: reportPath, policy: { minimumScore: 80 } })); expect((await runCommand(["ci", "--config", failConfigPath])).exitCode).toBe(1); expect((await runCommand(["ci", "--config", unavailableConfigPath])).exitCode).toBe(2); });
});
