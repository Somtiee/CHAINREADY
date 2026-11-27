import { ethers } from "hardhat";
async function main() {
  const factory = await ethers.getContractFactory("ChainReadyRegistry");
  const registry = await factory.deploy();
  await registry.waitForDeployment();
  console.log(`ChainReadyRegistry local address: ${await registry.getAddress()}`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });

