import hre from "hardhat";

async function main() {
  // Access ethers from hre
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");

  // Deploy contract
  const marketplace = await Marketplace.deploy();

  // Wait for deployment (ethers v6 style)
  await marketplace.waitForDeployment();

  console.log("Marketplace deployed to:", await marketplace.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
