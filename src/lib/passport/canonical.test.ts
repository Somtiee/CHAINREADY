import { describe, expect, it } from "vitest";
import { canonicalizeJson, hashPassportReport } from "./canonical";

describe("RFC 8785 canonicalization", () => {
  it("sorts object properties recursively and preserves array order", () => {
    expect(canonicalizeJson({ z: 1, a: { y: true, b: [3, 2, 1] } })).toBe('{"a":{"b":[3,2,1],"y":true},"z":1}');
  });
  it("uses ECMAScript number serialization from the RFC sample", () => {
    expect(canonicalizeJson({ numbers: [333333333.33333329, 1e30, 4.5, 0.002, 1e-27] })).toBe('{"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27]}');
  });
  it("rejects values outside I-JSON", () => {
    expect(() => canonicalizeJson({ value: Number.NaN })).toThrow("finite");
    expect(() => canonicalizeJson({ value: "\ud800" })).toThrow("unpaired surrogate");
  });
  it("excludes the integrity field from the commitment hash", async () => {
    const first = await hashPassportReport({ a: 1, integrity: { reportHash: "old" } });
    const second = await hashPassportReport({ integrity: { reportHash: "new" }, a: 1 });
    expect(first).toBe(second);
    expect(first).toMatch(/^0x[0-9a-f]{64}$/);
  });
});

