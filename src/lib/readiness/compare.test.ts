import { describe, expect, it } from "vitest";
import { analyzeSource } from "./analyze";
import { compareReports } from "./compare";
import { DEMO_CONTRACT_SOURCE } from "./demo";

const GOOD_SOURCE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Vault is Ownable, ReentrancyGuard {
    mapping(address => uint256) public balances;

    event Deposit(address indexed account, uint256 amount);

    constructor() Ownable(msg.sender) {}

    function deposit() external payable {
        balances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external nonReentrant {
        require(balances[msg.sender] >= amount, "insufficient balance");
        balances[msg.sender] -= amount;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "transfer failed");
    }
}
`;

function report(source: string, date: string) {
  return analyzeSource(source, {
    network: "testnet",
    contractName: "Vault.sol",
    now: new Date(date),
  });
}

describe("compareReports", () => {
  it("reports a score delta and grade transition", () => {
    const base = report(DEMO_CONTRACT_SOURCE, "2026-11-01T00:00:00.000Z");
    const current = report(GOOD_SOURCE, "2026-11-02T00:00:00.000Z");
    const comparison = compareReports(base, current);

    expect(comparison.scoreDelta).toBe(current.score - base.score);
    expect(comparison.scoreDelta).toBeGreaterThan(0);
    expect(comparison.baseGrade).toBe(base.grade);
    expect(comparison.currentGrade).toBe(current.grade);
  });

  it("classifies improved checks and preserves category deltas", () => {
    const base = report(DEMO_CONTRACT_SOURCE, "2026-11-01T00:00:00.000Z");
    const current = report(GOOD_SOURCE, "2026-11-02T00:00:00.000Z");
    const comparison = compareReports(base, current);

    expect(comparison.improvements.length).toBeGreaterThan(0);
    expect(comparison.categories).toHaveLength(5);
    for (const category of comparison.categories) {
      if (category.base !== null && category.current !== null) {
        expect(category.delta).toBe(category.current - category.base);
      }
    }
  });

  it("detects a regression when a guarded check is removed", () => {
    const base = report(GOOD_SOURCE, "2026-11-01T00:00:00.000Z");
    const current = report(DEMO_CONTRACT_SOURCE, "2026-11-02T00:00:00.000Z");
    const comparison = compareReports(base, current);

    expect(comparison.scoreDelta).toBeLessThan(0);
    expect(comparison.regressions.length).toBeGreaterThan(0);
    expect(comparison.regressions.every((change) => change.kind === "regressed")).toBe(true);
  });

  it("returns zero deltas for the same report", () => {
    const single = report(GOOD_SOURCE, "2026-11-01T00:00:00.000Z");
    const comparison = compareReports(single, single);

    expect(comparison.scoreDelta).toBe(0);
    expect(comparison.gradeChanged).toBe(false);
    expect(comparison.regressions).toHaveLength(0);
    expect(comparison.added).toHaveLength(0);
    expect(comparison.removed).toHaveLength(0);
  });
});
