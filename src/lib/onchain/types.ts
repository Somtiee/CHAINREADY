import type { QieNetworkId } from "@/lib/qie";

export const ONCHAIN_STATUSES = [
  "pass",
  "warn",
  "fail",
  "unknown",
  "not-applicable",
] as const;

export type OnChainStatus = (typeof ONCHAIN_STATUSES)[number];

export const ONCHAIN_STATUS_META: Record<
  OnChainStatus,
  { label: string; shortLabel: string; description: string }
> = {
  pass: {
    label: "Pass",
    shortLabel: "Pass",
    description: "The check completed and the expected condition was observed.",
  },
  warn: {
    label: "Warn",
    shortLabel: "Warn",
    description: "The check completed but found something that needs human review.",
  },
  fail: {
    label: "Fail",
    shortLabel: "Fail",
    description: "The check completed and the condition was not met.",
  },
  unknown: {
    label: "Unknown",
    shortLabel: "Unknown",
    description: "The check could not be completed with the available data.",
  },
  "not-applicable": {
    label: "Not applicable",
    shortLabel: "N/A",
    description: "The check does not apply to this address or contract.",
  },
};

export type OnChainCheckId =
  | "address"
  | "network"
  | "bytecode"
  | "bytecode-hash"
  | "verification"
  | "abi"
  | "deployment"
  | "erc20"
  | "proxy"
  | "privileged"
  | "official-token"
  | "rpc";

export interface OnChainEvidence {
  label: string;
  value: string;
  href?: string;
}

export interface OnChainCheck {
  id: OnChainCheckId;
  title: string;
  status: OnChainStatus;
  summary: string;
  detail: string;
  evidence?: OnChainEvidence[];
  recommendation?: string;
}

export type OnChainVerdict = "pass" | "review" | "fail" | "incomplete";

export interface OnChainErc20Metadata {
  name: string | null;
  symbol: string | null;
  decimals: number | null;
  totalSupply: string | null;
  formattedTotalSupply: string | null;
  source: "rpc" | "explorer";
}

export interface OnChainContractSummary {
  name: string | null;
  isContract: boolean;
  isVerified: boolean;
  verification: "verified" | "partial" | "unverified" | "unknown";
  compilerVersion: string | null;
  verifiedAt: string | null;
  sourceAvailable: boolean;
  abiAvailable: boolean;
  abiFunctionCount: number | null;
  bytecodeSize: number | null;
  bytecodeHash: string | null;
  bytecodeMatchesExplorer: boolean | null;
  proxyType: string | null;
  implementations: string[];
  eip1967Implementation: string | null;
  eip1967Admin: string | null;
  eip1967Beacon: string | null;
  ownerAddresses: string[];
  ownerSource: "rpc" | "abi" | null;
  privilegedFunctions: string[];
  roleBasedAccessControl: boolean;
  deploymentTransactionHash: string | null;
  deploymentBlockNumber: number | null;
  deploymentTimestamp: string | null;
  creatorAddress: string | null;
  erc20: OnChainErc20Metadata | null;
  officialTokenSymbol: string | null;
}

export interface OnChainScanResult {
  schemaVersion: "1.0";
  kind: "onchain-readiness";
  generatedAt: string;
  network: QieNetworkId;
  networkName: string;
  chainId: number;
  address: string;
  checks: OnChainCheck[];
  summary: Record<OnChainStatus, number>;
  verdict: OnChainVerdict;
  contract: OnChainContractSummary;
  rpc: {
    endpoint: string | null;
    latencyMs: number;
    blockNumber: number | null;
    gasPriceGwei: number | null;
    attemptedEndpoints: string[];
  };
  explorer: {
    reachable: boolean;
    url: string;
    error?: string;
  };
  requestBudget: {
    used: number;
    limit: number;
  };
  limitations: string[];
  disclaimer: string;
}

export function summarizeOnChainChecks(
  checks: OnChainCheck[],
): Record<OnChainStatus, number> {
  const summary: Record<OnChainStatus, number> = {
    pass: 0,
    warn: 0,
    fail: 0,
    unknown: 0,
    "not-applicable": 0,
  };

  for (const check of checks) summary[check.status] += 1;
  return summary;
}

export function getOnChainVerdict(
  summary: Record<OnChainStatus, number>,
): OnChainVerdict {
  if (summary.fail > 0) return "fail";
  if (summary.warn > 0) return "review";
  if (summary.unknown > 0) return "incomplete";
  return "pass";
}

export const ONCHAIN_DISCLAIMER =
  "Read-only on-chain reconnaissance only. ChainReady is not a security audit, does not execute state-changing calls, and cannot prove that a contract is safe. Treat every result as a prompt for human review.";

export const ONCHAIN_LIMITATIONS = [
  "Checks describe public chain and explorer data at scan time. Contracts and metadata can change after the scan.",
  "Explorer data depends on the QIE explorer API and may lag behind the latest block.",
  "Source verification means the explorer matched published source and bytecode. It does not prove that the source is secure.",
  "Privileged-function detection uses the published ABI and standard owner/admin getters. Role holders and undocumented authority may be missed.",
  "Proxy detection covers EIP-1967 implementation, beacon, and admin slots plus explorer proxy metadata. Non-standard proxy patterns may be missed.",
  "Official token matching covers QUSDC and WQIE on QIE Mainnet only. It does not assess liquidity, reserves, or issuer trust.",
] as const;
