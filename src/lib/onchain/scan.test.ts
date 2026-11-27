import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAddressInfo, getSmartContract } from "@/lib/qie/explorer";
import { probeRpc, rpcCall } from "@/lib/qie/rpc";
import { scanContract } from "@/lib/onchain/scan";

vi.mock("@/lib/qie/explorer", () => ({
  getAddressInfo: vi.fn(),
  getSmartContract: vi.fn(),
  getTransaction: vi.fn(),
}));

vi.mock("@/lib/qie/rpc", () => ({
  probeRpc: vi.fn(),
  rpcCall: vi.fn(),
}));

const ADDRESS = "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5";
const ENDPOINT = "https://rpc1mainnet.qie.digital";

function explorerOk<T>(data: T) {
  return {
    ok: true as const,
    data,
    latencyMs: 1,
    url: "https://mainnet.qie.digital/api/v2/test",
    cached: false,
  };
}

function explorerFailure() {
  return {
    ok: false as const,
    error: "Explorer unavailable",
    latencyMs: 1,
    url: "https://mainnet.qie.digital/api/v2/test",
    status: 503,
    notFound: false,
  };
}

function rpcOk(result: unknown) {
  return {
    ok: true as const,
    result,
    endpoint: ENDPOINT,
    latencyMs: 1,
    cached: false,
  };
}

function rpcRevert() {
  return {
    ok: false as const,
    latencyMs: 1,
    error: {
      kind: "revert" as const,
      message: "execution reverted",
      endpoint: ENDPOINT,
      retryable: false,
    },
  };
}

describe("scanContract", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(probeRpc).mockResolvedValue({
      ok: true,
      endpoint: ENDPOINT,
      chainId: 1990,
      latencyMs: 1,
      attempts: [{ url: ENDPOINT, ok: true, chainId: 1990, latencyMs: 1 }],
    });
  });

  it("reports an EOA as a failed bytecode check with non-applicable contract checks", async () => {
    vi.mocked(getAddressInfo).mockResolvedValue(
      explorerOk({
        hash: ADDRESS,
        isContract: false,
        isVerified: false,
        name: null,
        creationTransactionHash: null,
        creatorAddressHash: null,
        proxyType: null,
        implementations: [],
        token: null,
      }),
    );
    vi.mocked(getSmartContract).mockResolvedValue(explorerFailure());
    vi.mocked(rpcCall).mockImplementation(async (_network, method) => {
      if (method === "eth_getCode") return rpcOk("0x") as never;
      if (method === "eth_blockNumber") return rpcOk("0x10") as never;
      if (method === "eth_gasPrice") return rpcOk("0x3b9aca00") as never;
      throw new Error(`Unexpected RPC method ${method}`);
    });

    const result = await scanContract({ network: "mainnet", address: ADDRESS });
    const byId = Object.fromEntries(result.checks.map((item) => [item.id, item]));

    expect(byId.bytecode.status).toBe("fail");
    expect(byId["bytecode-hash"].status).toBe("not-applicable");
    expect(byId.verification.status).toBe("not-applicable");
    expect(byId.erc20.status).toBe("not-applicable");
    expect(result.contract.isContract).toBe(false);
    expect(result.verdict).toBe("fail");
  });

  it("hashes verified runtime bytecode and does not pass conflicting ERC-20 evidence", async () => {
    vi.mocked(getAddressInfo).mockResolvedValue(
      explorerOk({
        hash: ADDRESS,
        isContract: true,
        isVerified: true,
        name: "QUSDC",
        creationTransactionHash: null,
        creatorAddressHash: null,
        proxyType: null,
        implementations: [],
        token: {
          address: ADDRESS,
          name: "QUSDC",
          symbol: "QUSDC",
          decimals: 6,
          totalSupply: "1000000",
          type: "ERC-20",
          holders: "1",
        },
      }),
    );
    vi.mocked(getSmartContract).mockResolvedValue(
      explorerOk({
        name: "QUSDC",
        abi: [
          {
            type: "function",
            name: "balanceOf",
            inputs: [{ name: "account", type: "address" }],
          },
        ],
        sourceCode: "contract QUSDC {}",
        deployedBytecode: "0x6000",
        creationBytecode: null,
        compilerVersion: "v0.8.20",
        verifiedAt: "2026-01-21T12:11:49Z",
        isVerified: true,
        isFullyVerified: true,
        isPartiallyVerified: false,
        proxyType: null,
        implementations: [],
        language: "solidity",
        licenseType: "mit",
        transactionHash: null,
      }),
    );
    vi.mocked(rpcCall).mockImplementation(async (_network, method) => {
      if (method === "eth_getCode") return rpcOk("0x6000") as never;
      if (method === "eth_blockNumber") return rpcOk("0x10") as never;
      if (method === "eth_gasPrice") return rpcOk("0x3b9aca00") as never;
      if (method === "eth_getStorageAt") return rpcOk(`0x${"0".repeat(64)}`) as never;
      if (method === "eth_call") return rpcRevert() as never;
      throw new Error(`Unexpected RPC method ${method}`);
    });

    const result = await scanContract({ network: "mainnet", address: ADDRESS });
    const byId = Object.fromEntries(result.checks.map((item) => [item.id, item]));

    expect(byId.bytecode.status).toBe("pass");
    expect(byId["bytecode-hash"].status).toBe("pass");
    expect(result.contract.bytecodeHash).toMatch(/^0x[0-9a-f]{64}$/);
    expect(result.contract.bytecodeMatchesExplorer).toBe(true);
    expect(byId.verification.status).toBe("pass");
    expect(byId.abi.status).toBe("pass");
    expect(byId.erc20.status).toBe("warn");
    expect(byId.erc20.detail).toContain("not treated as passing");
  });

  it("uses UNKNOWN when RPC and explorer evidence are unavailable", async () => {
    vi.mocked(probeRpc).mockResolvedValue({
      ok: false,
      endpoint: null,
      chainId: null,
      latencyMs: 1,
      attempts: [],
      error: "No endpoint answered",
    });
    vi.mocked(getAddressInfo).mockResolvedValue(explorerFailure());
    vi.mocked(getSmartContract).mockResolvedValue(explorerFailure());

    const result = await scanContract({ network: "mainnet", address: ADDRESS });
    const byId = Object.fromEntries(result.checks.map((item) => [item.id, item]));

    expect(byId.address.status).toBe("pass");
    expect(byId.network.status).toBe("unknown");
    expect(byId.bytecode.status).toBe("unknown");
    expect(byId.verification.status).toBe("unknown");
    expect(byId.rpc.status).toBe("unknown");
    expect(result.verdict).toBe("incomplete");
  });
});
