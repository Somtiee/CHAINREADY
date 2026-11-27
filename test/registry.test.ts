import { expect } from "chai";
import { ethers } from "hardhat";
import { anyValue } from "@nomicfoundation/hardhat-chai-matchers/withArgs.js";
import type { Contract, ContractTransactionResponse, Signer } from "ethers";

const REPORT_HASH = ethers.id("chainready-report-demo");
const SOURCE_HASH = ethers.id("chainready-source-demo");

interface RegistryMethods {
  attester(): Promise<string>;
  attest(
    reportHash: string,
    sourceHash: string,
    score: number,
  ): Promise<ContractTransactionResponse>;
  revoke(reportHash: string): Promise<ContractTransactionResponse>;
  getAttestation(reportHash: string): Promise<{
    sourceHash: string;
    attestedAt: bigint;
    score: bigint;
    revoked: boolean;
  }>;
  hasAttestation(reportHash: string): Promise<boolean>;
  connect(signer: Signer): RegistryContract;
  waitForDeployment(): Promise<RegistryContract>;
}

type RegistryContract = Contract & RegistryMethods;

async function deployRegistry() {
  const [attester, other] = await ethers.getSigners();
  const Registry = await ethers.getContractFactory("ReadinessRegistry");
  const registry = (await Registry.deploy(attester.address)) as unknown as RegistryContract;
  await registry.waitForDeployment();
  return { registry, attester, other };
}

function asSigner(registry: RegistryContract, signer: Signer) {
  return registry.connect(signer) as unknown as RegistryContract;
}

describe("ReadinessRegistry", function () {
  it("sets the deploy-time attester", async function () {
    const { registry, attester } = await deployRegistry();
    expect(await registry.attester()).to.equal(attester.address);
  });

  it("rejects a zero attester at deployment", async function () {
    const Registry = await ethers.getContractFactory("ReadinessRegistry");
    await expect(Registry.deploy(ethers.ZeroAddress)).to.be.revertedWithCustomError(
      Registry,
      "ZeroAttester",
    );
  });

  it("records a sealed report attestation", async function () {
    const { registry, attester } = await deployRegistry();

    await expect(registry.attest(REPORT_HASH, SOURCE_HASH, 87))
      .to.emit(registry, "ReportAttested")
      .withArgs(REPORT_HASH, SOURCE_HASH, attester.address, 87, anyValue);

    const record = await registry.getAttestation(REPORT_HASH);
    expect(record.sourceHash).to.equal(SOURCE_HASH);
    expect(record.score).to.equal(BigInt(87));
    expect(record.revoked).to.equal(false);
    expect(record.attestedAt).to.be.greaterThan(BigInt(0));
    expect(await registry.hasAttestation(REPORT_HASH)).to.equal(true);
  });

  it("rejects attestations from anyone but the attester", async function () {
    const { registry, other } = await deployRegistry();

    await expect(asSigner(registry, other).attest(REPORT_HASH, SOURCE_HASH, 87))
      .to.be.revertedWithCustomError(registry, "NotAttester")
      .withArgs(other.address);
  });

  it("rejects zero hashes", async function () {
    const { registry } = await deployRegistry();

    await expect(
      registry.attest(ethers.ZeroHash, SOURCE_HASH, 87),
    ).to.be.revertedWithCustomError(registry, "ZeroReportHash");

    await expect(
      registry.attest(REPORT_HASH, ethers.ZeroHash, 87),
    ).to.be.revertedWithCustomError(registry, "ZeroSourceHash");
  });

  it("rejects scores above 100", async function () {
    const { registry } = await deployRegistry();

    await expect(registry.attest(REPORT_HASH, SOURCE_HASH, 101))
      .to.be.revertedWithCustomError(registry, "ScoreOutOfRange")
      .withArgs(101);
  });

  it("rejects a duplicate report hash", async function () {
    const { registry } = await deployRegistry();
    await registry.attest(REPORT_HASH, SOURCE_HASH, 87);

    await expect(registry.attest(REPORT_HASH, SOURCE_HASH, 90))
      .to.be.revertedWithCustomError(registry, "AlreadyAttested")
      .withArgs(REPORT_HASH);
  });

  it("lets the attester revoke without deleting history", async function () {
    const { registry, attester } = await deployRegistry();
    await registry.attest(REPORT_HASH, SOURCE_HASH, 87);

    await expect(registry.revoke(REPORT_HASH))
      .to.emit(registry, "ReportRevoked")
      .withArgs(REPORT_HASH, attester.address);

    const record = await registry.getAttestation(REPORT_HASH);
    expect(record.revoked).to.equal(true);
    expect(record.score).to.equal(BigInt(87));
    expect(await registry.hasAttestation(REPORT_HASH)).to.equal(true);
  });

  it("rejects revocations from non-attesters and unknown reports", async function () {
    const { registry, other } = await deployRegistry();
    await registry.attest(REPORT_HASH, SOURCE_HASH, 87);

    await expect(asSigner(registry, other).revoke(REPORT_HASH))
      .to.be.revertedWithCustomError(registry, "NotAttester")
      .withArgs(other.address);

    await expect(registry.revoke(ethers.id("unknown-report")))
      .to.be.revertedWithCustomError(registry, "NotAttested");
  });

  it("rejects double revocation", async function () {
    const { registry } = await deployRegistry();
    await registry.attest(REPORT_HASH, SOURCE_HASH, 87);
    await registry.revoke(REPORT_HASH);

    await expect(registry.revoke(REPORT_HASH))
      .to.be.revertedWithCustomError(registry, "AlreadyRevoked")
      .withArgs(REPORT_HASH);
  });

  it("reverts when reading an unknown report", async function () {
    const { registry } = await deployRegistry();

    await expect(registry.getAttestation(REPORT_HASH))
      .to.be.revertedWithCustomError(registry, "NotAttested")
      .withArgs(REPORT_HASH);
    expect(await registry.hasAttestation(REPORT_HASH)).to.equal(false);
  });
});
