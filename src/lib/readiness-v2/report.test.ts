import { describe, expect, it, vi } from "vitest";
import { readinessReportSchema } from "./types";

vi.mock("@/lib/onchain/scan", () => ({
  scanContract: vi.fn(async () => ({
    address: "0x0000000000000000000000000000000000000001",
    checks: [
      { id: "address", title: "Address", status: "pass", summary: "Valid.", detail: "Checksum address." },
      { id: "network", title: "Network", status: "pass", summary: "Matched.", detail: "QIE chain ID matched." },
      { id: "bytecode", title: "Bytecode", status: "pass", summary: "Deployed.", detail: "Runtime bytecode exists." },
      { id: "bytecode-hash", title: "Bytecode hash", status: "pass", summary: "Hashed.", detail: "Hash recorded." },
      { id: "verification", title: "Verification", status: "pass", summary: "Verified.", detail: "Explorer source matched." },
      { id: "abi", title: "ABI", status: "pass", summary: "Available.", detail: "Explorer ABI exists." },
      { id: "rpc", title: "RPC", status: "pass", summary: "Healthy.", detail: "RPC responded." },
    ],
  })),
}));

vi.mock("./github", async (importOriginal) => {
  const original = await importOriginal<typeof import("./github")>();
  return { ...original, inspectGithubRepository: vi.fn(async () => ({ url: "https://github.com/example/project", fullName: "example/project", exists: true, isPublic: true, readme: true, license: "MIT", latestCommit: { sha: "abcdef123456", message: "Release", date: "2026-01-01T00:00:00Z", url: "https://github.com/example/project/commit/abcdef123456" }, declaredCommitExists: true, declaredCommitUrl: "https://github.com/example/project/commit/abcdef1", ciIndicators: ["1 GitHub Actions workflow(s)"], testIndicators: ["tests"], error: null })) };
});

describe("generateReadinessReport", () => {
  it("creates a schema-valid reusable report", async () => {
    const { generateReadinessReport } = await import("./report");
    const report = await generateReadinessReport({ projectName: "Example", network: "testnet", contractAddress: "0x0000000000000000000000000000000000000001", githubRepository: "https://github.com/example/project", expectedCommit: "abcdef1", applicationUrl: "https://example.com", now: new Date("2026-01-02T00:00:00Z") });
    expect(readinessReportSchema.safeParse(report).success).toBe(true);
    expect(report.integrity.canonicalization).toBe("RFC8785");
    expect(report.integrity.reportHash).toMatch(/^0x[0-9a-f]{64}$/);
    expect(report.summary.recommendation).toBe("ready");
    expect(report.links.github).toBe("https://github.com/example/project");
  });
});

