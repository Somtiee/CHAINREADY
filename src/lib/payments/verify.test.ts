import { describe, expect, it } from "vitest";
import { encodeAbiParameters, encodeEventTopics, type Address, type Hex } from "viem";
import { ERC20_PAYMENT_ABI } from "@/lib/payments/config";
import {
  derivePaymentInterfaceState,
  verifyPaymentReceipt,
  type ExpectedPayment,
  type PaymentReceiptEvidence,
} from "@/lib/payments/verify";

const token = "0x1111111111111111111111111111111111111111" as Address;
const sender = "0x2222222222222222222222222222222222222222" as Address;
const treasury = "0x3333333333333333333333333333333333333333" as Address;
const other = "0x4444444444444444444444444444444444444444" as Address;
const hash = `0x${"ab".repeat(32)}` as Hex;

function transferLog(overrides: { token?: Address; from?: Address; to?: Address; value?: bigint } = {}) {
  const topics = encodeEventTopics({
    abi: ERC20_PAYMENT_ABI,
    eventName: "Transfer",
    args: { from: overrides.from ?? sender, to: overrides.to ?? treasury },
  }).filter((topic): topic is Hex => typeof topic === "string");
  return {
    address: overrides.token ?? token,
    topics,
    data: encodeAbiParameters([{ type: "uint256" }], [overrides.value ?? BigInt(5_000_000)]),
  };
}

const expected: ExpectedPayment = {
  chainId: 31_337,
  tokenAddress: token,
  sender,
  treasuryAddress: treasury,
  amountAtomic: BigInt(5_000_000),
  minimumConfirmations: 1,
};

function receipt(overrides: Partial<PaymentReceiptEvidence> = {}): PaymentReceiptEvidence {
  return {
    chainId: 31_337,
    transactionHash: hash,
    status: "success",
    from: sender,
    to: token,
    blockNumber: BigInt(10),
    currentBlockNumber: BigInt(10),
    logs: [transferLog()],
    ...overrides,
  };
}

describe("payment receipt verification", () => {
  it("verifies an exact successful ERC-20 transfer", () => {
    const result = verifyPaymentReceipt(receipt(), expected);
    expect(result).toMatchObject({ verified: true, code: "verified", confirmations: 1 });
    expect(result.transfer).toEqual({ from: sender, to: treasury, value: BigInt(5_000_000) });
  });

  it.each([
    ["wrong chain", receipt({ chainId: 1 }), "wrong_chain"],
    ["failed transaction", receipt({ status: "reverted" }), "failed_transaction"],
    ["wrong sender", receipt({ from: other }), "wrong_sender"],
    ["wrong token call", receipt({ to: other }), "wrong_token"],
    ["wrong token event", receipt({ logs: [transferLog({ token: other })] }), "wrong_token"],
    ["wrong recipient", receipt({ logs: [transferLog({ to: other })] }), "wrong_recipient"],
    ["wrong amount", receipt({ logs: [transferLog({ value: BigInt(1) })] }), "wrong_amount"],
    ["missing transfer", receipt({ logs: [] }), "missing_transfer"],
  ])("rejects %s", (_label, evidence, code) => {
    expect(verifyPaymentReceipt(evidence, expected)).toMatchObject({ verified: false, code });
  });

  it("rejects a previously credited transaction", () => {
    expect(verifyPaymentReceipt(receipt(), expected, new Set([hash]))).toMatchObject({
      verified: false,
      code: "duplicate",
    });
  });

  it("requires sufficient confirmation evidence", () => {
    expect(
      verifyPaymentReceipt(receipt(), { ...expected, minimumConfirmations: 2 }),
    ).toMatchObject({ verified: false, code: "insufficient_confirmations" });
  });
});

describe("payment interface states", () => {
  const ready = {
    configured: true,
    connected: true,
    correctChain: true,
    sufficientBalance: true,
  };

  it.each([
    [{ ...ready, configured: false }, "not_configured"],
    [{ ...ready, connected: false }, "disconnected"],
    [{ ...ready, correctChain: false }, "wrong_network"],
    [{ ...ready, sufficientBalance: false }, "insufficient_balance"],
    [{ ...ready, authorizationRequested: true }, "awaiting_authorization"],
    [{ ...ready, pending: true }, "pending"],
    [{ ...ready, outcome: "confirmed" as const }, "confirmed"],
    [{ ...ready, outcome: "rejected" as const }, "rejected"],
    [{ ...ready, outcome: "failed" as const }, "failed"],
    [ready, "ready"],
  ])("derives %s", (input, expectedState) => {
    expect(derivePaymentInterfaceState(input)).toBe(expectedState);
  });
});
