import { artifacts, ethers, network } from "hardhat";

const QIE_MAINNET_CHAIN_ID = BigInt(1990);

async function main() {
  if (network.name !== "qieMainnet") {
    throw new Error("This read-only estimate must run with --network qieMainnet.");
  }

  const chain = await ethers.provider.getNetwork();
  if (chain.chainId !== QIE_MAINNET_CHAIN_ID) {
    throw new Error(`Refusing estimate: RPC returned chain ID ${chain.chainId}, expected 1990.`);
  }

  const artifact = await artifacts.readArtifact("ChainReadyRegistry");
  const gas = await ethers.provider.estimateGas({ data: artifact.bytecode });
  const bufferedGas = (gas * BigInt(120) + BigInt(99)) / BigInt(100);
  const feeData = await ethers.provider.getFeeData();
  const gasPrice = feeData.gasPrice ?? feeData.maxFeePerGas;

  console.log("QIE Mainnet ChainReadyRegistry deployment estimate (read-only)");
  console.log(`Chain ID: ${chain.chainId}`);
  console.log(`Estimated gas: ${gas}`);
  console.log(`20% buffered gas limit: ${bufferedGas}`);
  if (gasPrice === null) {
    console.log("RPC did not return a usable gas price; native-token cost is unavailable.");
    return;
  }

  console.log(`Observed gas price: ${ethers.formatUnits(gasPrice, "gwei")} gwei`);
  console.log(`Estimated cost: ${ethers.formatEther(gas * gasPrice)} QIE`);
  console.log(`20% buffered cost ceiling at observed price: ${ethers.formatEther(bufferedGas * gasPrice)} QIE`);
  console.log("This estimate is time-sensitive, excludes fiat conversion, and does not authorize a broadcast.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
