import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));
const { insert } = vi.hoisted(() => ({ insert: vi.fn(async () => [{ id: "project" }]) }));
vi.mock("@/lib/auth/supabase", () => ({ db: { insert } }));
vi.mock("@/lib/auth/session", () => ({ requireSession: vi.fn(async () => ({ address: "0x1111111111111111111111111111111111111111" })) }));
vi.mock("@/lib/cloud/data", () => ({ listProjects: vi.fn(async () => []) }));
import { POST } from "./route";
describe("cloud project ownership", () => {
  beforeEach(() => vi.clearAllMocks());
  it("ignores client ownership and assigns the authenticated wallet", async () => { const response = await POST(new Request("http://localhost/api/account/projects", { method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" }, body: JSON.stringify({ name: "Owned project", description: "", network: "testnet", contractAddress: null }) })); expect(response.status).toBe(201); expect(insert).toHaveBeenCalledWith("developer_projects", expect.objectContaining({ owner_address: "0x1111111111111111111111111111111111111111" })); });
});

