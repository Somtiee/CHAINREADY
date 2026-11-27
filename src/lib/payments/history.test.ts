import { beforeEach, describe, expect, it } from "vitest";
import type { Hex } from "viem";
import { readLocalPaymentHistory, saveVerifiedLocalPayment } from "@/lib/payments/history";
import type { PaymentVerificationResult } from "@/lib/payments/verify";

const hash = `0x${"ab".repeat(32)}` as Hex;
const verified: PaymentVerificationResult = {
  verified: true,
  code: "verified",
  explanation: "Verified local receipt.",
  confirmations: 1,
  transactionHash: hash,
  transfer: {
    from: "0x1111111111111111111111111111111111111111",
    to: "0x2222222222222222222222222222222222222222",
    value: BigInt(5_000_000),
  },
};

const record = {
  chainId: 31_337,
  sender: "0x1111111111111111111111111111111111111111",
  recipient: "0x2222222222222222222222222222222222222222",
  token: "0x3333333333333333333333333333333333333333",
  amount: "5",
  purpose: "Local test",
};

describe("local verified payment history", () => {
  beforeEach(() => window.localStorage.clear());

  it("persists and validates a verified local receipt", () => {
    expect(saveVerifiedLocalPayment(verified, record)).not.toBeNull();
    expect(readLocalPaymentHistory()).toEqual([
      expect.objectContaining({ transactionHash: hash, chainId: 31_337, confirmations: 1 }),
    ]);
  });

  it("does not credit the same transaction twice", () => {
    expect(saveVerifiedLocalPayment(verified, record)).not.toBeNull();
    expect(saveVerifiedLocalPayment(verified, record)).toBeNull();
    expect(readLocalPaymentHistory()).toHaveLength(1);
  });

  it("refuses an unverified result", () => {
    expect(saveVerifiedLocalPayment({ ...verified, verified: false, code: "wrong_amount" }, record)).toBeNull();
    expect(readLocalPaymentHistory()).toEqual([]);
  });

  it("fails closed on malformed stored data", () => {
    window.localStorage.setItem("chainready.payments.local.v1", "not-json");
    expect(readLocalPaymentHistory()).toEqual([]);
  });
});
