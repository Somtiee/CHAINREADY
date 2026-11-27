import {
  decodeAbiParameters,
  formatUnits,
  getAddress,
  isAddress,
  keccak256,
  type Hex,
} from "viem";
import {
  findOfficialToken,
  getQieNetwork,
  qieExplorerAddress,
  qieExplorerTransaction,
  type QieNetwork,
  type QieNetworkId,
} from "@/lib/qie";
import { RequestBudget } from "@/lib/qie/budget";
import {
  getAddressInfo,
  getSmartContract,
  getTransaction,
  type ExplorerAddressInfo,
  type ExplorerSmartContract,
  type ExplorerTokenInfo,
  type ExplorerTransaction,
} from "@/lib/qie/explorer";
import { probeRpc, rpcCall } from "@/lib/qie/rpc";
import { parseContractAddress, ZERO_ADDRESS } from "@/lib/onchain/address";
import {
  getOnChainVerdict,
  ONCHAIN_DISCLAIMER,
  ONCHAIN_LIMITATIONS,
  summarizeOnChainChecks,
  type OnChainCheck,
  type OnChainCheckId,
  type OnChainContractSummary,
  type OnChainErc20Metadata,
  type OnChainEvidence,
  type OnChainScanResult,
  type OnChainStatus,
} from "@/lib/onchain/types";

const EIP1967_IMPLEMENTATION_SLOT =
  "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";
const EIP1967_BEACON_SLOT =
  "0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50";
const EIP1967_ADMIN_SLOT =
  "0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103";

const OWNER_SELECTORS = [
  { name: "owner", selector: "0x8da5cb5b" },
  { name: "admin", selector: "0xf851a440" },
  { name: "getOwner", selector: "0x893d20e8" },
] as const;
const GET_OWNERS_SELECTOR = "0xa0e67e2b";
const BEACON_IMPLEMENTATION_SELECTOR = "0x5c60da1b";

const ERC20_SPECS = [
  { key: "name", selector: "0x06fdde03", kind: "text" },
  { key: "symbol", selector: "0x95d89b41", kind: "text" },
  { key: "decimals", selector: "0x313ce567", kind: "uint8" },
  { key: "totalSupply", selector: "0x18160ddd", kind: "uint256" },
] as const;

type ContractState = "contract" | "eoa" | "unknown";

interface ScanContext {
  network: QieNetwork;
  deadline: number;
  budget: RequestBudget;
}

interface CallOutcome {
  ok: boolean;
  data: string | null;
  revert: boolean;
  error: string | null;
}

interface DeploymentRead {
  status: OnChainStatus;
  summary: string;
  detail: string;
  evidence: OnChainEvidence[];
  txHash: string | null;
  blockNumber: number | null;
  timestamp: string | null;
  creator: string | null;
}

interface ProxyRead {
  status: OnChainStatus;
  summary: string;
  detail: string;
  evidence: OnChainEvidence[];
  recommendation?: string;
  implementation: string | null;
  admin: string | null;
  beacon: string | null;
  explorerProxyType: string | null;
  explorerImplementations: string[];
  implementationCodeOk: boolean | null;
}

interface Erc20Read {
  status: OnChainStatus;
  summary: string;
  detail: string;
  evidence: OnChainEvidence[];
  metadata: OnChainErc20Metadata | null;
  fields: {
    name: string | null;
    symbol: string | null;
    decimals: number | null;
    totalSupply: string | null;
  };
  complete: boolean;
}

interface PrivilegedRead {
  status: OnChainStatus;
  summary: string;
  detail: string;
  evidence: OnChainEvidence[];
  recommendation?: string;
  owners: string[];
  ownerSource: "rpc" | "abi" | null;
  privilegedFunctions: string[];
  roleBasedAccessControl: boolean;
}

export class ContractScanInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContractScanInputError";
  }
}

export interface ScanContractInput {
  network: QieNetworkId;
  address: string;
  now?: Date;
  deadlineMs?: number;
}

function check(
  id: OnChainCheckId,
  title: string,
  status: OnChainStatus,
  summary: string,
  detail: string,
  evidence?: OnChainEvidence[],
  recommendation?: string,
): OnChainCheck {
  return { id, title, status, summary, detail, evidence, recommendation };
}

function addressLink(network: QieNetwork, address: string) {
  return qieExplorerAddress(network, address);
}

function txLink(network: QieNetwork, hash: string) {
  return qieExplorerTransaction(network, hash);
}

function normalizeHex(value: string | null | undefined) {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return null;
  return trimmed.startsWith("0x") ? trimmed : `0x${trimmed}`;
}

function byteLength(hex: string) {
  return Math.max(0, Math.floor((hex.length - 2) / 2));
}

function addressFromWord(value: string): string | null {
  const word = value.trim().toLowerCase();
  if (!/^0x[0-9a-f]{64}$/.test(word)) return null;
  const body = word.slice(26);
  if (/^0+$/.test(body)) return null;
  const candidate = `0x${body}`;
  return isAddress(candidate) ? getAddress(candidate) : null;
}

function decodeAddress(data: string): string | null {
  try {
    const [value] = decodeAbiParameters([{ type: "address" }], data as Hex);
    return isAddress(value) ? getAddress(value) : null;
  } catch {
    return null;
  }
}

function decodeAddressArray(data: string): string[] | null {
  try {
    const [values] = decodeAbiParameters([{ type: "address[]" }], data as Hex);
    return values.filter((value) => isAddress(value)).map((value) => getAddress(value));
  } catch {
    return null;
  }
}

function decodeUint8(data: string): number | null {
  try {
    const [value] = decodeAbiParameters([{ type: "uint8" }], data as Hex);
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed >= 0 && parsed <= 255 ? parsed : null;
  } catch {
    return null;
  }
}

function decodeUint256(data: string): bigint | null {
  try {
    const [value] = decodeAbiParameters([{ type: "uint256" }], data as Hex);
    return typeof value === "bigint" ? value : null;
  } catch {
    return null;
  }
}

function readableText(value: string): string | null {
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!cleaned) return null;
  if (!/^[\u0020-\u007e]+$/.test(cleaned)) return null;
  return cleaned.slice(0, 128);
}

function hexToText(value: string): string | null {
  const hex = value.startsWith("0x") ? value.slice(2) : value;
  if (!hex || hex.length % 2 !== 0) return null;
  let result = "";
  for (let index = 0; index < hex.length; index += 2) {
    const code = Number.parseInt(hex.slice(index, index + 2), 16);
    if (Number.isNaN(code)) return null;
    if (code === 0) break;
    result += String.fromCharCode(code);
  }
  return readableText(result);
}

function decodeText(data: string): string | null {
  try {
    const [value] = decodeAbiParameters([{ type: "string" }], data as Hex);
    return typeof value === "string" ? readableText(value) : null;
  } catch {
    const hex = data.startsWith("0x") ? data.slice(2) : data;
    if (hex.length >= 64) {
      const word = hexToText(hex.slice(0, 64));
      if (word) return word;
    }
    return hexToText(hex);
  }
}

async function callContract(
  context: ScanContext,
  to: string,
  data: string,
): Promise<CallOutcome> {
  const result = await rpcCall<unknown>(
    context.network,
    "eth_call",
    [{ to, data }, "latest"],
    {
      deadline: context.deadline,
      budget: context.budget,
      cacheTtlMs: 30_000,
    },
  );

  if (result.ok) {
    if (typeof result.result === "string") {
      return { ok: true, data: result.result, revert: false, error: null };
    }
    return {
      ok: false,
      data: null,
      revert: false,
      error: "RPC returned a non-string eth_call result.",
    };
  }

  return {
    ok: false,
    data: null,
    revert: result.error.kind === "revert",
    error: result.error.message,
  };
}

function abiFunctions(abi: unknown[] | null): Record<string, unknown>[] {
  if (!abi) return [];
  const functions: Record<string, unknown>[] = [];
  for (const item of abi) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    if (record.type === "function" && typeof record.name === "string") {
      functions.push(record);
    }
  }
  return functions;
}

function functionHasNoInputs(item: Record<string, unknown>) {
  return !Array.isArray(item.inputs) || item.inputs.length === 0;
}

function isPrivilegedFunctionName(name: string) {
  return (
    /^mint/i.test(name) ||
    /^burn/i.test(name) ||
    /^(pause|unpause)$/i.test(name) ||
    /^set[A-Z]/.test(name) ||
    /^(transferOwnership|renounceOwnership|grantRole|revokeRole|upgradeTo|upgradeToAndCall|changeAdmin|withdraw|withdrawTo|sweep|rescue|blacklist|whitelist|freeze|unfreeze|kill)$/i.test(
      name,
    )
  );
}

async function readErc20(
  context: ScanContext,
  address: string,
  explorerToken: ExplorerTokenInfo | null,
): Promise<Erc20Read> {
  const results = await Promise.all(
    ERC20_SPECS.map(async (spec) => {
      const call = await callContract(context, address, spec.selector);
      if (!call.ok) {
        return {
          key: spec.key,
          status: call.revert ? ("revert" as const) : ("unavailable" as const),
          value: null,
        };
      }

      if (spec.kind === "text") {
        const value = decodeText(call.data ?? "");
        return {
          key: spec.key,
          status: value ? ("ok" as const) : ("malformed" as const),
          value,
        };
      }

      if (spec.kind === "uint8") {
        const value = decodeUint8(call.data ?? "");
        return {
          key: spec.key,
          status: value !== null ? ("ok" as const) : ("malformed" as const),
          value,
        };
      }

      const value = decodeUint256(call.data ?? "");
      return {
        key: spec.key,
        status: value !== null ? ("ok" as const) : ("malformed" as const),
        value: value !== null ? value.toString() : null,
      };
    }),
  );

  const byKey = Object.fromEntries(results.map((item) => [item.key, item]));
  const name = typeof byKey.name?.value === "string" ? byKey.name.value : null;
  const symbol = typeof byKey.symbol?.value === "string" ? byKey.symbol.value : null;
  const decimals = typeof byKey.decimals?.value === "number" ? byKey.decimals.value : null;
  const totalSupply =
    typeof byKey.totalSupply?.value === "string" ? byKey.totalSupply.value : null;

  const okCount = results.filter((item) => item.status === "ok").length;
  const revertCount = results.filter((item) => item.status === "revert").length;
  const unavailableCount = results.filter((item) => item.status === "unavailable").length;
  const malformedCount = results.filter((item) => item.status === "malformed").length;
  const complete = okCount === ERC20_SPECS.length;

  let metadata: OnChainErc20Metadata | null = null;
  if (okCount > 0) {
    metadata = {
      name,
      symbol,
      decimals,
      totalSupply,
      formattedTotalSupply: safeFormatUnits(totalSupply, decimals),
      source: "rpc",
    };
  } else if (explorerToken) {
    metadata = {
      name: explorerToken.name,
      symbol: explorerToken.symbol,
      decimals: explorerToken.decimals,
      totalSupply: explorerToken.totalSupply,
      formattedTotalSupply: safeFormatUnits(
        explorerToken.totalSupply,
        explorerToken.decimals,
      ),
      source: "explorer",
    };
  }

  let status: OnChainStatus;
  let summary: string;
  let detail: string;

  if (complete) {
    status = "pass";
    summary = "The contract exposes the standard ERC-20 read interface.";
    detail =
      "name(), symbol(), decimals(), and totalSupply() all returned decodable values over read-only RPC calls.";
  } else if (okCount > 0 && unavailableCount === 0 && malformedCount === 0) {
    status = "warn";
    summary = "The ERC-20 interface is present but incomplete.";
    detail = `${okCount} of ${ERC20_SPECS.length} standard ERC-20 reads succeeded; ${revertCount} reverted.`;
  } else if (okCount > 0) {
    status = "unknown";
    summary = "ERC-20 metadata could not be fully checked.";
    detail = `${okCount} standard reads succeeded, ${revertCount} reverted, ${unavailableCount} were unavailable, and ${malformedCount} returned undecodable data.`;
  } else if (revertCount === ERC20_SPECS.length) {
    status = "not-applicable";
    summary = "No standard ERC-20 read interface was detected.";
    detail =
      "All four standard ERC-20 read calls reverted. This address may be a non-token contract, or the token may use a non-standard interface.";
  } else {
    status = "unknown";
    summary = "ERC-20 metadata was not available.";
    detail = `${unavailableCount} standard reads were unavailable and ${revertCount} reverted. The token interface could not be confirmed.`;
  }

  const mismatchFields: string[] = [];
  if (explorerToken && metadata) {
    if (
      explorerToken.symbol &&
      metadata.symbol &&
      explorerToken.symbol.trim().toLowerCase() !== metadata.symbol.trim().toLowerCase()
    ) {
      mismatchFields.push("symbol");
    }
    if (
      explorerToken.name &&
      metadata.name &&
      explorerToken.name.trim().toLowerCase() !== metadata.name.trim().toLowerCase()
    ) {
      mismatchFields.push("name");
    }
    if (
      explorerToken.decimals !== null &&
      metadata.decimals !== null &&
      explorerToken.decimals !== metadata.decimals
    ) {
      mismatchFields.push("decimals");
    }
  }

  if (mismatchFields.length > 0) {
    status = "warn";
    detail += ` Explorer metadata differs for: ${mismatchFields.join(", ")}. Review the token contract before trusting either source.`;
  }

  if (explorerToken && okCount === 0) {
    status = unavailableCount > 0 ? "unknown" : "warn";
    summary =
      unavailableCount > 0
        ? "The explorer indexes this address as a token, but RPC confirmation was unavailable."
        : "The explorer indexes this address as a token, but on-chain metadata reads did not confirm it.";
    detail =
      "Explorer token metadata is shown as secondary evidence only. None of the standard ERC-20 reads returned a decodable value, so the token interface is not treated as passing.";
  }

  const evidence: OnChainEvidence[] = [];
  if (metadata?.name) evidence.push({ label: "Name", value: metadata.name });
  if (metadata?.symbol) evidence.push({ label: "Symbol", value: metadata.symbol });
  if (metadata?.decimals !== null && metadata?.decimals !== undefined) {
    evidence.push({ label: "Decimals", value: String(metadata.decimals) });
  }
  if (metadata?.formattedTotalSupply) {
    evidence.push({
      label: "Total supply",
      value: `${metadata.formattedTotalSupply} ${metadata.symbol ?? ""}`.trim(),
    });
  }
  if (mismatchFields.length > 0) {
    evidence.push({ label: "Explorer mismatch", value: mismatchFields.join(", ") });
  }

  return {
    status,
    summary,
    detail,
    evidence,
    metadata,
    fields: { name, symbol, decimals, totalSupply },
    complete,
  };
}

async function readProxy(
  context: ScanContext,
  address: string,
  explorerProxyType: string | null,
  explorerImplementations: string[],
): Promise<ProxyRead> {
  const [implementationSlot, beaconSlot, adminSlot] = await Promise.all([
    rpcCall<unknown>(context.network, "eth_getStorageAt", [address, EIP1967_IMPLEMENTATION_SLOT, "latest"], {
      deadline: context.deadline,
      budget: context.budget,
      cacheTtlMs: 60_000,
    }),
    rpcCall<unknown>(context.network, "eth_getStorageAt", [address, EIP1967_BEACON_SLOT, "latest"], {
      deadline: context.deadline,
      budget: context.budget,
      cacheTtlMs: 60_000,
    }),
    rpcCall<unknown>(context.network, "eth_getStorageAt", [address, EIP1967_ADMIN_SLOT, "latest"], {
      deadline: context.deadline,
      budget: context.budget,
      cacheTtlMs: 60_000,
    }),
  ]);

  const storageCalls = [implementationSlot, beaconSlot, adminSlot];
  const storageAvailable = storageCalls.every(
    (item) => item.ok && typeof item.result === "string",
  );
  const implementation =
    implementationSlot.ok && typeof implementationSlot.result === "string"
      ? addressFromWord(implementationSlot.result)
      : null;
  const admin =
    adminSlot.ok && typeof adminSlot.result === "string"
      ? addressFromWord(adminSlot.result)
      : null;
  const beacon =
    beaconSlot.ok && typeof beaconSlot.result === "string"
      ? addressFromWord(beaconSlot.result)
      : null;

  const evidence: OnChainEvidence[] = [];
  if (implementation) {
    evidence.push({
      label: "EIP-1967 implementation",
      value: implementation,
      href: addressLink(context.network, implementation),
    });
  }
  if (beacon) {
    evidence.push({
      label: "EIP-1967 beacon",
      value: beacon,
      href: addressLink(context.network, beacon),
    });
  }
  if (admin) {
    evidence.push({
      label: "EIP-1967 admin",
      value: admin,
      href: addressLink(context.network, admin),
    });
  }
  if (explorerProxyType) {
    evidence.push({ label: "Explorer proxy type", value: explorerProxyType });
  }
  if (explorerImplementations.length > 0) {
    evidence.push({
      label: "Explorer implementations",
      value: explorerImplementations.join(", "),
    });
  }

  let implementationCodeOk: boolean | null = null;
  let effectiveImplementation = implementation;
  let beaconReadFailed = false;

  if (implementation) {
    const code = await rpcCall<unknown>(
      context.network,
      "eth_getCode",
      [implementation, "latest"],
      { deadline: context.deadline, budget: context.budget, cacheTtlMs: 60_000 },
    );
    if (code.ok && typeof code.result === "string") {
      implementationCodeOk = code.result !== "0x" && code.result !== "0x0";
    }
  } else if (beacon) {
    const beaconCall = await callContract(
      context,
      beacon,
      BEACON_IMPLEMENTATION_SELECTOR,
    );
    if (beaconCall.ok && beaconCall.data) {
      const beaconImplementation = decodeAddress(beaconCall.data);
      if (beaconImplementation) {
        effectiveImplementation = beaconImplementation;
        evidence.push({
          label: "Beacon implementation",
          value: beaconImplementation,
          href: addressLink(context.network, beaconImplementation),
        });
        const code = await rpcCall<unknown>(
          context.network,
          "eth_getCode",
          [beaconImplementation, "latest"],
          { deadline: context.deadline, budget: context.budget, cacheTtlMs: 60_000 },
        );
        if (code.ok && typeof code.result === "string") {
          implementationCodeOk = code.result !== "0x" && code.result !== "0x0";
        }
      } else {
        beaconReadFailed = true;
      }
    } else {
      beaconReadFailed = true;
    }
  }

  if (implementation || effectiveImplementation) {
    const target = effectiveImplementation ?? implementation;
    if (implementationCodeOk === false) {
      return {
        status: "fail",
        summary: "The proxy points at an implementation with no bytecode.",
        detail:
          "An EIP-1967 slot resolved to an implementation address, but eth_getCode returned no runtime bytecode there.",
        evidence,
        implementation: target,
        admin,
        beacon,
        explorerProxyType,
        explorerImplementations,
        implementationCodeOk,
        recommendation:
          "Treat the proxy as broken until the implementation address and upgrade process are verified.",
      };
    }

    if (implementationCodeOk === null) {
      return {
        status: "warn",
        summary: "A proxy implementation was detected but its code could not be checked.",
        detail:
          "The implementation address resolved, but the follow-up bytecode read was unavailable. The proxy may be valid; the evidence is incomplete.",
        evidence,
        implementation: target,
        admin,
        beacon,
        explorerProxyType,
        explorerImplementations,
        implementationCodeOk,
        recommendation: "Re-run the scan or inspect the implementation in the QIE explorer.",
      };
    }

    return {
      status: "pass",
      summary: "A standard EIP-1967 proxy implementation was detected.",
      detail: implementation
        ? "The EIP-1967 implementation slot resolved to an address with deployed bytecode."
        : "The EIP-1967 beacon resolved to an implementation address with deployed bytecode.",
      evidence,
      implementation: target,
      admin,
      beacon,
      explorerProxyType,
      explorerImplementations,
      implementationCodeOk,
      recommendation:
        "Review the implementation contract separately, including its upgrade authority and initializer state.",
    };
  }

  if (beaconReadFailed && beacon) {
    return {
      status: "unknown",
      summary: "A beacon proxy was detected but its implementation could not be resolved.",
      detail:
        "The EIP-1967 beacon slot is set, but the beacon's implementation() call did not return a usable address.",
      evidence,
      implementation: null,
      admin,
      beacon,
      explorerProxyType,
      explorerImplementations,
      implementationCodeOk,
      recommendation:
        "Read the beacon contract directly before relying on the proxy's implementation.",
    };
  }

  if (admin) {
    return {
      status: "warn",
      summary: "An EIP-1967 admin was detected without a standard implementation slot.",
      detail:
        "The admin slot is set, but no implementation or beacon slot resolved to an address. This may be a non-standard or partially indexed proxy.",
      evidence,
      implementation: null,
      admin,
      beacon,
      explorerProxyType,
      explorerImplementations,
      implementationCodeOk,
      recommendation:
        "Read the proxy storage layout and implementation mechanism before interacting with the contract.",
    };
  }

  if (explorerProxyType || explorerImplementations.length > 0) {
    return {
      status: "warn",
      summary: "The explorer reports a proxy, but standard EIP-1967 slots were not detected.",
      detail:
        "The QIE explorer identifies this address as a proxy, but the EIP-1967 implementation, beacon, and admin slots did not resolve. The proxy may use a non-standard pattern.",
      evidence,
      implementation: explorerImplementations[0] ?? null,
      admin,
      beacon,
      explorerProxyType,
      explorerImplementations,
      implementationCodeOk,
      recommendation:
        "Confirm the proxy pattern in the contract source or storage layout before relying on upgrade behavior.",
    };
  }

  if (!storageAvailable) {
    return {
      status: "unknown",
      summary: "Standard proxy slots could not be read completely.",
      detail:
        "One or more EIP-1967 storage reads failed, so a proxy cannot be ruled in or out.",
      evidence,
      implementation: null,
      admin,
      beacon,
      explorerProxyType,
      explorerImplementations,
      implementationCodeOk,
    };
  }

  return {
    status: "not-applicable",
    summary: "No standard EIP-1967 proxy signal was detected.",
    detail:
      "The implementation, beacon, and admin slots were zero, and the explorer did not report a proxy. Non-standard proxy patterns cannot be excluded.",
    evidence,
    implementation: null,
    admin,
    beacon,
    explorerProxyType,
    explorerImplementations,
    implementationCodeOk,
  };
}

async function readDeployment(
  context: ScanContext,
  address: string,
  addressInfo: ExplorerAddressInfo | null,
  contractInfo: ExplorerSmartContract | null,
): Promise<DeploymentRead> {
  const creationHash =
    addressInfo?.creationTransactionHash ?? contractInfo?.transactionHash ?? null;
  const creator = addressInfo?.creatorAddressHash ?? null;

  if (!creationHash) {
    return {
      status: "unknown",
      summary: "No deployment transaction was reported.",
      detail:
        "The QIE explorer did not return a creation transaction hash for this contract. This can happen for factory deployments, older contracts, or incomplete indexing.",
      evidence: creator ? [{ label: "Creator", value: creator }] : [],
      txHash: null,
      blockNumber: null,
      timestamp: null,
      creator,
    };
  }

  const transaction = await getTransaction(context.network, creationHash, {
    deadline: context.deadline,
    budget: context.budget,
  });
  if (!transaction.ok) {
    return {
      status: "unknown",
      summary: "The deployment transaction could not be loaded.",
      detail: transaction.error,
      evidence: [
        {
          label: "Creation transaction",
          value: creationHash,
          href: txLink(context.network, creationHash),
        },
        ...(creator ? [{ label: "Creator", value: creator } as const] : []),
      ],
      txHash: creationHash,
      blockNumber: null,
      timestamp: null,
      creator,
    };
  }

  const tx: ExplorerTransaction = transaction.data;
  const evidence: OnChainEvidence[] = [
    {
      label: "Creation transaction",
      value: tx.hash,
      href: txLink(context.network, tx.hash),
    },
  ];
  if (tx.blockNumber !== null) {
    evidence.push({ label: "Block", value: String(tx.blockNumber) });
  }
  if (tx.timestamp) evidence.push({ label: "Timestamp", value: tx.timestamp });
  if (tx.from) evidence.push({ label: "Deployer", value: tx.from });

  const createdMatches =
    tx.createdContract !== null &&
    tx.createdContract.toLowerCase() === address.toLowerCase();

  if (tx.status === "error") {
    return {
      status: "fail",
      summary: "The deployment transaction is marked as failed.",
      detail:
        "The explorer reports an error status for the transaction that created this address.",
      evidence,
      txHash: tx.hash,
      blockNumber: tx.blockNumber,
      timestamp: tx.timestamp,
      creator: tx.from ?? creator,
    };
  }

  if (!createdMatches) {
    return {
      status: "warn",
      summary: "Deployment evidence does not explicitly link this address.",
      detail:
        tx.createdContract === null
          ? "A creation transaction was found, but the explorer did not include a created-contract link."
          : `The transaction's created contract is ${tx.createdContract}, not the scanned address.`,
      evidence,
      txHash: tx.hash,
      blockNumber: tx.blockNumber,
      timestamp: tx.timestamp,
      creator: tx.from ?? creator,
    };
  }

  if (tx.status !== "ok") {
    return {
      status: "warn",
      summary: "Deployment transaction evidence is incomplete.",
      detail:
        "The transaction links to this address, but the explorer did not report a successful status.",
      evidence,
      txHash: tx.hash,
      blockNumber: tx.blockNumber,
      timestamp: tx.timestamp,
      creator: tx.from ?? creator,
    };
  }

  return {
    status: "pass",
    summary: "A successful deployment transaction links to this address.",
    detail:
      "The QIE explorer reports a successful creation transaction whose created-contract field matches the scanned address.",
    evidence,
    txHash: tx.hash,
    blockNumber: tx.blockNumber,
    timestamp: tx.timestamp,
    creator: tx.from ?? creator,
  };
}

async function readPrivileged(
  context: ScanContext,
  address: string,
  abi: unknown[] | null,
  implementationAbi: unknown[] | null,
): Promise<PrivilegedRead> {
  const effectiveAbi =
    implementationAbi && implementationAbi.length > 0
      ? implementationAbi
      : abi && abi.length > 0
        ? abi
        : null;
  const functions = abiFunctions(effectiveAbi);
  const abiAvailable = effectiveAbi !== null;
  const ownerGetters = OWNER_SELECTORS.filter((entry) =>
    functions.some(
      (item) => item.name === entry.name && functionHasNoInputs(item),
    ),
  );
  const hasGetOwners = functions.some(
    (item) => item.name === "getOwners" && functionHasNoInputs(item),
  );
  const privilegedFunctions = Array.from(
    new Set(
      functions
        .map((item) => item.name)
        .filter((name): name is string => typeof name === "string" && isPrivilegedFunctionName(name)),
    ),
  ).sort();
  const roleBasedAccessControl =
    functions.some((item) => item.name === "grantRole") &&
    functions.some((item) => item.name === "hasRole");

  const evidence: OnChainEvidence[] = [];
  const owners: string[] = [];
  let ownerSource: "rpc" | "abi" | null = null;
  let ownerCallFailed = false;
  let ownerGetterPresent = ownerGetters.length > 0 || hasGetOwners;

  if (privilegedFunctions.length > 0) {
    evidence.push({
      label: "Privileged functions",
      value: privilegedFunctions.slice(0, 10).join(", "),
    });
  }
  if (roleBasedAccessControl) {
    evidence.push({ label: "Access control", value: "AccessControl-style roles detected" });
  }

  if (abiAvailable) {
    if (ownerGetters.length > 0) {
      ownerSource = "abi";
      for (const getter of ownerGetters) {
        const call = await callContract(context, address, getter.selector);
        if (!call.ok || !call.data) {
          ownerCallFailed = true;
          continue;
        }
        const owner = decodeAddress(call.data);
        if (owner && owner !== ZERO_ADDRESS && !owners.includes(owner)) {
          owners.push(owner);
        }
      }
    }

    if (hasGetOwners) {
      const call = await callContract(context, address, GET_OWNERS_SELECTOR);
      if (call.ok && call.data) {
        const result = decodeAddressArray(call.data);
        if (result) {
          for (const owner of result) {
            if (owner !== ZERO_ADDRESS && !owners.includes(owner)) owners.push(owner);
          }
        } else {
          ownerCallFailed = true;
        }
      } else {
        ownerCallFailed = true;
      }
    }
  } else {
    ownerSource = "rpc";
    ownerGetterPresent = false;
    for (const getter of OWNER_SELECTORS.slice(0, 2)) {
      const call = await callContract(context, address, getter.selector);
      if (call.ok && call.data) {
        const owner = decodeAddress(call.data);
        if (owner && owner !== ZERO_ADDRESS && !owners.includes(owner)) {
          owners.push(owner);
        }
      } else if (!call.revert) {
        ownerCallFailed = true;
      }
    }
  }

  for (const owner of owners.slice(0, 4)) {
    evidence.push({
      label: ownerSource === "abi" ? "Owner getter" : "Detected authority",
      value: owner,
      href: addressLink(context.network, owner),
    });
  }

  if (owners.length > 0) {
    return {
      status: "warn",
      summary:
        privilegedFunctions.length > 0
          ? "Privileged functions and a live owner/admin authority were detected."
          : "A live owner/admin authority was detected.",
      detail:
        "Owner-style authority is visible in public state. This is not automatically a defect, but the key holder can affect contract behavior.",
      evidence,
      recommendation:
        "Confirm who controls the owner/admin address, whether it is a multisig or timelock, and how each privileged function is guarded.",
      owners,
      ownerSource,
      privilegedFunctions,
      roleBasedAccessControl,
    };
  }

  if (privilegedFunctions.length > 0 || roleBasedAccessControl) {
    return {
      status: "warn",
      summary: "Known privileged functions are exposed by the published ABI.",
      detail: roleBasedAccessControl
        ? "AccessControl-style roles are present. Role holders are not enumerated by this scan; review grantRole/revokeRole events and admin keys."
        : "The published ABI exposes functions such as mint, burn, pause, upgrade, or admin setters. Access modifiers are not evaluated by this scan.",
      evidence,
      recommendation:
        "Review each privileged function's access control, key management, and operational process before relying on the contract.",
      owners,
      ownerSource,
      privilegedFunctions,
      roleBasedAccessControl,
    };
  }

  if (!abiAvailable) {
    return {
      status: "unknown",
      summary: "Owner and privileged functions could not be confirmed.",
      detail:
        ownerCallFailed
          ? "No verified ABI is available, and the standard owner()/admin() calls did not return an address. Other authority may still exist."
          : "No verified ABI is available, and no standard owner/admin getter returned an address. Other authority may still exist.",
      evidence,
      recommendation:
        "Verify the source in the QIE explorer or inspect the bytecode before assuming that no privileged functions exist.",
      owners,
      ownerSource,
      privilegedFunctions,
      roleBasedAccessControl,
    };
  }

  if (ownerGetterPresent && ownerCallFailed) {
    return {
      status: "warn",
      summary: "An owner getter is present but did not return an address.",
      detail:
        "The published ABI exposes an owner-style function, but the read-only call reverted or returned undecodable data. Confirm the authority manually.",
      evidence,
      recommendation:
        "Call the owner/admin getter directly in the QIE explorer and inspect the access-control implementation.",
      owners,
      ownerSource,
      privilegedFunctions,
      roleBasedAccessControl,
    };
  }

  return {
    status: "pass",
    summary: "No known owner authority or privileged function was found in the published ABI.",
    detail:
      "The verified ABI did not expose owner/admin getters or the privileged function names checked by ChainReady. Undocumented authority and proxy implementation logic can still exist.",
    evidence,
    owners,
    ownerSource,
    privilegedFunctions,
    roleBasedAccessControl,
  };
}

function safeFormatUnits(value: string | null, decimals: number | null) {
  if (value === null || decimals === null) return null;
  try {
    return formatUnits(BigInt(value), decimals);
  } catch {
    return null;
  }
}

function verificationDetail(
  state: "verified" | "partial" | "unverified" | "unknown",
  contractInfo: ExplorerSmartContract | null,
) {
  switch (state) {
    case "verified":
      return "The QIE explorer reports verified source and bytecode.";
    case "partial":
      return "The QIE explorer reports verification, but marks it as partial or not fully verified.";
    case "unverified":
      return "The QIE explorer does not report verified source for this contract.";
    default:
      return contractInfo
        ? "Explorer verification data was incomplete."
        : "The QIE explorer could not be queried for verification status.";
  }
}

export async function scanContract(
  input: ScanContractInput,
): Promise<OnChainScanResult> {
  const parsed = parseContractAddress(input.address);
  if (!parsed.ok) throw new ContractScanInputError(parsed.error);

  const network = getQieNetwork(input.network);
  const address = parsed.address;
  const started = Date.now();
  const deadline =
    started + Math.min(Math.max(input.deadlineMs ?? 25_000, 5_000), 30_000);
  const context: ScanContext = {
    network,
    deadline,
    budget: new RequestBudget(20),
  };

  const [probe, addressInfo, contractInfo] = await Promise.all([
    probeRpc(network, { deadline }),
    getAddressInfo(network, address, { deadline, budget: context.budget }),
    getSmartContract(network, address, { deadline, budget: context.budget }),
  ]);

  const addressData = addressInfo.ok ? addressInfo.data : null;
  const contractData = contractInfo.ok ? contractInfo.data : null;
  const explorerReachable =
    addressInfo.ok ||
    contractInfo.ok ||
    (!addressInfo.ok && addressInfo.status === 404) ||
    (!contractInfo.ok && contractInfo.status === 404);
  const explorerError = explorerReachable
    ? undefined
    : !addressInfo.ok
      ? addressInfo.error
      : !contractInfo.ok
        ? contractInfo.error
        : undefined;

  const networkMatches = probe.ok && probe.chainId === network.chainId;
  const rpcAvailable = probe.ok;

  let code: string | null = null;
  let codeReadFailed = false;
  let blockNumber: number | null = null;
  let gasPriceWei: string | null = null;

  if (rpcAvailable) {
    const [codeResult, blockResult, gasResult] = await Promise.all([
      rpcCall<unknown>(network, "eth_getCode", [address, "latest"], {
        deadline,
        budget: context.budget,
        cacheTtlMs: 60_000,
      }),
      rpcCall<unknown>(network, "eth_blockNumber", [], {
        deadline,
        budget: context.budget,
        cacheTtlMs: 10_000,
      }),
      rpcCall<unknown>(network, "eth_gasPrice", [], {
        deadline,
        budget: context.budget,
        cacheTtlMs: 10_000,
      }),
    ]);

    if (
      codeResult.ok &&
      typeof codeResult.result === "string" &&
      /^0x[0-9a-f]*$/i.test(codeResult.result) &&
      codeResult.result.length % 2 === 0
    ) {
      code = codeResult.result.toLowerCase();
    } else {
      codeReadFailed = true;
    }

    if (blockResult.ok && typeof blockResult.result === "string") {
      const parsedBlock = Number(BigInt(blockResult.result));
      if (Number.isSafeInteger(parsedBlock)) blockNumber = parsedBlock;
    }
    if (gasResult.ok && typeof gasResult.result === "string") {
      gasPriceWei = gasResult.result;
    }
  }

  const contractState: ContractState =
    code === null ? "unknown" : code === "0x" || code === "0x0" ? "eoa" : "contract";
  const isContract = contractState === "contract";
  const bytecodeHash = isContract ? keccak256(code as Hex) : null;
  const bytecodeSize = isContract ? byteLength(code as string) : null;
  const explorerCode = normalizeHex(contractData?.deployedBytecode);
  const bytecodeMatchesExplorer =
    isContract && explorerCode && explorerCode.length > 2
      ? explorerCode === code
      : null;

  const verificationState: "verified" | "partial" | "unverified" | "unknown" =
    contractState === "eoa"
      ? "unknown"
      : !addressData && !contractData
        ? "unknown"
        : !(addressData?.isVerified ?? contractData?.isVerified ?? false)
          ? "unverified"
          : contractData?.isPartiallyVerified === true ||
              contractData?.isFullyVerified === false
            ? "partial"
            : "verified";

  const sourceAvailable = Boolean(contractData?.sourceCode?.trim());
  const abiAvailable = Boolean(contractData?.abi && contractData.abi.length > 0);
  const abiFunctionCount = contractData?.abi
    ? abiFunctions(contractData.abi).length
    : null;
  const contractName =
    contractData?.name ?? addressData?.name ?? findOfficialToken(network.id, address)?.symbol ?? null;

  const [deployment, erc20] = await Promise.all([
    isContract
      ? readDeployment(context, address, addressData, contractData)
      : Promise.resolve<DeploymentRead>({
          status: contractState === "eoa" ? "not-applicable" : "unknown",
          summary:
            contractState === "eoa"
              ? "No contract exists to trace a deployment for."
              : "Deployment evidence could not be checked.",
          detail:
            contractState === "eoa"
              ? "The address has no runtime bytecode on the selected network."
              : "Deployment evidence could not be checked because RPC bytecode was unavailable.",
          evidence: [],
          txHash: null,
          blockNumber: null,
          timestamp: null,
          creator: null,
        }),
    isContract && rpcAvailable
      ? readErc20(context, address, addressData?.token ?? null)
      : Promise.resolve<Erc20Read>({
          status: contractState === "eoa" ? "not-applicable" : "unknown",
          summary:
            contractState === "eoa"
              ? "ERC-20 metadata is not applicable to an address with no contract."
              : "ERC-20 metadata was not checked.",
          detail:
            contractState === "eoa"
              ? "The address has no contract bytecode."
              : "The RPC did not return contract bytecode, so token reads were skipped.",
          evidence: [],
          metadata: null,
          fields: { name: null, symbol: null, decimals: null, totalSupply: null },
          complete: false,
        }),
  ]);

  let proxy: ProxyRead;
  if (!isContract) {
    proxy = {
      status: contractState === "eoa" ? "not-applicable" : "unknown",
      summary:
        contractState === "eoa"
          ? "No contract exists to inspect for a proxy pattern."
          : "Proxy slots could not be read.",
      detail:
        contractState === "eoa"
          ? "The address has no runtime bytecode on the selected network."
          : "Proxy slots could not be read because RPC bytecode was unavailable.",
      evidence: [],
      implementation: null,
      admin: null,
      beacon: null,
      explorerProxyType: addressData?.proxyType ?? contractData?.proxyType ?? null,
      explorerImplementations: [
        ...(addressData?.implementations ?? []),
        ...(contractData?.implementations ?? []),
      ].map((item) => item.address),
      implementationCodeOk: null,
    };
  } else if (!rpcAvailable) {
    proxy = {
      status: "unknown",
      summary: "Proxy slots could not be read.",
      detail: "The QIE RPC was unavailable, so EIP-1967 storage could not be checked.",
      evidence: [],
      implementation: null,
      admin: null,
      beacon: null,
      explorerProxyType: addressData?.proxyType ?? contractData?.proxyType ?? null,
      explorerImplementations: [
        ...(addressData?.implementations ?? []),
        ...(contractData?.implementations ?? []),
      ].map((item) => item.address),
      implementationCodeOk: null,
    };
  } else {
    const explorerImplementations = [
      ...(addressData?.implementations ?? []),
      ...(contractData?.implementations ?? []),
    ].map((item) => item.address);
    proxy = await readProxy(
      context,
      address,
      addressData?.proxyType ?? contractData?.proxyType ?? null,
      explorerImplementations,
    );
  }

  let implementationAbi: unknown[] | null = null;
  if (proxy.implementation && explorerReachable) {
    const implementationContract = await getSmartContract(network, proxy.implementation, {
      deadline,
      budget: context.budget,
    });
    if (implementationContract.ok) implementationAbi = implementationContract.data.abi;
  }

  let privileged: PrivilegedRead;
  if (!isContract) {
    privileged = {
      status: contractState === "eoa" ? "not-applicable" : "unknown",
      summary:
        contractState === "eoa"
          ? "No contract exists to inspect for owner authority."
          : "Owner and privileged functions could not be checked.",
      detail:
        contractState === "eoa"
          ? "The address has no runtime bytecode on the selected network."
          : "Owner functions could not be checked because RPC bytecode was unavailable.",
      evidence: [],
      owners: [],
      ownerSource: null,
      privilegedFunctions: [],
      roleBasedAccessControl: false,
    };
  } else if (!rpcAvailable && !abiAvailable && !implementationAbi) {
    privileged = {
      status: "unknown",
      summary: "Owner and privileged functions could not be checked.",
      detail:
        "The QIE RPC was unavailable and no verified ABI was available to inspect the contract interface.",
      evidence: [],
      owners: [],
      ownerSource: null,
      privilegedFunctions: [],
      roleBasedAccessControl: false,
    };
  } else {
    privileged = await readPrivileged(
      context,
      address,
      contractData?.abi ?? null,
      implementationAbi,
    );
  }

  const official = findOfficialToken(network.id, address);
  let officialStatus: OnChainStatus = "not-applicable";
  let officialSummary = "This address is not a tracked official QIE token.";
  let officialDetail =
    "ChainReady tracks QUSDC and WQIE on QIE Mainnet. Other token addresses are not evaluated by this check.";
  const officialEvidence: OnChainEvidence[] = [];

  if (official) {
    officialEvidence.push(
      { label: "Official token", value: official.symbol },
      { label: "Reference", value: official.referenceUrl, href: official.referenceUrl },
      {
        label: "Expected metadata",
        value: `${official.name} · ${official.symbol} · ${official.decimals} decimals`,
      },
    );

    if (contractState === "unknown") {
      officialStatus = "unknown";
      officialSummary = "The official token could not be confirmed on-chain.";
      officialDetail =
        "The address matches a tracked QIE token, but RPC bytecode was unavailable.";
    } else if (contractState === "eoa") {
      officialStatus = "fail";
      officialSummary = "A tracked official token address has no bytecode on this network.";
      officialDetail =
        "The address matches a tracked QIE token, but no contract exists at that address on the selected network.";
    } else {
      const rpcFields = erc20.fields;
      const explorerToken = addressData?.token ?? null;
      const mismatches: string[] = [];

      if (rpcFields.name !== null && rpcFields.name.toLowerCase() !== official.name.toLowerCase()) {
        mismatches.push(`name: expected ${official.name}, observed ${rpcFields.name}`);
      }
      if (
        rpcFields.symbol !== null &&
        rpcFields.symbol.toLowerCase() !== official.symbol.toLowerCase()
      ) {
        mismatches.push(`symbol: expected ${official.symbol}, observed ${rpcFields.symbol}`);
      }
      if (rpcFields.decimals !== null && rpcFields.decimals !== official.decimals) {
        mismatches.push(`decimals: expected ${official.decimals}, observed ${rpcFields.decimals}`);
      }
      if (
        explorerToken?.symbol &&
        explorerToken.symbol.toLowerCase() !== official.symbol.toLowerCase()
      ) {
        mismatches.push(`explorer symbol: expected ${official.symbol}, observed ${explorerToken.symbol}`);
      }
      if (
        explorerToken?.name &&
        explorerToken.name.toLowerCase() !== official.name.toLowerCase()
      ) {
        mismatches.push(`explorer name: expected ${official.name}, observed ${explorerToken.name}`);
      }
      if (
        explorerToken?.decimals !== null &&
        explorerToken?.decimals !== undefined &&
        explorerToken.decimals !== official.decimals
      ) {
        mismatches.push(
          `explorer decimals: expected ${official.decimals}, observed ${explorerToken.decimals}`,
        );
      }

      const rpcComplete =
        rpcFields.name !== null && rpcFields.symbol !== null && rpcFields.decimals !== null;

      if (mismatches.length > 0) {
        officialStatus = "fail";
        officialSummary = "The official token address does not match the expected metadata.";
        officialDetail = `Mismatches: ${mismatches.join("; ")}. Treat this as a possible impersonation or wrong-network deployment.`;
      } else if (rpcComplete) {
        officialStatus = "pass";
        officialSummary = "The official QIE token address and metadata match.";
        officialDetail =
          "The address, name, symbol, and decimals match the tracked QIE token. This does not assess reserves, liquidity, or issuer trust.";
      } else {
        officialStatus = "unknown";
        officialSummary = "Official token metadata could not be fully confirmed on-chain.";
        officialDetail =
          "The address matches a tracked QIE token, but one or more on-chain metadata fields were unavailable.";
      }

      if (rpcFields.symbol) {
        officialEvidence.push({ label: "Observed symbol", value: rpcFields.symbol });
      }
      if (rpcFields.decimals !== null) {
        officialEvidence.push({ label: "Observed decimals", value: String(rpcFields.decimals) });
      }
    }
  }

  const checks: OnChainCheck[] = [
    check(
      "address",
      "Valid contract address",
      "pass",
      "The address is a valid, non-zero EVM address.",
      "ChainReady validated the 0x-prefixed 20-byte address before making any network calls.",
      [
        { label: "Address", value: address, href: addressLink(network, address) },
        { label: "Network", value: `${network.name} (${network.chainId})` },
      ],
    ),
    check(
      "network",
      "Correct network",
      networkMatches ? "pass" : probe.chainId !== null ? "fail" : "unknown",
      networkMatches
        ? `The RPC reported the expected ${network.name} chain ID.`
        : probe.chainId !== null
          ? "The RPC reported a different chain ID."
          : "The selected network could not be confirmed.",
      networkMatches
        ? "eth_chainId matched the network selected in the scan."
        : probe.chainId !== null
          ? `Observed chain ID ${probe.chainId}; expected ${network.chainId}. Do not trust results from an unexpected chain.`
          : "No QIE RPC endpoint returned a chain ID, so the selected network could not be verified.",
      [
        { label: "Expected chain ID", value: String(network.chainId) },
        ...(probe.chainId !== null
          ? [{ label: "Observed chain ID", value: String(probe.chainId) }]
          : []),
      ],
    ),
    check(
      "bytecode",
      "Deployed contract bytecode",
      contractState === "contract" ? "pass" : contractState === "eoa" ? "fail" : "unknown",
      contractState === "contract"
        ? "Runtime bytecode exists at this address."
        : contractState === "eoa"
          ? "No contract bytecode exists at this address."
          : "Contract bytecode could not be read.",
      contractState === "contract"
        ? `eth_getCode returned ${bytecodeSize?.toLocaleString("en-US")} bytes of runtime bytecode.`
        : contractState === "eoa"
          ? "eth_getCode returned 0x. This is an externally owned account or an address with no deployed code on the selected network."
          : codeReadFailed
            ? "eth_getCode failed or returned an undecodable value."
            : "The QIE RPC was unavailable, so bytecode could not be checked.",
      [
        ...(bytecodeSize !== null
          ? [{ label: "Runtime size", value: `${bytecodeSize.toLocaleString("en-US")} bytes` }]
          : []),
        ...(addressData
          ? [
              {
                label: "Explorer contract record",
                value: addressData.isContract ? "Present" : "Not a contract",
              },
            ]
          : []),
      ],
    ),
    check(
      "bytecode-hash",
      "Runtime bytecode hash",
      bytecodeHash
        ? bytecodeMatchesExplorer === false
          ? "warn"
          : "pass"
        : contractState === "eoa"
          ? "not-applicable"
          : "unknown",
      bytecodeHash
        ? bytecodeMatchesExplorer === false
          ? "The runtime bytecode hash was computed, but it differs from the explorer's deployed bytecode."
          : "The runtime bytecode hash was computed from eth_getCode."
        : contractState === "eoa"
          ? "There is no runtime bytecode to hash."
          : "The runtime bytecode hash could not be computed.",
      bytecodeHash
        ? bytecodeMatchesExplorer === null
          ? "The hash is keccak256 of the runtime bytecode returned by the RPC. No explorer bytecode was available for comparison."
          : bytecodeMatchesExplorer
            ? "The runtime bytecode exactly matches the deployed bytecode reported by the QIE explorer."
            : "The RPC bytecode and the explorer's deployed bytecode differ. This can happen with indexing lag, metadata, or immutable values; review before relying on the hash."
        : contractState === "eoa"
          ? "No bytecode exists at the address."
          : "The hash requires a successful eth_getCode response.",
      bytecodeHash
        ? [
            { label: "keccak256", value: bytecodeHash },
            ...(bytecodeMatchesExplorer !== null
              ? [
                  {
                    label: "Explorer comparison",
                    value: bytecodeMatchesExplorer ? "Exact match" : "Mismatch",
                  },
                ]
              : []),
          ]
        : [],
    ),
    check(
      "verification",
      "Source verification status",
      contractState === "eoa"
        ? "not-applicable"
        : verificationState === "verified"
          ? "pass"
          : verificationState === "partial"
            ? "warn"
            : verificationState === "unverified"
              ? "warn"
              : "unknown",
      contractState === "eoa"
        ? "Source verification does not apply to an address with no contract."
        : verificationState === "verified"
          ? "The contract source is verified in the QIE explorer."
          : verificationState === "partial"
            ? "The contract is verified, but the explorer marks the verification as partial."
            : verificationState === "unverified"
              ? "The contract source is not verified in the QIE explorer."
              : "Source verification status could not be read.",
      verificationDetail(verificationState, contractData),
      [
        ...(contractData?.compilerVersion
          ? [{ label: "Compiler", value: contractData.compilerVersion }]
          : []),
        ...(contractData?.verifiedAt
          ? [{ label: "Verified at", value: contractData.verifiedAt }]
          : []),
        ...(contractData?.licenseType
          ? [{ label: "License", value: contractData.licenseType }]
          : []),
      ],
      verificationState === "unverified"
        ? "Ask the deployer to verify the source in the QIE explorer, or review the bytecode directly."
        : undefined,
    ),
    check(
      "abi",
      "ABI availability",
      contractState === "eoa"
        ? "not-applicable"
        : abiAvailable
          ? "pass"
          : "unknown",
      contractState === "eoa"
        ? "An ABI does not apply to an address with no contract."
        : abiAvailable
          ? "A published ABI is available from the QIE explorer."
          : "No published ABI is available.",
      contractState === "eoa"
        ? "No contract code exists at this address."
        : abiAvailable
          ? `The explorer returned an ABI with ${abiFunctionCount ?? 0} callable function${abiFunctionCount === 1 ? "" : "s"}.`
          : contractData
            ? "The explorer returned a contract record without an ABI. Unverified contracts usually do not have a published ABI."
            : "The QIE explorer could not be queried for an ABI.",
      abiFunctionCount !== null
        ? [{ label: "Callable functions", value: String(abiFunctionCount) }]
        : [],
      abiAvailable
        ? undefined
        : "Verify the source to publish an ABI, or decode the bytecode with a tool you trust.",
    ),
    check(
      "deployment",
      "Deployment transaction evidence",
      deployment.status,
      deployment.summary,
      deployment.detail,
      deployment.evidence,
    ),
    check(
      "erc20",
      "ERC-20 metadata",
      erc20.status,
      erc20.summary,
      erc20.detail,
      erc20.evidence,
    ),
    check(
      "proxy",
      "Proxy implementation detection",
      proxy.status,
      proxy.summary,
      proxy.detail,
      proxy.evidence,
      proxy.recommendation,
    ),
    check(
      "privileged",
      "Owner and privileged functions",
      privileged.status,
      privileged.summary,
      privileged.detail,
      privileged.evidence,
      privileged.recommendation,
    ),
    check(
      "official-token",
      "Official QIE token match",
      officialStatus,
      officialSummary,
      officialDetail,
      officialEvidence,
    ),
    check(
      "rpc",
      "RPC availability and network status",
      rpcAvailable && blockNumber !== null
        ? "pass"
        : probe.chainId !== null && probe.chainId !== network.chainId
          ? "fail"
          : "unknown",
      rpcAvailable && blockNumber !== null
        ? "The QIE RPC responded with the expected chain and a latest block."
        : "The QIE RPC did not return a usable network status.",
      rpcAvailable && blockNumber !== null
        ? `eth_chainId, eth_blockNumber, and eth_gasPrice completed against ${probe.endpoint ?? "the active RPC"}.`
        : probe.error ??
          "No public QIE RPC endpoint returned a block number for this scan.",
      [
        ...(probe.endpoint ? [{ label: "Active RPC", value: probe.endpoint }] : []),
        ...(blockNumber !== null
          ? [{ label: "Latest block", value: blockNumber.toLocaleString("en-US") }]
          : []),
        ...(gasPriceWei !== null
          ? [
              {
                label: "Gas price",
                value: `${(Number(BigInt(gasPriceWei)) / 1e9).toFixed(4)} gwei`,
              },
            ]
          : []),
        ...(probe.attempts.length > 0
          ? [
              {
                label: "Endpoints tried",
                value: `${probe.attempts.length} of ${network.rpcUrls.length}`,
              },
            ]
          : []),
      ],
      rpcAvailable && blockNumber !== null
        ? undefined
        : "Retry the scan or check /network for live QIE RPC health.",
    ),
  ];

  const summary = summarizeOnChainChecks(checks);
  const verdict = getOnChainVerdict(summary);
  const bytecodeImplementation = proxy.implementation;

  const contract: OnChainContractSummary = {
    name: contractName,
    isContract,
    isVerified: verificationState === "verified" || verificationState === "partial",
    verification: verificationState,
    compilerVersion: contractData?.compilerVersion ?? null,
    verifiedAt: contractData?.verifiedAt ?? null,
    sourceAvailable,
    abiAvailable,
    abiFunctionCount,
    bytecodeSize,
    bytecodeHash,
    bytecodeMatchesExplorer,
    proxyType: addressData?.proxyType ?? contractData?.proxyType ?? null,
    implementations: Array.from(
      new Set(
        [
          ...(addressData?.implementations ?? []).map((item) => item.address),
          ...(contractData?.implementations ?? []).map((item) => item.address),
          ...(bytecodeImplementation ? [bytecodeImplementation] : []),
        ].filter(Boolean),
      ),
    ),
    eip1967Implementation: proxy.implementation,
    eip1967Admin: proxy.admin,
    eip1967Beacon: proxy.beacon,
    ownerAddresses: privileged.owners,
    ownerSource: privileged.ownerSource,
    privilegedFunctions: privileged.privilegedFunctions,
    roleBasedAccessControl: privileged.roleBasedAccessControl,
    deploymentTransactionHash: deployment.txHash,
    deploymentBlockNumber: deployment.blockNumber,
    deploymentTimestamp: deployment.timestamp,
    creatorAddress: deployment.creator,
    erc20: erc20.metadata,
    officialTokenSymbol: official?.symbol ?? null,
  };

  return {
    schemaVersion: "1.0",
    kind: "onchain-readiness",
    generatedAt: (input.now ?? new Date()).toISOString(),
    network: network.id,
    networkName: network.name,
    chainId: network.chainId,
    address,
    checks,
    summary,
    verdict,
    contract,
    rpc: {
      endpoint: probe.endpoint,
      latencyMs: probe.latencyMs,
      blockNumber,
      gasPriceGwei:
        gasPriceWei !== null ? Number(BigInt(gasPriceWei)) / 1e9 : null,
      attemptedEndpoints: probe.attempts.map((attempt) => attempt.url),
    },
    explorer: {
      reachable: explorerReachable,
      url: network.explorerUrl,
      error: explorerError,
    },
    requestBudget: {
      used: context.budget.usedCount,
      limit: context.budget.limit,
    },
    limitations: [...ONCHAIN_LIMITATIONS],
    disclaimer: ONCHAIN_DISCLAIMER,
  };
}
