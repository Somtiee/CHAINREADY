import { beforeEach, describe, expect, it, vi } from "vitest";
import { scanContract } from "@/lib/onchain/scan";
import { resetRateLimit } from "@/lib/rate-limit";
import { POST } from "@/app/api/contract/scan/route";

vi.mock("next/server", () => ({ connection: vi.fn(async () => undefined) }));

vi.mock("@/lib/onchain/scan", () => {
  class ContractScanInputError extends Error {}
  return {
    ContractScanInputError,
    scanContract: vi.fn(),
  };
});

const ADDRESS = "0x3f43da82ec9a4f5285f10faf1f26eca7319e5da5";

function request(body: string, contentType = "application/json") {
  return new Request("http://localhost/api/contract/scan", {
    method: "POST",
    headers: {
      "content-type": contentType,
      "x-forwarded-for": "203.0.113.10",
    },
    body,
  });
}

describe("POST /api/contract/scan", () => {
  beforeEach(() => {
    resetRateLimit();
    vi.clearAllMocks();
  });

  it("rejects unsupported content types", async () => {
    const response = await POST(request("network=mainnet", "text/plain"));
    expect(response.status).toBe(415);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects invalid addresses before starting a scan", async () => {
    const response = await POST(
      request(JSON.stringify({ network: "mainnet", address: "0x1234" })),
    );
    expect(response.status).toBe(400);
    expect(vi.mocked(scanContract)).not.toHaveBeenCalled();
  });

  it("normalizes a valid address and returns the scan result", async () => {
    vi.mocked(scanContract).mockResolvedValue({ kind: "onchain-readiness" } as never);
    const response = await POST(
      request(JSON.stringify({ network: "mainnet", address: ADDRESS })),
    );

    expect(response.status).toBe(200);
    expect(vi.mocked(scanContract)).toHaveBeenCalledWith({
      network: "mainnet",
      address: "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5",
    });
    expect(await response.json()).toEqual({ kind: "onchain-readiness" });
  });

  it("rate limits the eleventh request in a one-minute window", async () => {
    const invalidBody = JSON.stringify({ network: "mainnet", address: "0x1234" });
    for (let index = 0; index < 10; index += 1) {
      expect((await POST(request(invalidBody))).status).toBe(400);
    }

    const response = await POST(request(invalidBody));
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).not.toBeNull();
    expect(response.headers.get("x-ratelimit-remaining")).toBe("0");
  });
});
