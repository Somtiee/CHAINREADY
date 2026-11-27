import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { artifacts, ethers, network } from "hardhat";

async function main() {
  if (network.name !== "qieMainnet") throw new Error("Run this script with --network qieMainnet.");
  const address = process.env.CHAINREADY_REGISTRY_ADDRESS?.trim();
  if (!address || !ethers.isAddress(address)) throw new Error("Set CHAINREADY_REGISTRY_ADDRESS to the confirmed registry address.");

  const chain = await ethers.provider.getNetwork();
  if (chain.chainId !== BigInt(1990)) throw new Error(`RPC returned chain ID ${chain.chainId}, expected 1990.`);
  const artifact = await artifacts.readArtifact("ChainReadyRegistry");
  const deployedCode = await ethers.provider.getCode(address);
  if (deployedCode === "0x") throw new Error("The supplied address has no deployed bytecode.");
  if (deployedCode.toLowerCase() !== artifact.deployedBytecode.toLowerCase()) {
    throw new Error("Mainnet bytecode does not exactly match the current compiled artifact. Do not verify or configure it.");
  }

  const buildInfo = await artifacts.getBuildInfo("contracts/ChainReadyRegistry.sol:ChainReadyRegistry");
  if (!buildInfo) throw new Error("Hardhat build info is unavailable. Run contracts:compile first.");

  const directory = join(process.cwd(), "deployment-records");
  await mkdir(directory, { recursive: true });
  const outputPath = join(directory, "ChainReadyRegistry.standard-input.json");
  await writeFile(outputPath, `${JSON.stringify(buildInfo.input, null, 2)}\n`, "utf8");

  console.log(`Bytecode match confirmed for ${ethers.getAddress(address)} on chain 1990.`);
  console.log(`Standard JSON input written to ${outputPath}`);
  console.log(`Compiler: ${buildInfo.solcLongVersion}`);
  console.log("Contract name: contracts/ChainReadyRegistry.sol:ChainReadyRegistry");
  console.log("Upload the standard JSON input through the official QIE explorer verification form; do not claim verification until the status check passes.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
