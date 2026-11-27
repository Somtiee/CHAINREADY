import { describe, expect, it } from "vitest";
import { parseContractAddress } from "@/lib/onchain/address";

describe("parseContractAddress", () => {
  it("trims and checksums a valid address", () => {
    expect(
      parseContractAddress("  0x3f43da82ec9a4f5285f10faf1f26eca7319e5da5  "),
    ).toEqual({
      ok: true,
      address: "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5",
    });
  });

  it.each([
    ["", "Enter a contract address."],
    ["0x1234", "That is not a valid EVM address."],
    ["0x0000000000000000000000000000000000000000", "The zero address"],
    [`0x${"1".repeat(80)}`, "too long"],
  ])("rejects invalid input %#", (value, message) => {
    const result = parseContractAddress(value);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain(message);
  });
});
