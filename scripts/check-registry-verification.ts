import { ethers, network } from "hardhat";

interface ExplorerContract {
  is_verified?: boolean;
  is_fully_verified?: boolean;
  is_partially_verified?: boolean;
  name?: string | null;
  compiler_version?: string | null;
}

async function main() {
  if (network.name !== "qieMainnet") throw new Error("Run this script with --network qieMainnet.");
  const address = process.env.CHAINREADY_REGISTRY_ADDRESS?.trim();
  if (!address || !ethers.isAddress(address)) throw new Error("Set CHAINREADY_REGISTRY_ADDRESS to the confirmed registry address.");
  const chain = await ethers.provider.getNetwork();
  if (chain.chainId !== BigInt(1990)) throw new Error(`RPC returned chain ID ${chain.chainId}, expected 1990.`);

  const normalized = ethers.getAddress(address);
  const response = await fetch(`https://mainnet.qie.digital/api/v2/smart-contracts/${normalized}`, {
    headers: { accept: "application/json", "user-agent": "ChainReady/0.9 verification-status-check" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`QIE explorer verification lookup returned HTTP ${response.status}.`);
  const data = (await response.json()) as ExplorerContract;
  const verified = data.is_fully_verified === true || (data.is_verified === true && data.is_partially_verified !== true);
  console.log(`Address: ${normalized}`);
  console.log(`Explorer contract name: ${data.name ?? "unavailable"}`);
  console.log(`Compiler: ${data.compiler_version ?? "unavailable"}`);
  console.log(`Verification status: ${verified ? "FULLY_VERIFIED" : data.is_partially_verified ? "PARTIALLY_VERIFIED" : "NOT_VERIFIED"}`);
  if (!verified) process.exitCode = 2;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
