import { expect } from "chai";
import { ethers } from "hardhat";
import { anyValue } from "@nomicfoundation/hardhat-chai-matchers/withArgs.js";

const PROJECT = ethers.id("chainready");
const RELEASE = ethers.id("v1.0.0");
const REPORT = `0x${"11".repeat(32)}`;
const UPDATED = `0x${"22".repeat(32)}`;
const SCHEMA = ethers.encodeBytes32String("1.0").slice(0, 34);

async function deploy() {
  const [publisher, other] = await ethers.getSigners();
  const factory = await ethers.getContractFactory("ChainReadyRegistry");
  const registry = await factory.deploy();
  await registry.waitForDeployment();
  return { registry, publisher, other };
}

describe("ChainReadyRegistry", function () {
  it("publishes and reads a release commitment", async function () {
    const { registry, publisher } = await deploy();
    const key = await registry.commitmentKey(publisher.address, PROJECT, RELEASE);
    await expect(registry.publishRelease(PROJECT, RELEASE, REPORT, 1983, 9_000_000, SCHEMA))
      .to.emit(registry, "ReleasePublished")
      .withArgs(key, publisher.address, PROJECT, RELEASE, REPORT, 1983, 9_000_000, SCHEMA, anyValue);
    const release = await registry.getRelease(publisher.address, PROJECT, RELEASE);
    expect(release.publisher).to.equal(publisher.address);
    expect(release.reportHash).to.equal(REPORT);
    expect(release.scannedChainId).to.equal(1983);
    expect(release.scanBlock).to.equal(9_000_000);
    expect(release.revoked).to.equal(false);
  });

  it("rejects a duplicate initial release", async function () {
    const { registry, publisher } = await deploy();
    await registry.publishRelease(PROJECT, RELEASE, REPORT, 1983, 1, SCHEMA);
    const key = await registry.commitmentKey(publisher.address, PROJECT, RELEASE);
    await expect(registry.publishRelease(PROJECT, RELEASE, UPDATED, 1983, 2, SCHEMA))
      .to.be.revertedWithCustomError(registry, "ReleaseAlreadyExists").withArgs(key);
  });

  it("publishes an updated release and retains the publisher scope", async function () {
    const { registry, publisher } = await deploy();
    await registry.publishRelease(PROJECT, RELEASE, REPORT, 1983, 1, SCHEMA);
    const key = await registry.commitmentKey(publisher.address, PROJECT, RELEASE);
    await expect(registry.publishUpdatedRelease(PROJECT, RELEASE, UPDATED, 1990, 2, SCHEMA))
      .to.emit(registry, "ReleaseUpdated").withArgs(key, publisher.address, REPORT, UPDATED, 1990, 2, SCHEMA, anyValue);
    expect((await registry.getRelease(publisher.address, PROJECT, RELEASE)).reportHash).to.equal(UPDATED);
  });

  it("rejects zero or identical report hashes", async function () {
    const { registry } = await deploy();
    await expect(registry.publishRelease(PROJECT, RELEASE, ethers.ZeroHash, 1983, 1, SCHEMA)).to.be.revertedWithCustomError(registry, "ZeroReportHash");
    await registry.publishRelease(PROJECT, RELEASE, REPORT, 1983, 1, SCHEMA);
    await expect(registry.publishUpdatedRelease(PROJECT, RELEASE, REPORT, 1983, 2, SCHEMA)).to.be.revertedWithCustomError(registry, "IdenticalReportHash");
  });

  it("lets only the scoped publisher update its release", async function () {
    const { registry, publisher, other } = await deploy();
    await registry.publishRelease(PROJECT, RELEASE, REPORT, 1983, 1, SCHEMA);
    const otherRegistry = registry.connect(other) as unknown as typeof registry;
    const otherKey = await registry.commitmentKey(other.address, PROJECT, RELEASE);
    await expect(otherRegistry.publishUpdatedRelease(PROJECT, RELEASE, UPDATED, 1983, 2, SCHEMA)).to.be.revertedWithCustomError(registry, "ReleaseNotFound").withArgs(otherKey);
    expect((await registry.getRelease(publisher.address, PROJECT, RELEASE)).reportHash).to.equal(REPORT);
  });

  it("revokes without deleting the commitment", async function () {
    const { registry, publisher } = await deploy();
    await registry.publishRelease(PROJECT, RELEASE, REPORT, 1983, 1, SCHEMA);
    const key = await registry.commitmentKey(publisher.address, PROJECT, RELEASE);
    await expect(registry.revokeRelease(PROJECT, RELEASE)).to.emit(registry, "ReleaseRevoked").withArgs(key, publisher.address, REPORT, anyValue);
    const release = await registry.getRelease(publisher.address, PROJECT, RELEASE);
    expect(release.revoked).to.equal(true);
    expect(release.reportHash).to.equal(REPORT);
  });

  it("prevents another publisher from revoking and rejects repeat revocation", async function () {
    const { registry, publisher, other } = await deploy();
    await registry.publishRelease(PROJECT, RELEASE, REPORT, 1983, 1, SCHEMA);
    const otherKey = await registry.commitmentKey(other.address, PROJECT, RELEASE);
    const otherRegistry = registry.connect(other) as unknown as typeof registry;
    await expect(otherRegistry.revokeRelease(PROJECT, RELEASE)).to.be.revertedWithCustomError(registry, "ReleaseNotFound").withArgs(otherKey);
    await registry.revokeRelease(PROJECT, RELEASE);
    const key = await registry.commitmentKey(publisher.address, PROJECT, RELEASE);
    await expect(registry.revokeRelease(PROJECT, RELEASE)).to.be.revertedWithCustomError(registry, "ReleaseAlreadyRevoked").withArgs(key);
  });
});

