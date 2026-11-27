import { describe, expect, it } from "vitest";
import type { ReadinessReport } from "@/lib/readiness-v2/types";
import { formatPassportReference, parsePassportReference } from "./registry";
import { classifyPassportVerification } from "./verification";

const report = { project: { network: "testnet" }, integrity: { reportHash: `0x${"a".repeat(64)}` } } as ReadinessReport;

describe("passport verification", () => {
  it("round-trips a portable passport identifier", () => {
    const reference = { network: "testnet" as const, publisher: "0x0000000000000000000000000000000000000001" as const, projectId: `0x${"1".repeat(64)}` as const, releaseId: `0x${"2".repeat(64)}` as const };
    expect(parsePassportReference(formatPassportReference(reference))).toEqual(reference);
  });

  it("classifies matching, altered, revoked, wrong-network, missing, and unavailable evidence", () => {
    const hash = report.integrity.reportHash;
    expect(classifyPassportVerification({ report, selectedNetwork: report.project.network, computedHash: hash, commitment: { reportHash: hash, revoked: false } })).toBe("verified");
    expect(classifyPassportVerification({ report, selectedNetwork: report.project.network, computedHash: `0x${"0".repeat(64)}`, commitment: { reportHash: hash, revoked: false } })).toBe("modified");
    expect(classifyPassportVerification({ report, selectedNetwork: report.project.network, computedHash: hash, commitment: { reportHash: hash, revoked: true } })).toBe("revoked");
    expect(classifyPassportVerification({ report, selectedNetwork: report.project.network === "testnet" ? "mainnet" : "testnet", computedHash: hash })).toBe("wrong-network");
    expect(classifyPassportVerification({ report, selectedNetwork: report.project.network, computedHash: hash, commitment: null })).toBe("missing");
    expect(classifyPassportVerification({ report, selectedNetwork: report.project.network, computedHash: hash, unavailable: true })).toBe("unavailable");
  });
});
