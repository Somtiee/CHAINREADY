import type { QieNetworkId } from "@/lib/qie";

export type NetworkHealth = "operational" | "degraded" | "unreachable";

export interface NetworkRpcAttempt {
  url: string;
  ok: boolean;
  chainId: number | null;
  latencyMs: number;
  error?: string;
}

export interface NetworkExplorerStatus {
  reachable: boolean;
  url: string;
  latencyMs: number;
  totalBlocks: number | null;
  totalTransactions: number | null;
  error?: string;
}

export interface NetworkStatus {
  id: QieNetworkId;
  name: string;
  expectedChainId: number;
  observedChainId: number | null;
  chainIdMatches: boolean;
  blockNumber: number | null;
  gasPriceGwei: number | null;
  latencyMs: number;
  status: NetworkHealth;
  /** Primary configured endpoint. */
  rpcUrl: string;
  /** The endpoint that answered this check, or null when none did. */
  activeRpcUrl: string | null;
  attemptedRpcs: NetworkRpcAttempt[];
  explorer: NetworkExplorerStatus;
  explorerUrl: string;
  faucetUrl: string | null;
  error?: string;
}

export interface NetworkStatusResponse {
  checkedAt: string;
  networks: NetworkStatus[];
}
