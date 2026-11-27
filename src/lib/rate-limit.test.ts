import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { consumeSharedRateLimit, resetRateLimit } from "@/lib/rate-limit";

const originalEnvironment = {
  url: process.env.SUPABASE_URL,
  secret: process.env.SUPABASE_SECRET_KEY,
  legacySecret: process.env.SUPABASE_SERVICE_ROLE_KEY,
  hashSecret: process.env.RATE_LIMIT_HASH_SECRET,
};

function restore(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

describe("shared rate limiting", () => {
  beforeEach(() => {
    resetRateLimit();
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.RATE_LIMIT_HASH_SECRET;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    restore("SUPABASE_URL", originalEnvironment.url);
    restore("SUPABASE_SECRET_KEY", originalEnvironment.secret);
    restore("SUPABASE_SERVICE_ROLE_KEY", originalEnvironment.legacySecret);
    restore("RATE_LIMIT_HASH_SECRET", originalEnvironment.hashSecret);
  });

  it("uses the bounded instance limiter when shared configuration is absent", async () => {
    const result = await consumeSharedRateLimit("client-address", 2, 60_000, 1_000);
    expect(result).toMatchObject({ allowed: true, remaining: 1, scope: "instance" });
  });

  it("stores only an HMAC bucket and returns the atomic shared result", async () => {
    process.env.SUPABASE_URL = "https://project.supabase.co";
    process.env.SUPABASE_SECRET_KEY = "sb_secret_test-only";
    process.env.RATE_LIMIT_HASH_SECRET = "a".repeat(32);
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { p_bucket_key: string };
      const headers = new Headers(init?.headers);
      expect(body.p_bucket_key).toMatch(/^[0-9a-f]{64}$/);
      expect(body.p_bucket_key).not.toContain("client-address");
      expect(headers.get("apikey")).toBe("sb_secret_test-only");
      expect(headers.has("authorization")).toBe(false);
      return new Response(JSON.stringify([{ allowed: true, remaining: 4, reset_at: new Date(61_000).toISOString() }]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await consumeSharedRateLimit("client-address", 5, 60_000, 1_000);
    expect(result).toMatchObject({ allowed: true, remaining: 4, resetAt: 61_000, scope: "shared" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("retains the Bearer header for legacy service-role JWT keys", async () => {
    process.env.SUPABASE_URL = "https://project.supabase.co";
    process.env.SUPABASE_SECRET_KEY = "eyJlegacy-service-role-jwt";
    process.env.RATE_LIMIT_HASH_SECRET = "c".repeat(32);
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("authorization")).toBe("Bearer eyJlegacy-service-role-jwt");
      return new Response(JSON.stringify([{ allowed: true, remaining: 1, reset_at: new Date(61_000).toISOString() }]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await consumeSharedRateLimit("client-address", 2, 60_000, 1_000);
    expect(result.scope).toBe("shared");
  });

  it("falls back honestly when the shared service is unavailable", async () => {
    process.env.SUPABASE_URL = "https://project.supabase.co";
    process.env.SUPABASE_SECRET_KEY = "server-secret";
    process.env.RATE_LIMIT_HASH_SECRET = "b".repeat(32);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("unavailable", { status: 503 })));

    const result = await consumeSharedRateLimit("client-address", 2, 60_000, 1_000);
    expect(result).toMatchObject({ allowed: true, remaining: 1, scope: "instance" });
  });
});
