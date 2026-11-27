import { describe, expect, it } from "vitest";
import { scoreReadiness } from "./score";
import type { ReadinessCheck } from "./types";

function check(id: string, status: ReadinessCheck["status"], mandatory = false): ReadinessCheck {
  return { id, category: "deployment", title: id, status, mandatory, critical: mandatory, explanation: "Evidence", evidence: [], recommendation: "Fix" };
}

describe("scoreReadiness", () => {
  it("excludes not-applicable optional checks", () => {
    const result = scoreReadiness([check("pass", "pass"), check("optional", "not-applicable")]);
    expect(result.score).toBe(100);
    expect(result.evidenceCoverage).toBe(100);
  });

  it("never returns ready when mandatory evidence is unknown", () => {
    const result = scoreReadiness([check("deployment", "unknown", true), check("other", "pass")]);
    expect(result.recommendation).toBe("incomplete");
    expect(result.blockingCheckIds).toEqual(["deployment"]);
  });

  it("marks a mandatory failure not ready", () => {
    expect(scoreReadiness([check("bytecode", "fail", true)]).recommendation).toBe("not-ready");
  });
});

