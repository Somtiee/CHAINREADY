function assertUnicode(value: string) {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      if (index + 1 >= value.length) throw new Error("JCS input contains an unpaired surrogate.");
      const next = value.charCodeAt(index + 1);
      if (next < 0xdc00 || next > 0xdfff) throw new Error("JCS input contains an unpaired surrogate.");
      index += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      throw new Error("JCS input contains an unpaired surrogate.");
    }
  }
}

/** RFC 8785 JSON Canonicalization Scheme for I-JSON values. */
export function canonicalizeJson(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "string") { assertUnicode(value); return JSON.stringify(value); }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("JCS numbers must be finite.");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalizeJson).join(",")}]`;
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    return `{${keys.map((key) => {
      assertUnicode(key);
      if (record[key] === undefined) throw new Error("JCS objects cannot contain undefined values.");
      return `${JSON.stringify(key)}:${canonicalizeJson(record[key])}`;
    }).join(",")}}`;
  }
  throw new Error(`Unsupported JCS value type: ${typeof value}.`);
}

export function canonicalReportPayload<T extends object>(report: T) {
  const { integrity: _integrity, ...payload } = report as T & { integrity?: unknown };
  void _integrity;
  return payload;
}

export async function sha256CanonicalHex(value: unknown) {
  const encoded = new TextEncoder().encode(canonicalizeJson(value));
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return `0x${Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

export async function hashPassportReport<T extends object>(report: T) {
  return sha256CanonicalHex(canonicalReportPayload(report));
}

