import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { QieNetwork } from "@/lib/qie";
import { RequestBudget } from "@/lib/qie/budget";
import { clearQieCache } from "@/lib/qie/cache";
import { probeRpc, rpcCall } from "@/lib/qie/rpc";

const network: QieNetwork = {
  id: "testnet",
  name: "QIE Testnet",
  shortName: "Testnet",
  chainId: 1983,
  chainIdHex: "0x7bf",
  rpcUrl: "https://rpc.invalid/primary",
  fallbackRpcUrl: "https://rpc.invalid/fallback",
  rpcUrls: ["https://rpc.invalid/primary", "https://rpc.invalid/fallback"],
  explorerUrl: "https://explorer.invalid",
  faucetUrl: null,
  nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
  testnet: true,
  description: "Test",
};

function rpcResponse(result: unknown) {
  return Response.json({ jsonrpc: "2.0", id: 1, result });
}

describe("QIE RPC client", () => {
  beforeEach(() => clearQieCache());
  afterEach(() => vi.unstubAllGlobals());

  it("rejects endpoints that report the wrong chain and selects a valid fallback", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) =>
        String(input).includes("primary")
          ? rpcResponse("0x1")
          : rpcResponse("0x7bf"),
      ),
    );

    const result = await probeRpc(network, { force: true });
    expect(result.ok).toBe(true);
    expect(result.endpoint).toBe(network.fallbackRpcUrl);
    expect(result.chainId).toBe(1983);
  });

  it("reports a chain mismatch when no endpoint is valid", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => rpcResponse("0x1")));
    const result = await probeRpc(network, { force: true });
    expect(result.ok).toBe(false);
    expect(result.chainId).toBe(1);
    expect(result.error).toContain("expected 1983");
  });

  it("caches successful read calls without consuming another budget unit", async () => {
    const fetchMock = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { method: string };
      return rpcResponse(body.method === "eth_chainId" ? "0x7bf" : "0x10");
    });
    vi.stubGlobal("fetch", fetchMock);
    const budget = new RequestBudget(2);

    const first = await rpcCall<string>(network, "eth_blockNumber", [], {
      budget,
      cacheTtlMs: 1_000,
    });
    const second = await rpcCall<string>(network, "eth_blockNumber", [], {
      budget,
      cacheTtlMs: 1_000,
    });

    expect(first.ok && first.result).toBe("0x10");
    expect(second.ok && second.cached).toBe(true);
    expect(budget.usedCount).toBe(1);
  });

  it("returns a budget error before probing the network", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await rpcCall(network, "eth_getCode", [ADDRESS], {
      budget: new RequestBudget(0),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe("budget");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

const ADDRESS = "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5";
