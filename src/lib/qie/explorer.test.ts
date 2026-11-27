import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QIE_NETWORKS } from "@/lib/qie";
import { RequestBudget } from "@/lib/qie/budget";
import { clearQieCache } from "@/lib/qie/cache";
import { getAddressInfo, getExplorerStatus } from "@/lib/qie/explorer";

const ADDRESS = "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5";

describe("QIE explorer client", () => {
  beforeEach(() => {
    clearQieCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("validates and normalizes address metadata", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({
        hash: ADDRESS,
        is_contract: true,
        is_verified: true,
        name: "QUSDC",
        creation_transaction_hash: null,
        creator_address_hash: null,
        proxy_type: null,
        implementations: [],
        token: {
          address: ADDRESS,
          name: "QUSDC",
          symbol: "QUSDC",
          decimals: "6",
          total_supply: "1000000",
          type: "ERC-20",
          holders: "10",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const first = await getAddressInfo(QIE_NETWORKS.mainnet, ADDRESS);
    const second = await getAddressInfo(QIE_NETWORKS.mainnet, ADDRESS);

    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.data.token?.decimals).toBe(6);
      expect(first.data.isVerified).toBe(true);
      expect(first.cached).toBe(false);
    }
    expect(second.ok && second.cached).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("fails closed when the explorer schema is unexpected", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ unexpected: true })));
    const result = await getExplorerStatus(QIE_NETWORKS.mainnet);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("expected schema");
  });

  it("honors an expired deadline without making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await getExplorerStatus(QIE_NETWORKS.mainnet, {
      deadline: Date.now() - 1,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("deadline");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("honors the shared scan request budget", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await getExplorerStatus(QIE_NETWORKS.mainnet, {
      budget: new RequestBudget(0),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("budget");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
