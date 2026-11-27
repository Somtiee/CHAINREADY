import { z } from "zod";
import type { PaymentVerificationResult } from "@/lib/payments/verify";

const KEY = "chainready.payments.local.v1";
const MAX_RECORDS = 20;

const recordSchema = z.object({
  transactionHash: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
  chainId: z.number().int().positive(),
  sender: z.string(),
  recipient: z.string(),
  token: z.string(),
  amount: z.string(),
  purpose: z.string().max(200),
  verifiedAt: z.string().datetime(),
  confirmations: z.number().int().nonnegative(),
});

export type LocalPaymentRecord = z.infer<typeof recordSchema>;

export function readLocalPaymentHistory(): LocalPaymentRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = z.array(recordSchema).safeParse(JSON.parse(window.localStorage.getItem(KEY) ?? "[]"));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveVerifiedLocalPayment(
  verification: PaymentVerificationResult,
  record: Omit<LocalPaymentRecord, "transactionHash" | "verifiedAt" | "confirmations">,
): LocalPaymentRecord | null {
  if (typeof window === "undefined" || !verification.verified) return null;
  const current = readLocalPaymentHistory();
  if (current.some((item) => item.transactionHash.toLowerCase() === verification.transactionHash.toLowerCase())) {
    return null;
  }
  const next = recordSchema.parse({
    ...record,
    transactionHash: verification.transactionHash,
    verifiedAt: new Date().toISOString(),
    confirmations: verification.confirmations,
  });
  window.localStorage.setItem(KEY, JSON.stringify([next, ...current].slice(0, MAX_RECORDS)));
  return next;
}
