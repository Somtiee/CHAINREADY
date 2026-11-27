import { describe, expect, it } from "vitest";
import { CHAIN_READY_REGISTRY_ABI, registryCommitmentKey } from "./registry";

const reference = { publisher: "0x0000000000000000000000000000000000000001" as const, projectId: `0x${"1".repeat(64)}` as const, releaseId: `0x${"2".repeat(64)}` as const };
describe("ChainReady registry ABI", () => {
  it("derives the Solidity abi.encode commitment key", () => { expect(registryCommitmentKey(reference)).toMatch(/^0x[0-9a-f]{64}$/); });
  it("matches the deployed update and revoke event shapes", () => {
    const updated = CHAIN_READY_REGISTRY_ABI.find((item) => item.type === "event" && item.name === "ReleaseUpdated");
    const revoked = CHAIN_READY_REGISTRY_ABI.find((item) => item.type === "event" && item.name === "ReleaseRevoked");
    expect(updated && "inputs" in updated ? updated.inputs.map((input) => [input.name, input.type, input.indexed]) : []).toEqual([
      ["commitmentKey", "bytes32", true], ["publisher", "address", true], ["previousReportHash", "bytes32", true], ["reportHash", "bytes32", false], ["scannedChainId", "uint64", false], ["scanBlock", "uint64", false], ["schemaVersion", "bytes16", false], ["publishedAt", "uint64", false],
    ]);
    expect(revoked && "inputs" in revoked ? revoked.inputs.map((input) => [input.name, input.type, input.indexed]) : []).toEqual([
      ["commitmentKey", "bytes32", true], ["publisher", "address", true], ["reportHash", "bytes32", true], ["revokedAt", "uint64", false],
    ]);
  });
});
