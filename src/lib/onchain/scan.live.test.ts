import { describe, expect, it } from "vitest";
import { scanContract } from "@/lib/onchain/scan";

const QUSDC = "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5";
const runLive = process.env.RUN_QIE_LIVE_TESTS === "1";

describe.runIf(runLive)("live QIE contract scanning", () => {
  it(
    "reads the official QUSDC contract on QIE Mainnet",
    async () => {
      const result = await scanContract({
        network: "mainnet",
        address: QUSDC,
        deadlineMs: 30_000,
      });
      const checks = Object.fromEntries(result.checks.map((check) => [check.id, check]));

      expect(result.chainId).toBe(1990);
      expect(result.address).toBe(QUSDC);
      expect(checks.network.status).toBe("pass");
      expect(checks.rpc.status).toBe("pass");
      expect(checks.bytecode.status).toBe("pass");
      expect(result.contract.bytecodeHash).toMatch(/^0x[0-9a-f]{64}$/);
      expect(checks["official-token"].status).not.toBe("fail");
    },
    40_000,
  );

  it(
    "confirms the QIE Testnet chain without assuming the address is a contract",
    async () => {
      const result = await scanContract({
        network: "testnet",
        address: QUSDC,
        deadlineMs: 30_000,
      });
      const checks = Object.fromEntries(result.checks.map((check) => [check.id, check]));

      expect(result.chainId).toBe(1983);
      expect(checks.network.status).toBe("pass");
      expect(checks.rpc.status).toBe("pass");
      expect(checks.bytecode.status).not.toBe("unknown");
    },
    40_000,
  );
});
