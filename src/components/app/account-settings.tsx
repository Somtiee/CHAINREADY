"use client";

import { useEffect, useState } from "react";
import { CircleAlert, LoaderCircle, Save, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SettingsData {
  session: { address: string; expiresAt: string };
  profile: { displayName: string; qieId: string | null };
}

export function AccountSettings() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const statusResponse = await fetch("/api/auth/status", { cache: "no-store" });
        const status = await statusResponse.json();
        if (!status.persistence?.configured) {
          throw new Error(status.persistence?.message ?? "Cloud persistence is not configured.");
        }
        if (!status.authenticated) throw new Error("Wallet sign-in is required.");
        const response = await fetch("/api/account/settings", { cache: "no-store" });
        const value = await response.json();
        if (!response.ok) throw new Error(value.error);
        if (active) {
          setData(value);
          setName(value.profile.displayName);
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Settings unavailable.");
      } finally {
        if (active) setPending(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function save() {
    setPending(true);
    const response = await fetch("/api/account/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ displayName: name }),
    });
    const value = await response.json();
    setError(response.ok ? null : value.error);
    setPending(false);
  }

  if (pending && !data) return <LoaderCircle className="animate-spin" />;
  if (error && !data) {
    return (
      <Alert>
        <CircleAlert />
        <div>
          <AlertTitle>Account settings unavailable</AlertTitle>
          <AlertDescription>
            {error} Connect and authenticate a wallet if cloud persistence is configured.
          </AlertDescription>
        </div>
      </Alert>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <p className="eyebrow">Account</p>
        <h1 className="mt-2 text-3xl font-semibold">Developer settings.</h1>
      </div>
      <Card>
        <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="display-name">Display name</Label>
            <Input id="display-name" className="mt-2" value={name} maxLength={80} onChange={(event) => setName(event.target.value)} />
          </div>
          <div><Label>Authenticated wallet</Label><p className="mt-2 break-all font-mono text-xs">{data?.session.address}</p></div>
          <div><Label>QIE ID</Label><p className="mt-2 text-xs text-muted-foreground">{data?.profile.qieId ?? "No supported public QIE ID resolution API is configured. No identity is inferred from the address."}</p></div>
          <Button onClick={() => void save()} disabled={pending}><Save />Save settings</Button>
        </CardContent>
      </Card>
      <Alert>
        <ShieldCheck />
        <div><AlertTitle>Session security</AlertTitle><AlertDescription>The session expires at {data ? new Date(data.session.expiresAt).toLocaleString() : "—"}. Signing in proves wallet control for this session only and does not authorize transactions.</AlertDescription></div>
      </Alert>
    </div>
  );
}
