import { getAddress, isAddress } from "viem";

export const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export type ParsedAddress =
  | { ok: true; address: string }
  | { ok: false; error: string };

/**
 * Validates and checksums an EVM address before any network call. This module
 * is safe to import in the browser and contains no server-only dependencies.
 */
export function parseContractAddress(value: string): ParsedAddress {
  const trimmed = value.trim();
  if (!trimmed) {
    return { ok: false, error: "Enter a contract address." };
  }
  if (trimmed.length > 64) {
    return { ok: false, error: "That value is too long to be an EVM address." };
  }
  if (!isAddress(trimmed, { strict: false })) {
    return {
      ok: false,
      error:
        "That is not a valid EVM address. Expected a 0x-prefixed, 40-character hex value.",
    };
  }

  const normalized = getAddress(trimmed.toLowerCase());
  if (normalized === ZERO_ADDRESS) {
    return { ok: false, error: "The zero address cannot be scanned as a contract." };
  }
  return { ok: true, address: normalized };
}
