import { ethers } from "hardhat";

async function main() {
  const [developer, treasury] = await ethers.getSigners();
  const initialSupply = BigInt(1_000_000) * BigInt(10) ** BigInt(6);
  const factory = await ethers.getContractFactory("MockQUSDC");
  const token = await factory.deploy(initialSupply);
  await token.waitForDeployment();

  console.log("Local payment simulation only — these addresses have no production value.");
  console.log(`Developer: ${developer.address}`);
  console.log(`Local treasury: ${treasury.address}`);
  console.log(`Mock QUSDC: ${await token.getAddress()}`);
  console.log("Set NEXT_PUBLIC_CHAINREADY_PAYMENT_MODE=local and the two local address variables.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
