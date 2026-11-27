import { connection } from "next/server";
import { getExplorerStatus } from "@/lib/qie/explorer";
import { checkRpcHealth } from "@/lib/qie/rpc";
import { QIE_NETWORKS, isQieNetworkId, type QieNetwork } from "@/lib/qie";
import type { NetworkStatus, NetworkStatusResponse } from "@/lib/network";

export const maxDuration = 20;

async function checkNetwork(network: QieNetwork): Promise<NetworkStatus> {
  const started = Date.now();
  const [health, explorer] = await Promise.all([
    checkRpcHealth(network, { deadline: started + 12_000 }),
    getExplorerStatus(network, { deadline: started + 12_000 }),
  ]);

  const status: NetworkStatus["status"] =
    health.chainIdMatches && health.blockNumber !== null
      ? "operational"
      : health.observedChainId !== null
        ? "degraded"
        : "unreachable";

  return {
    id: network.id,
    name: network.name,
    expectedChainId: network.chainId,
    observedChainId: health.observedChainId,
    chainIdMatches: health.chainIdMatches,
    blockNumber: health.blockNumber,
    gasPriceGwei:
      health.gasPriceWei !== null ? Number(BigInt(health.gasPriceWei)) / 1e9 : null,
    latencyMs: health.latencyMs,
    status,
    rpcUrl: network.rpcUrl,
    activeRpcUrl: health.endpoint,
    attemptedRpcs: health.attempts,
    explorer: {
      reachable: explorer.ok,
      url: network.explorerUrl,
      latencyMs: explorer.latencyMs,
      totalBlocks: explorer.ok ? explorer.data.totalBlocks : null,
      totalTransactions: explorer.ok ? explorer.data.totalTransactions : null,
      ...(explorer.ok ? {} : { error: explorer.error }),
    },
    explorerUrl: network.explorerUrl,
    faucetUrl: network.faucetUrl,
    error: health.error,
  };
}

export async function GET(request: Request) {
  await connection();

  const url = new URL(request.url);
  const requested = url.searchParams.get("network");

  if (requested !== null && !isQieNetworkId(requested)) {
    return Response.json(
      { error: "Unknown network. Use mainnet or testnet." },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }

  const ids = requested ? [requested] : (["mainnet", "testnet"] as const);
  const networks = await Promise.all(ids.map((id) => checkNetwork(QIE_NETWORKS[id])));

  const body: NetworkStatusResponse = {
    checkedAt: new Date().toISOString(),
    networks,
  };

  return Response.json(body, {
    headers: { "cache-control": "no-store" },
  });
}
