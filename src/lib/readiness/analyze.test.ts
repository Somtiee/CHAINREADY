import { describe, expect, it } from "vitest";
import { analyzeSource, extractFunctions, stripComments } from "./analyze";
import { buildDemoReport, DEMO_CONTRACT_SOURCE } from "./demo";
import { gradeForScore, scoreChecks } from "./score";
import type { ReadinessCheck } from "./types";

const cleanSource = `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

contract CleanVault {
    address public owner;
    mapping(address => uint256) public balances;

    event Deposit(address indexed account, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function deposit() external payable {
        balances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }
}
`;

function checkById(checks: ReadinessCheck[], id: string) {
  return checks.find((check) => check.id === id);
}

describe("stripComments", () => {
  it("removes comments while preserving strings and line count", () => {
    const source = `// tx.origin in a comment\nstring memory note = "// not a comment";\n/* block\ncomment */`;
    const stripped = stripComments(source);
    expect(stripped).not.toContain("tx.origin");
    expect(stripped).toContain('"// not a comment"');
    expect(stripped.split("\n")).toHaveLength(source.split("\n").length);
  });
});

describe("extractFunctions", () => {
  it("extracts named functions with their bodies", () => {
    const functions = extractFunctions(cleanSource);
    expect(functions.map((fn) => fn.name)).toContain("deposit");
    expect(functions.find((fn) => fn.name === "deposit")?.body).toContain("balances");
  });
});

describe("analyzeSource", () => {
  it("detects high-impact demo findings", () => {
    const report = buildDemoReport();
    const txOrigin = checkById(report.checks, "tx-origin");
    const selfdestruct = checkById(report.checks, "selfdestruct");
    const access = checkById(report.checks, "access-control");

    expect(txOrigin?.status).toBe("fail");
    expect(selfdestruct?.status).toBe("fail");
    expect(access?.status).toBe("warn");
    expect(report.score).toBeLessThanOrEqual(64);
    expect(["at-risk", "blocked"]).toContain(report.grade);
    expect(report.summary.high).toBeGreaterThanOrEqual(2);
    expect(report.disclaimer).toContain("not a security audit");
  });

  it("scores a conservative contract higher than the demo", () => {
    const clean = analyzeSource(cleanSource, {
      network: "testnet",
      contractName: "CleanVault.sol",
      id: "rep_clean",
      now: new Date("2026-11-22T00:00:00.000Z"),
    });
    const demo = buildDemoReport();
    expect(clean.score).toBeGreaterThan(demo.score);
    expect(clean.score).toBeGreaterThanOrEqual(70);
    expect(checkById(clean.checks, "access-control")).toBeUndefined();
    expect(clean.categories.find((category) => category.id === "access")?.applicable).toBe(
      false,
    );
    expect(checkById(clean.checks, "tx-origin")?.status).toBe("pass");
  });

  it("flags embedded key material as critical and caps the score", () => {
    const source = `${cleanSource}\n// deployment helper\ncontract Leaky { string private secretKey = "0x${"a".repeat(
      64,
    )}"; }`;
    const report = analyzeSource(source, {
      network: "mainnet",
      contractName: "Leaky.sol",
      id: "rep_leaky",
      now: new Date("2026-11-22T00:00:00.000Z"),
    });
    expect(checkById(report.checks, "embedded-secrets")?.status).toBe("fail");
    expect(report.score).toBeLessThanOrEqual(39);
    expect(report.grade).toBe("blocked");
  });

  it("flags missing SPDX, floating pragmas, and debug imports", () => {
    const source = `pragma solidity ^0.8.19;\nimport "hardhat/console.sol";\ncontract Demo { function ping() external { console.log("ping"); } }`;
    const report = analyzeSource(source, {
      network: "testnet",
      contractName: "Demo.sol",
      id: "rep_pragma",
      now: new Date("2026-11-22T00:00:00.000Z"),
    });

    expect(checkById(report.checks, "spdx-license")?.status).toBe("warn");
    expect(checkById(report.checks, "floating-pragma")?.status).toBe("warn");
    expect(checkById(report.checks, "debug-imports")?.status).toBe("fail");
  });

  it("does not execute or require source code to be valid Solidity", () => {
    const report = analyzeSource("not solidity at all", {
      network: "testnet",
      contractName: "Broken.sol",
      id: "rep_broken",
      now: new Date("2026-11-22T00:00:00.000Z"),
    });
    expect(report.checks.length).toBeGreaterThan(0);
    expect(checkById(report.checks, "pragma")?.status).toBe("fail");
  });

  it("preserves the source stats and analyzer metadata", () => {
    const report = buildDemoReport();
    expect(report.sourceStats.lines).toBe(DEMO_CONTRACT_SOURCE.split("\n").length);
    expect(report.analyzer.version).toBe("0.1.0");
    expect(report.schemaVersion).toBe("1.0");
  });
});

describe("scoreChecks", () => {
  it("maps score bands to grades", () => {
    expect(gradeForScore(90)).toBe("low-risk");
    expect(gradeForScore(70)).toBe("review");
    expect(gradeForScore(50)).toBe("at-risk");
    expect(gradeForScore(49)).toBe("blocked");
  });

  it("excludes informational checks from scoring", () => {
    const checks: ReadinessCheck[] = [
      {
        id: "info",
        title: "Info",
        category: "code-quality",
        severity: "info",
        weight: 0,
        status: "info",
        summary: "Note",
        detail: "Note",
      },
    ];
    const result = scoreChecks(checks);
    expect(result.score).toBe(0);
    expect(result.categories.every((category) => !category.applicable)).toBe(true);
    expect(result.summary.info).toBe(1);
  });
});
