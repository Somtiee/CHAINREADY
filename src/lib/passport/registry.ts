import { encodeAbiParameters, getAddress, isAddress, keccak256, stringToHex, type Address, type Hex } from "viem";
import type { QieNetworkId } from "@/lib/qie";

export const CHAIN_READY_REGISTRY_ABI = [
  { type: "event", name: "ReleasePublished", inputs: [{ indexed: true, name: "key", type: "bytes32" }, { indexed: true, name: "publisher", type: "address" }, { indexed: true, name: "projectId", type: "bytes32" }, { indexed: false, name: "releaseId", type: "bytes32" }, { indexed: false, name: "reportHash", type: "bytes32" }, { indexed: false, name: "scannedChainId", type: "uint64" }, { indexed: false, name: "scanBlock", type: "uint64" }, { indexed: false, name: "schemaVersion", type: "bytes16" }, { indexed: false, name: "publishedAt", type: "uint64" }] },
  { type: "event", name: "ReleaseUpdated", inputs: [{ indexed: true, name: "commitmentKey", type: "bytes32" }, { indexed: true, name: "publisher", type: "address" }, { indexed: true, name: "previousReportHash", type: "bytes32" }, { indexed: false, name: "reportHash", type: "bytes32" }, { indexed: false, name: "scannedChainId", type: "uint64" }, { indexed: false, name: "scanBlock", type: "uint64" }, { indexed: false, name: "schemaVersion", type: "bytes16" }, { indexed: false, name: "publishedAt", type: "uint64" }] },
  { type: "event", name: "ReleaseRevoked", inputs: [{ indexed: true, name: "commitmentKey", type: "bytes32" }, { indexed: true, name: "publisher", type: "address" }, { indexed: true, name: "reportHash", type: "bytes32" }, { indexed: false, name: "revokedAt", type: "uint64" }] },
  { type: "function", name: "publishRelease", stateMutability: "nonpayable", inputs: [{ name: "projectId", type: "bytes32" }, { name: "releaseId", type: "bytes32" }, { name: "reportHash", type: "bytes32" }, { name: "scannedChainId", type: "uint64" }, { name: "scanBlock", type: "uint64" }, { name: "schemaVersion", type: "bytes16" }], outputs: [{ name: "key", type: "bytes32" }] },
  { type: "function", name: "publishUpdatedRelease", stateMutability: "nonpayable", inputs: [{ name: "projectId", type: "bytes32" }, { name: "releaseId", type: "bytes32" }, { name: "reportHash", type: "bytes32" }, { name: "scannedChainId", type: "uint64" }, { name: "scanBlock", type: "uint64" }, { name: "schemaVersion", type: "bytes16" }], outputs: [{ name: "key", type: "bytes32" }] },
  { type: "function", name: "revokeRelease", stateMutability: "nonpayable", inputs: [{ name: "projectId", type: "bytes32" }, { name: "releaseId", type: "bytes32" }], outputs: [] },
  { type: "function", name: "hasRelease", stateMutability: "view", inputs: [{ name: "publisher", type: "address" }, { name: "projectId", type: "bytes32" }, { name: "releaseId", type: "bytes32" }], outputs: [{ name: "exists", type: "bool" }] },
  { type: "function", name: "getRelease", stateMutability: "view", inputs: [{ name: "publisher", type: "address" }, { name: "projectId", type: "bytes32" }, { name: "releaseId", type: "bytes32" }], outputs: [{ name: "commitment", type: "tuple", components: [{ name: "publisher", type: "address" }, { name: "projectId", type: "bytes32" }, { name: "releaseId", type: "bytes32" }, { name: "reportHash", type: "bytes32" }, { name: "scannedChainId", type: "uint64" }, { name: "scanBlock", type: "uint64" }, { name: "schemaVersion", type: "bytes16" }, { name: "publishedAt", type: "uint64" }, { name: "revoked", type: "bool" }] }] },
] as const;

function configuredAddress(value: string | undefined): Address | null {
  const trimmed = value?.trim();
  return trimmed && isAddress(trimmed) ? trimmed : null;
}
export const REGISTRY_ADDRESSES: Record<QieNetworkId, Address | null> = {
  mainnet: configuredAddress(process.env.NEXT_PUBLIC_CHAINREADY_REGISTRY_MAINNET_ADDRESS),
  testnet: configuredAddress(process.env.NEXT_PUBLIC_CHAINREADY_REGISTRY_TESTNET_ADDRESS),
};
export function passportIdentifier(value: string): Hex { return keccak256(stringToHex(value.trim().toLowerCase())); }
export function schemaVersionBytes(value: string): Hex { return stringToHex(value, { size: 16 }); }
export function registryCommitmentKey(reference: Pick<PassportReference, "publisher" | "projectId" | "releaseId">): Hex { return keccak256(encodeAbiParameters([{ type: "address" }, { type: "bytes32" }, { type: "bytes32" }], [reference.publisher, reference.projectId, reference.releaseId])); }

export interface PassportReference {
  network: QieNetworkId;
  publisher: Address;
  projectId: Hex;
  releaseId: Hex;
}

const BYTES32 = /^0x[0-9a-fA-F]{64}$/;

export function formatPassportReference(reference: PassportReference) {
  return `crp1:${reference.network}:${getAddress(reference.publisher)}:${reference.projectId.toLowerCase()}:${reference.releaseId.toLowerCase()}`;
}

export function parsePassportReference(value: string): PassportReference | null {
  const [version, network, publisher, projectId, releaseId, extra] = value.trim().split(":");
  if (version !== "crp1" || (network !== "mainnet" && network !== "testnet") || extra) return null;
  if (!isAddress(publisher) || !BYTES32.test(projectId) || !BYTES32.test(releaseId)) return null;
  return { network, publisher: getAddress(publisher), projectId: projectId.toLowerCase() as Hex, releaseId: releaseId.toLowerCase() as Hex };
}

