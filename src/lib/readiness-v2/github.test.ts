import { afterEach, describe, expect, it, vi } from "vitest";
import { inspectGithubRepository, parseGithubRepository } from "./github";

afterEach(() => vi.unstubAllGlobals());

describe("GitHub validation", () => {
  it("accepts only canonical public GitHub repository URLs", () => {
    expect(parseGithubRepository("https://github.com/openai/openai-node.git").url).toBe("https://github.com/openai/openai-node");
    expect(() => parseGithubRepository("https://example.com/openai/openai-node")).toThrow();
  });

  it("reports a missing public repository without inventing evidence", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 404 })));
    const result = await inspectGithubRepository("https://github.com/example/missing");
    expect(result.exists).toBe(false);
    expect(result.readme).toBeNull();
  });

  it("captures public metadata and declared commit evidence", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      const json = url.endsWith("/readme") ? { name: "README.md" } : url.endsWith("/license") ? { license: { spdx_id: "MIT" } } : url.includes("commits?per_page") ? [{ sha: "abcdef1234567890", commit: { message: "Release", author: { date: "2026-01-01T00:00:00Z" } } }] : url.includes("/commits/") ? { sha: "abcdef1" } : url.endsWith("/contents") ? [{ name: "tests" }, { name: "hardhat.config.ts" }] : url.includes("actions/workflows") ? { total_count: 1 } : { private: false };
      return Response.json(json);
    }));
    const result = await inspectGithubRepository("https://github.com/example/project", "abcdef1");
    expect(result.isPublic).toBe(true);
    expect(result.license).toBe("MIT");
    expect(result.declaredCommitExists).toBe(true);
    expect(result.testIndicators).toContain("tests");
  });
});

