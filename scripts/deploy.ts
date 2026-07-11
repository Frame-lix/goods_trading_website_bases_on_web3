import hre from "hardhat";

const { ethers } = hre;

async function main() {
  const [deployer] = await ethers.getSigners();
  const MarketplaceEscrow = await ethers.getContractFactory("MarketplaceEscrow");
  const escrow = await MarketplaceEscrow.deploy(deployer.address);

  await escrow.waitForDeployment();

  const address = await escrow.getAddress();
  const network = await ethers.provider.getNetwork();

  console.log("MarketplaceEscrow deployed");
  console.log("address:", address);
  console.log("owner:", deployer.address);
  console.log("chainId:", network.chainId.toString());
  console.log("Set NEXT_PUBLIC_MARKETPLACE_ESCROW_ADDRESS to this address for frontend reads.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
