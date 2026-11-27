import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { Web3Provider } from "@/components/web3-provider";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Local and optionally wallet-authenticated ChainReady projects, readiness reports, and deployment evidence.",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Web3Provider>
      <AppShell>{children}</AppShell>
    </Web3Provider>
  );
}
