import { expect } from "chai";
import { ethers } from "hardhat";

const INITIAL_SUPPLY = BigInt(1_000_000) * BigInt(10) ** BigInt(6);
const SUPPORT_AMOUNT = BigInt(5) * BigInt(10) ** BigInt(6);

async function deployMock() {
  const [sender, treasury, other] = await ethers.getSigners();
  const factory = await ethers.getContractFactory("MockQUSDC");
  const token = await factory.deploy(INITIAL_SUPPLY);
  await token.waitForDeployment();
  return { token, sender, treasury, other };
}

describe("MockQUSDC local payment simulation", function () {
  it("transfers mock tokens to the local treasury and emits exact evidence", async function () {
    const { token, sender, treasury } = await deployMock();
    await expect(token.transfer(treasury.address, SUPPORT_AMOUNT))
      .to.emit(token, "Transfer")
      .withArgs(sender.address, treasury.address, SUPPORT_AMOUNT);
    expect(await token.balanceOf(treasury.address)).to.equal(SUPPORT_AMOUNT);
  });

  it("keeps different recipients and amounts distinguishable in receipt evidence", async function () {
    const { token, other } = await deployMock();
    await expect(token.transfer(other.address, BigInt(1)))
      .to.emit(token, "Transfer")
      .withArgs((await ethers.getSigners())[0].address, other.address, BigInt(1));
  });

  it("reverts a failed transfer without emitting payment evidence", async function () {
    const { token, other } = await deployMock();
    const connected = token.connect(other) as unknown as typeof token;
    await expect(connected.transfer(other.address, SUPPORT_AMOUNT))
      .to.be.revertedWithCustomError(token, "InsufficientBalance")
      .withArgs(0, SUPPORT_AMOUNT);
  });

  it("rejects the zero recipient", async function () {
    const { token } = await deployMock();
    await expect(token.transfer(ethers.ZeroAddress, SUPPORT_AMOUNT)).to.be.revertedWithCustomError(
      token,
      "ZeroRecipient",
    );
  });
});
