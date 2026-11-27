import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));
const select = vi.fn(); const rpc = vi.fn(); const createSession = vi.fn(async (address: string) => ({ address, qieId: null, expiresAt: "2026-01-08T00:00:00.000Z" })); const insert = vi.fn();
vi.mock("@/lib/auth/supabase", () => ({ db: { select, rpc, insert } }));
vi.mock("@/lib/auth/session", () => ({ createSession }));
vi.mock("viem", async (original) => ({ ...(await original<typeof import("viem")>()), verifyMessage: vi.fn(async () => true) }));
const address = "0x0000000000000000000000000000000000000001"; const nonce = "a".repeat(32); const message = "challenge"; const signature = `0x${"1".repeat(130)}`;
function request() { return new Request("http://localhost/api/auth/verify", { method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" }, body: JSON.stringify({ address, nonce, message, signature }) }); }
describe("wallet signature verification", () => {
  beforeEach(() => { vi.clearAllMocks(); select.mockResolvedValue([{ message }]); rpc.mockResolvedValue(true); insert.mockResolvedValue([]); });
  it("creates a session only after atomically consuming the nonce", async () => { const { POST } = await import("./route"); const response = await POST(request()); expect(response.status).toBe(200); expect(rpc).toHaveBeenCalledOnce(); expect(createSession).toHaveBeenCalledOnce(); }, 15_000);
  it("rejects an expired challenge", async () => { select.mockResolvedValue([]); const { POST } = await import("./route"); expect((await POST(request())).status).toBe(401); expect(createSession).not.toHaveBeenCalled(); }, 15_000);
  it("rejects replay when atomic nonce consumption returns false", async () => { rpc.mockResolvedValue(false); const { POST } = await import("./route"); expect((await POST(request())).status).toBe(401); expect(createSession).not.toHaveBeenCalled(); }, 15_000);
});

