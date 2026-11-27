import { decodeEventLog, getAddress, isAddressEqual, type Address, type Hex } from "viem";
import { ERC20_PAYMENT_ABI } from "@/lib/payments/config";

export type PaymentVerificationCode =
  | "verified"
  | "duplicate"
  | "wrong_chain"
  | "failed_transaction"
  | "wrong_sender"
  | "wrong_token"
  | "wrong_recipient"
  | "wrong_amount"
  | "missing_transfer"
  | "insufficient_confirmations";

export interface PaymentLogEvidence {
  address: Address;
  topics: readonly Hex[];
  data: Hex;
}

export interface PaymentReceiptEvidence {
  chainId: number;
  transactionHash: Hex;
  status: "success" | "reverted";
  from: Address;
  to: Address | null;
  blockNumber: bigint;
  currentBlockNumber: bigint;
  logs: readonly PaymentLogEvidence[];
}

export interface ExpectedPayment {
  chainId: number;
  tokenAddress: Address;
  sender: Address;
  treasuryAddress: Address;
  amountAtomic: bigint;
  minimumConfirmations: number;
}

export interface PaymentVerificationResult {
  verified: boolean;
  code: PaymentVerificationCode;
  explanation: string;
  confirmations: number;
  transactionHash: Hex;
  transfer: { from: Address; to: Address; value: bigint } | null;
}

function result(
  receipt: PaymentReceiptEvidence,
  code: PaymentVerificationCode,
  explanation: string,
  confirmations: number,
  transfer: PaymentVerificationResult["transfer"] = null,
): PaymentVerificationResult {
  return {
    verified: code === "verified",
    code,
    explanation,
    confirmations,
    transactionHash: receipt.transactionHash,
    transfer,
  };
}

export function verifyPaymentReceipt(
  receipt: PaymentReceiptEvidence,
  expected: ExpectedPayment,
  creditedTransactionHashes: ReadonlySet<string> = new Set(),
): PaymentVerificationResult {
  const normalizedHash = receipt.transactionHash.toLowerCase();
  const confirmations = Number(
    receipt.currentBlockNumber >= receipt.blockNumber
      ? receipt.currentBlockNumber - receipt.blockNumber + BigInt(1)
      : BigInt(0),
  );

  if ([...creditedTransactionHashes].some((hash) => hash.toLowerCase() === normalizedHash)) {
    return result(receipt, "duplicate", "This transaction has already been credited.", confirmations);
  }
  if (receipt.chainId !== expected.chainId) {
    return result(receipt, "wrong_chain", "The receipt belongs to a different chain.", confirmations);
  }
  if (receipt.status !== "success") {
    return result(receipt, "failed_transaction", "The transaction receipt is reverted.", confirmations);
  }
  if (!isAddressEqual(receipt.from, expected.sender)) {
    return result(receipt, "wrong_sender", "The receipt sender does not match the expected wallet.", confirmations);
  }
  if (!receipt.to || !isAddressEqual(receipt.to, expected.tokenAddress)) {
    return result(receipt, "wrong_token", "The direct transfer did not call the configured token.", confirmations);
  }

  const decodedTransfers = receipt.logs.flatMap((log) => {
    if (log.topics.length === 0) return [];
    try {
      const decoded = decodeEventLog({
        abi: ERC20_PAYMENT_ABI,
        eventName: "Transfer",
        data: log.data,
        topics: [...log.topics] as [Hex, ...Hex[]],
      });
      return [{
        token: getAddress(log.address),
        from: getAddress(decoded.args.from),
        to: getAddress(decoded.args.to),
        value: decoded.args.value,
      }];
    } catch {
      return [];
    }
  });

  if (decodedTransfers.length === 0) {
    return result(receipt, "missing_transfer", "No decodable ERC-20 Transfer event was found.", confirmations);
  }
  const tokenTransfers = decodedTransfers.filter((item) =>
    isAddressEqual(item.token, expected.tokenAddress),
  );
  if (tokenTransfers.length === 0) {
    return result(receipt, "wrong_token", "The Transfer event came from a different token.", confirmations);
  }
  const senderTransfers = tokenTransfers.filter((item) => isAddressEqual(item.from, expected.sender));
  if (senderTransfers.length === 0) {
    return result(receipt, "wrong_sender", "The Transfer event sender does not match.", confirmations);
  }
  const recipientTransfers = senderTransfers.filter((item) =>
    isAddressEqual(item.to, expected.treasuryAddress),
  );
  if (recipientTransfers.length === 0) {
    return result(receipt, "wrong_recipient", "The Transfer event recipient is not the treasury.", confirmations);
  }
  const exactTransfer = recipientTransfers.find((item) => item.value === expected.amountAtomic);
  if (!exactTransfer) {
    return result(receipt, "wrong_amount", "The Transfer event amount does not match.", confirmations);
  }
  if (confirmations < expected.minimumConfirmations) {
    const transfer = { from: exactTransfer.from, to: exactTransfer.to, value: exactTransfer.value };
    return result(
      receipt,
      "insufficient_confirmations",
      `Only ${confirmations} confirmation(s) are available; ${expected.minimumConfirmations} required.`,
      confirmations,
      transfer,
    );
  }
  const transfer = { from: exactTransfer.from, to: exactTransfer.to, value: exactTransfer.value };
  return result(
    receipt,
    "verified",
    "The successful receipt contains the exact expected ERC-20 Transfer event.",
    confirmations,
    transfer,
  );
}

export type PaymentInterfaceState =
  | "not_configured"
  | "disconnected"
  | "wrong_network"
  | "insufficient_balance"
  | "ready"
  | "awaiting_authorization"
  | "pending"
  | "confirmed"
  | "rejected"
  | "failed";

export function derivePaymentInterfaceState(input: {
  configured: boolean;
  connected: boolean;
  correctChain: boolean;
  sufficientBalance: boolean;
  authorizationRequested?: boolean;
  pending?: boolean;
  outcome?: "confirmed" | "rejected" | "failed" | null;
}): PaymentInterfaceState {
  if (!input.configured) return "not_configured";
  if (!input.connected) return "disconnected";
  if (!input.correctChain) return "wrong_network";
  if (input.outcome) return input.outcome;
  if (input.pending) return "pending";
  if (input.authorizationRequested) return "awaiting_authorization";
  if (!input.sufficientBalance) return "insufficient_balance";
  return "ready";
}
