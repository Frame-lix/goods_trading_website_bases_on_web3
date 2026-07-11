import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("MarketplaceEscrow", function () {
  async function deployFixture() {
    const [owner, buyer, seller, stranger] = await ethers.getSigners();
    const MarketplaceEscrow = await ethers.getContractFactory("MarketplaceEscrow");
    const escrow = await MarketplaceEscrow.deploy(owner.address);
    await escrow.waitForDeployment();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const token = await MockERC20.deploy();
    await token.waitForDeployment();

    return { owner, buyer, seller, stranger, escrow, token };
  }

  it("creates a native escrow and releases funds to the seller", async function () {
    const { buyer, seller, escrow } = await deployFixture();
    const amount = ethers.parseEther("1");

    await expect(escrow.connect(buyer).createNativeEscrow(seller.address, { value: amount }))
      .to.emit(escrow, "EscrowCreated")
      .withArgs(1, buyer.address, seller.address, ethers.ZeroAddress, amount);

    await expect(escrow.connect(buyer).release(1)).to.changeEtherBalances([escrow, seller], [-amount, amount]);

    const stored = await escrow.getEscrow(1);
    expect(stored.status).to.equal(2);
  });

  it("lets the seller refund funded native escrow to the buyer", async function () {
    const { buyer, seller, escrow } = await deployFixture();
    const amount = ethers.parseEther("0.4");

    await escrow.connect(buyer).createNativeEscrow(seller.address, { value: amount });

    await expect(escrow.connect(seller).refund(1)).to.changeEtherBalances([escrow, buyer], [-amount, amount]);

    const stored = await escrow.getEscrow(1);
    expect(stored.status).to.equal(3);
  });

  it("keeps owner limited to dispute resolution", async function () {
    const { owner, buyer, seller, stranger, escrow } = await deployFixture();
    const amount = ethers.parseEther("0.7");

    await escrow.connect(buyer).createNativeEscrow(seller.address, { value: amount });

    await expect(escrow.connect(owner).release(1)).to.be.revertedWith("MarketplaceEscrow: only buyer");
    await expect(escrow.connect(owner).refund(1)).to.be.revertedWith("MarketplaceEscrow: only seller");
    await expect(escrow.connect(owner).resolveDispute(1, true)).to.be.revertedWith("MarketplaceEscrow: not disputed");
    await expect(escrow.connect(stranger).openDispute(1)).to.be.revertedWith("MarketplaceEscrow: not participant");

    await escrow.connect(buyer).openDispute(1);
    await expect(escrow.connect(owner).resolveDispute(1, true)).to.changeEtherBalances([escrow, buyer], [-amount, amount]);

    const stored = await escrow.getEscrow(1);
    expect(stored.status).to.equal(3);
  });

  it("escrows ERC20 tokens with SafeERC20", async function () {
    const { buyer, seller, escrow, token } = await deployFixture();
    const amount = ethers.parseUnits("50", 18);

    await token.mint(buyer.address, amount);
    await token.connect(buyer).approve(await escrow.getAddress(), amount);
    await escrow.connect(buyer).createTokenEscrow(seller.address, await token.getAddress(), amount);

    expect(await token.balanceOf(await escrow.getAddress())).to.equal(amount);

    await escrow.connect(buyer).release(1);

    expect(await token.balanceOf(seller.address)).to.equal(amount);
    expect(await token.balanceOf(await escrow.getAddress())).to.equal(0);
  });
});
