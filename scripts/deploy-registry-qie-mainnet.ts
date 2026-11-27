import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ethers, network } from "hardhat";

const QIE_MAINNET_CHAIN_ID = BigInt(1990);
const CONFIRMATION_PHRASE = "DEPLOY_CHAINREADY_REGISTRY_TO_QIE_MAINNET";

async function main() {
  if (network.name !== "qieMainnet") {
    throw new Error("This script may run only with --network qieMainnet.");
  }
  if (process.env.CHAINREADY_MAINNET_OPERATOR_APPROVED !== "YES") {
    throw new Error("Set CHAINREADY_MAINNET_OPERATOR_APPROVED=YES only after the documented operator review.");
  }
  if (process.env.CONFIRM_QIE_MAINNET_DEPLOY !== CONFIRMATION_PHRASE) {
    throw new Error(`Set CONFIRM_QIE_MAINNET_DEPLOY=${CONFIRMATION_PHRASE} only after explicit cost approval.`);
  }
  if (!process.env.QIE_MAINNET_DEPLOYER_KEY?.trim()) {
    throw new Error("QIE_MAINNET_DEPLOYER_KEY is required and must stay in an uncommitted operator environment.");
  }

  const chain = await ethers.provider.getNetwork();
  if (chain.chainId !== QIE_MAINNET_CHAIN_ID) {
    throw new Error(`Refusing broadcast: RPC returned chain ID ${chain.chainId}, expected 1990.`);
  }

  const [deployer] = await ethers.getSigners();
  const factory = await ethers.getContractFactory("ChainReadyRegistry");
  const deploymentRequest = await factory.getDeployTransaction();
  const gas = await ethers.provider.estimateGas({ ...deploymentRequest, from: deployer.address });
  const feeData = await ethers.provider.getFeeData();
  const gasPrice = feeData.gasPrice ?? feeData.maxFeePerGas;
  const balance = await ethers.provider.getBalance(deployer.address);
  const estimatedCost = gasPrice === null ? null : gas * gasPrice;

  console.log(`Authorized deployer: ${deployer.address}`);
  console.log(`Estimated gas: ${gas}`);
  console.log(`Deployer balance: ${ethers.formatEther(balance)} QIE`);
  if (estimatedCost !== null) {
    console.log(`Estimated deployment cost at observed price: ${ethers.formatEther(estimatedCost)} QIE`);
    if (balance < estimatedCost) throw new Error("Deployer balance is below the current deployment estimate.");
  }

  const registry = await factory.deploy();
  const transaction = registry.deploymentTransaction();
  if (!transaction) throw new Error("The deployment transaction was unavailable.");
  console.log(`Submitted transaction: ${transaction.hash}`);

  const receipt = await transaction.wait(2);
  if (!receipt || receipt.status !== 1) throw new Error("The Mainnet deployment did not confirm successfully.");
  const address = await registry.getAddress();
  const code = await ethers.provider.getCode(address);
  if (code === "0x") throw new Error("The confirmed address has no deployed bytecode.");

  const record = {
    schemaVersion: 1,
    contract: "ChainReadyRegistry",
    chainId: Number(chain.chainId),
    address,
    transactionHash: transaction.hash,
    deployer: deployer.address,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString(),
    recordedAt: new Date().toISOString(),
    explorer: `https://mainnet.qie.digital/address/${address}`,
  };
  const directory = join(process.cwd(), "deployment-records");
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "qie-mainnet-registry.json"), `${JSON.stringify(record, null, 2)}\n`, "utf8");

  console.log(`Confirmed registry address: ${address}`);
  console.log(`Explorer: ${record.explorer}`);
  console.log("A local deployment record was written. Independently verify the source before configuring the frontend.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
