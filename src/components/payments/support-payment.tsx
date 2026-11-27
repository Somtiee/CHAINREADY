"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  HeartHandshake,
  LoaderCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  useAccount,
  useBalance,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { formatUnits, type Hex } from "viem";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WalletButton } from "@/components/web3/wallet-button";
import { ERC20_PAYMENT_ABI, PAYMENT_CONFIGURATION } from "@/lib/payments/config";
import {
  readLocalPaymentHistory,
  saveVerifiedLocalPayment,
  type LocalPaymentRecord,
} from "@/lib/payments/history";
import {
  derivePaymentInterfaceState,
  verifyPaymentReceipt,
  type PaymentInterfaceState,
} from "@/lib/payments/verify";
import { truncateMiddle } from "@/lib/utils";

const STATE_COPY: Record<PaymentInterfaceState, string> = {
  not_configured: "Production transfers disabled",
  disconnected: "Connect a wallet",
  wrong_network: "Wrong network",
  insufficient_balance: "Insufficient mQUSDC balance",
  ready: "Ready for local test",
  awaiting_authorization: "Review in wallet",
  pending: "Waiting for confirmation",
  confirmed: "Verified local receipt",
  rejected: "Request rejected",
  failed: "Payment failed",
};

export function SupportPayment() {
  const config = PAYMENT_CONFIGURATION;
  const { address, chainId, isConnected } = useAccount();
  const balance = useBalance({
    address,
    token: config.enabled ? config.tokenAddress : undefined,
    chainId: config.chainId,
    query: { enabled: config.enabled && Boolean(address) && chainId === config.chainId },
  });
  const write = useWriteContract();
  const { switchChain, isPending: switching } = useSwitchChain();
  const [hash, setHash] = useState<Hex>();
  const [outcome, setOutcome] = useState<"confirmed" | "rejected" | "failed" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<LocalPaymentRecord[]>([]);
  const processedHash = useRef<Hex | undefined>(undefined);
  const confirmation = useWaitForTransactionReceipt({
    hash,
    chainId: config.chainId,
    confirmations: config.minimumConfirmations,
    query: { enabled: config.enabled && Boolean(hash) },
  });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setHistory(readLocalPaymentHistory()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const sufficientBalance = Boolean(
    balance.data && balance.data.value >= config.amountAtomic,
  );
  const state = derivePaymentInterfaceState({
    configured: config.enabled,
    connected: isConnected,
    correctChain: chainId === config.chainId,
    sufficientBalance,
    authorizationRequested: write.isPending,
    pending: Boolean(hash) && confirmation.isLoading,
    outcome,
  });

  const creditedHashes = useMemo(
    () => new Set(history.map((record) => record.transactionHash)),
    [history],
  );

  useEffect(() => {
    const receipt = confirmation.data;
    if (!receipt || !hash || !address || !config.treasuryAddress || processedHash.current === hash) return;
    processedHash.current = hash;
    const verification = verifyPaymentReceipt(
      {
        chainId: config.chainId,
        transactionHash: receipt.transactionHash,
        status: receipt.status,
        from: receipt.from,
        to: receipt.to,
        blockNumber: receipt.blockNumber,
        currentBlockNumber: receipt.blockNumber + BigInt(config.minimumConfirmations - 1),
        logs: receipt.logs.map((log) => ({
          address: log.address,
          topics: log.topics,
          data: log.data,
        })),
      },
      {
        chainId: config.chainId,
        tokenAddress: config.tokenAddress,
        sender: address,
        treasuryAddress: config.treasuryAddress,
        amountAtomic: config.amountAtomic,
        minimumConfirmations: config.minimumConfirmations,
      },
      creditedHashes,
    );
    void Promise.resolve().then(() => {
      setMessage(verification.explanation);
      if (!verification.verified) {
        setOutcome("failed");
        return;
      }
      const saved = saveVerifiedLocalPayment(verification, {
        chainId: config.chainId,
        sender: address,
        recipient: config.treasuryAddress!,
        token: config.tokenAddress,
        amount: config.proposedAmount,
        purpose: config.purpose,
      });
      setOutcome("confirmed");
      if (saved) setHistory((current) => [saved, ...current].slice(0, 20));
    });
  }, [address, confirmation.data, config, creditedHashes, hash]);

  useEffect(() => {
    if (!confirmation.isError) return;
    void Promise.resolve().then(() => {
      setOutcome("failed");
      setMessage("The RPC did not provide a successful confirmed receipt.");
    });
  }, [confirmation.isError]);

  async function submitLocalPayment() {
    if (!config.enabled || !config.treasuryAddress || !address) return;
    setOutcome(null);
    setMessage(null);
    setHash(undefined);
    processedHash.current = undefined;
    try {
      const transactionHash = await write.writeContractAsync({
        address: config.tokenAddress,
        abi: ERC20_PAYMENT_ABI,
        functionName: "transfer",
        args: [config.treasuryAddress, config.amountAtomic],
        chainId: config.chainId,
      });
      setHash(transactionHash);
    } catch (cause) {
      const text = cause instanceof Error ? cause.message.split("\n")[0] : "The request failed.";
      const rejected = /rejected|denied|cancelled|canceled/i.test(text);
      setOutcome(rejected ? "rejected" : "failed");
      setMessage(rejected ? "No transfer was submitted." : text);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border bg-muted/25">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge variant={config.enabled ? "warning" : "outline"}>
                {config.enabled ? "Local test mode" : "Production disabled"}
              </Badge>
              <CardTitle className="mt-3 text-xl">Voluntary QUSDC support</CardTitle>
              <CardDescription className="mt-1 max-w-xl">
                Core ChainReady features remain free. This optional payment never unlocks product
                access, changes a readiness result, or replaces network gas.
              </CardDescription>
            </div>
            <WalletButton />
          </div>
        </CardHeader>
        <CardContent className="space-y-5 pt-6">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Detail label="Network" value={`${config.networkName} · ${config.chainId}`} />
            <Detail label="Token" value={`${config.tokenName} · ${config.tokenSymbol}`} />
            <Detail label="Proposed amount" value={`${config.proposedAmount} ${config.tokenSymbol}`} />
            <Detail
              label="Treasury recipient"
              value={config.treasuryAddress ? truncateMiddle(config.treasuryAddress, 10, 8) : "Not configured"}
              mono
            />
            <Detail label="Token contract" value={truncateMiddle(config.tokenAddress, 10, 8)} mono />
            <Detail label="Network fee" value="Estimated and approved in your wallet" />
          </dl>

          <Alert variant={config.enabled ? "warning" : "default"}>
            <ShieldCheck />
            <div>
              <AlertTitle>{config.enabled ? "Local simulation only" : "No live treasury configured"}</AlertTitle>
              <AlertDescription>
                {config.disabledReason ??
                  "This sends valueless mock tokens on local chain 31337. It cannot transfer QUSDC or QIE Mainnet funds."}
              </AlertDescription>
            </div>
          </Alert>

          <div className="rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="technical-label">Authorization state</p>
                <p className="mt-1 text-sm font-medium" aria-live="polite">{STATE_COPY[state]}</p>
                {balance.data ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Available: {formatUnits(balance.data.value, config.tokenDecimals)} {config.tokenSymbol}
                  </p>
                ) : null}
              </div>
              {state === "wrong_network" ? (
                <Button type="button" variant="outline" disabled={switching} onClick={() => switchChain({ chainId: config.chainId })}>
                  {switching ? <LoaderCircle className="animate-spin" /> : <Wallet />}
                  Switch to local chain
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={state !== "ready"}
                  onClick={() => void submitLocalPayment()}
                >
                  {state === "awaiting_authorization" || state === "pending" ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <HeartHandshake />
                  )}
                  Approve local test transfer
                </Button>
              )}
            </div>
            {message ? <p role="status" className="mt-3 text-xs text-muted-foreground">{message}</p> : null}
            {hash ? (
              <p className="mt-3 break-all font-mono text-[11px] text-muted-foreground">
                Transaction: {hash}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4 text-brand-strong" /> Receipt standard
            </CardTitle>
            <CardDescription>A transaction hash alone is never accepted as payment proof.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                "Successful receipt on the exact configured chain",
                "Direct call to the configured token contract",
                "Matching sender, treasury recipient, and atomic amount",
                "Decodable ERC-20 Transfer event from that token",
                "Required confirmations and unused transaction hash",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-strong" /> {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock3 className="size-4" /> Verified local history
            </CardTitle>
            <CardDescription>Browser-local simulation records; not invoices or production credits.</CardDescription>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                No verified local mock-token transfers yet.
              </div>
            ) : (
              <ul className="space-y-3">
                {history.map((record) => (
                  <li key={record.transactionHash} className="rounded-lg border border-border p-3 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium">{record.amount} mQUSDC</span>
                      <Badge variant="success">Verified locally</Badge>
                    </div>
                    <p className="mt-2 break-all font-mono text-[10px] text-muted-foreground">
                      {record.transactionHash}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Detail({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-background/50 p-3">
      <dt className="technical-label">{label}</dt>
      <dd className={`mt-1 break-all text-sm ${mono ? "font-mono text-xs" : "font-medium"}`}>{value}</dd>
    </div>
  );
}
