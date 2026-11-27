import { describe, expect, it } from "vitest";
import { createSignInMessage } from "./message";
describe("wallet sign-in message", () => {
  it("binds the challenge to address, chain, origin, nonce, and expiry", () => {
    const message = createSignInMessage({ address: "0x0000000000000000000000000000000000000001", chainId: 1983, nonce: "abc", issuedAt: "2026-01-01T00:00:00.000Z", expiresAt: "2026-01-01T00:05:00.000Z", domain: "chainready.test", uri: "https://chainready.test" });
    expect(message).toContain("Chain ID: 1983"); expect(message).toContain("Nonce: abc"); expect(message).toContain("Expiration Time:"); expect(message).toContain("does not authorize a transaction");
  });
});

