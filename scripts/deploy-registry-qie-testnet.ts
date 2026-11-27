import { ethers, network } from "hardhat";
async function main() {
  if (network.name !== "qieTestnet") throw new Error("This script may run only with --network qieTestnet.");
  if (process.env.CONFIRM_QIE_TESTNET_DEPLOY !== "YES") throw new Error("Set CONFIRM_QIE_TESTNET_DEPLOY=YES to explicitly authorize the testnet broadcast.");
  if (!process.env.QIE_DEPLOYER_KEY?.trim()) throw new Error("QIE_DEPLOYER_KEY is required and must stay in an uncommitted environment file.");
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying ChainReadyRegistry to QIE Testnet from ${deployer.address}.`);
  const factory = await ethers.getContractFactory("ChainReadyRegistry");
  const registry = await factory.deploy();
  const deployment = registry.deploymentTransaction();
  console.log(`Submitted transaction: ${deployment?.hash ?? "unavailable"}`);
  await registry.waitForDeployment();
  const address = await registry.getAddress();
  console.log(`Confirmed registry address: ${address}`);
  console.log(`Explorer: https://testnet.qie.digital/address/${address}`);
  console.log(`Configure NEXT_PUBLIC_CHAINREADY_REGISTRY_TESTNET_ADDRESS=${address} only after checking and verifying the deployment.`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });

