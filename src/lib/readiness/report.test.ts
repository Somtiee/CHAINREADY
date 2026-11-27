import { describe, expect, it } from "vitest";
import { buildDemoReport, DEMO_CONTRACT_SOURCE } from "./demo";
import {
  canonicalReport,
  hashReport,
  normalizeSource,
  sealReport,
  stableStringify,
  verifyReportPayload,
} from "./report";

async function sealedDemo() {
  return sealReport(buildDemoReport(), DEMO_CONTRACT_SOURCE);
}

describe("report sealing", () => {
  it("normalizes source line endings before hashing", () => {
    expect(normalizeSource("\uFEFFa\r\nb\rc")).toBe("a\nb\nc");
  });

  it("seals a report with stable source and report hashes", async () => {
    const sealed = await sealedDemo();
    expect(sealed.sourceHash).toMatch(/^[a-f0-9]{64}$/);
    expect(sealed.reportHash).toMatch(/^[a-f0-9]{64}$/);
    expect(await hashReport(sealed)).toBe(sealed.reportHash);
  });

  it("canonical form excludes the report hash", async () => {
    const sealed = await sealedDemo();
    expect(canonicalReport(sealed)).not.toHaveProperty("reportHash");
    expect(stableStringify({ b: 1, a: 2 })).toBe('{"a":2,"b":1}');
  });

  it("verifies a sealed report and recomputes its score", async () => {
    const sealed = await sealedDemo();
    const result = await verifyReportPayload(JSON.stringify(sealed));
    expect(result.ok).toBe(true);
    expect(result.report?.id).toBe(sealed.id);
    expect(result.checks.find((check) => check.id === "hash")?.status).toBe("pass");
    expect(result.checks.find((check) => check.id === "score")?.status).toBe("pass");
    expect(result.checks.find((check) => check.id === "authenticity")?.status).toBe("warn");
  });

  it("rejects a tampered score", async () => {
    const sealed = await sealedDemo();
    const tampered = { ...sealed, score: 99 };
    const result = await verifyReportPayload(tampered);
    expect(result.ok).toBe(false);
    expect(result.checks.find((check) => check.id === "hash")?.status).toBe("fail");
  });

  it("rejects malformed JSON and schema mismatches", async () => {
    const invalidJson = await verifyReportPayload("{not json");
    expect(invalidJson.ok).toBe(false);
    expect(invalidJson.checks[0].status).toBe("fail");

    const wrongSchema = await verifyReportPayload({ hello: "world" });
    expect(wrongSchema.ok).toBe(false);
    expect(wrongSchema.checks[0].id).toBe("schema");
  });
});
