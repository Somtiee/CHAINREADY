import "server-only";
import { createPublicClient, decodeEventLog, defineChain, http, type Address, type Hex } from "viem";
import { CHAIN_READY_REGISTRY_ABI, REGISTRY_ADDRESSES, registryCommitmentKey, type PassportReference } from "./registry";
import { getQieNetwork } from "@/lib/qie";

function clientFor(networkId: PassportReference["network"]) {
  const network = getQieNetwork(networkId);
  return createPublicClient({ chain: defineChain({ id: network.chainId, name: network.name, nativeCurrency: network.nativeCurrency, rpcUrls: { default: { http: [network.rpcUrl] } }, blockExplorers: { default: { name: "QIE Explorer", url: network.explorerUrl } } }), transport: http(network.rpcUrl, { timeout: 12_000, retryCount: 1 }) });
}

export async function readPassportCommitment(reference: PassportReference) {
  const address = REGISTRY_ADDRESSES[reference.network];
  if (!address) throw new Error("REGISTRY_UNAVAILABLE");
  return clientFor(reference.network).readContract({ address, abi: CHAIN_READY_REGISTRY_ABI, functionName: "getRelease", args: [reference.publisher, reference.projectId, reference.releaseId] });
}

export async function validatePublicationTransaction(reference: PassportReference, transactionHash: Hex, expectedHash: Hex) {
  const address = REGISTRY_ADDRESSES[reference.network];
  if (!address) throw new Error("REGISTRY_UNAVAILABLE");
  const client = clientFor(reference.network);
  const receipt = await client.getTransactionReceipt({ hash: transactionHash });
  if (receipt.status !== "success" || receipt.to?.toLowerCase() !== address.toLowerCase()) throw new Error("INVALID_PUBLICATION_TRANSACTION");
  const matchingEvent = receipt.logs.some((log) => {
    try {
      const decoded = decodeEventLog({ abi: CHAIN_READY_REGISTRY_ABI, data: log.data, topics: log.topics });
      if (decoded.eventName !== "ReleasePublished" && decoded.eventName !== "ReleaseUpdated") return false;
      const args = decoded.args as { commitmentKey?: Hex; key?: Hex; publisher: Address; projectId?: Hex; releaseId?: Hex; reportHash: Hex };
      const publisherMatches = args.publisher.toLowerCase() === reference.publisher.toLowerCase();
      const hashMatches = args.reportHash.toLowerCase() === expectedHash.toLowerCase();
      if (decoded.eventName === "ReleasePublished") return publisherMatches && args.projectId?.toLowerCase() === reference.projectId.toLowerCase() && args.releaseId?.toLowerCase() === reference.releaseId.toLowerCase() && hashMatches;
      return publisherMatches && args.commitmentKey?.toLowerCase() === registryCommitmentKey(reference).toLowerCase() && hashMatches;
    } catch { return false; }
  });
  if (!matchingEvent) throw new Error("PUBLICATION_EVENT_MISSING");
  const commitment = await readPassportCommitment(reference);
  if (commitment.reportHash.toLowerCase() !== expectedHash.toLowerCase()) throw new Error("COMMITMENT_CHANGED");
  return commitment;
}
