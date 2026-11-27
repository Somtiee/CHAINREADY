"use client";

import { useEffect, useState } from "react";
import { KeyRound, LoaderCircle, LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAccount, useSignMessage } from "wagmi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QIE_NETWORK_LIST } from "@/lib/qie";
import { truncateMiddle } from "@/lib/utils";

interface AuthState {
  persistence: { configured: boolean; message: string };
  authenticated: boolean;
  session: { address: string; qieId: string | null; expiresAt: string } | null;
}

export function WalletAuthButton() {
  const { address, chainId, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [state, setState] = useState<AuthState | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const response = await fetch("/api/auth/status", { cache: "no-store" });
    setState(await response.json());
  }

  useEffect(() => {
    let active = true;
    void fetch("/api/auth/status", { cache: "no-store" })
      .then((response) => response.json())
      .then((value) => {
        if (active) setState(value);
      });
    return () => {
      active = false;
    };
  }, []);

  async function signIn() {
    if (!address || !chainId) return;
    setPending(true);
    setError(null);
    try {
      const nonceResponse = await fetch("/api/auth/nonce", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address, chainId }),
      });
      const challenge = await nonceResponse.json();
      if (!nonceResponse.ok) throw new Error(challenge.error);
      const signature = await signMessageAsync({ message: challenge.message });
      const verify = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          address,
          nonce: challenge.nonce,
          message: challenge.message,
          signature,
        }),
      });
      const result = await verify.json();
      if (!verify.ok) throw new Error(result.error);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message.split("\n")[0] : "Sign-in failed.");
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await refresh();
    } finally {
      setPending(false);
    }
  }

  if (!state) {
    return (
      <Button size="sm" variant="outline" disabled>
        <LoaderCircle className="animate-spin" />
        Checking account…
      </Button>
    );
  }
  if (!state.persistence.configured) {
    return (
      <Badge variant="muted" title={state.persistence.message}>
        Cloud not configured
      </Badge>
    );
  }
  if (state.authenticated && state.session) {
    const walletChanged =
      Boolean(address) && address?.toLowerCase() !== state.session.address.toLowerCase();
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={logout}
        disabled={pending}
        title={
          walletChanged
            ? `The connected wallet differs from the authenticated session (${state.session.address}). Sign out before continuing.`
            : `Authenticated as ${state.session.address}`
        }
      >
        {walletChanged ? (
          <ShieldAlert className="text-warning" />
        ) : (
          <ShieldCheck className="text-success" />
        )}
        {walletChanged ? "Wallet changed" : truncateMiddle(state.session.address, 6, 4)}
        <LogOut />
      </Button>
    );
  }

  const supported = QIE_NETWORK_LIST.some((network) => network.chainId === chainId);
  return (
    <div className="flex items-center gap-2">
      {error ? (
        <span role="alert" className="hidden max-w-52 truncate text-[10px] text-destructive lg:inline">
          {error}
        </span>
      ) : null}
      <Button
        size="sm"
        variant="outline"
        onClick={signIn}
        disabled={pending || !isConnected || !supported}
        title={
          !isConnected
            ? "Connect a wallet first"
            : !supported
              ? "Switch to QIE Mainnet or Testnet"
              : "Sign a one-time authentication challenge"
        }
      >
        {pending ? <LoaderCircle className="animate-spin" /> : <KeyRound />}
        Sign in
      </Button>
    </div>
  );
}
