import { ethers } from "hardhat";

async function main() {
  console.log("Deploying TipPost contract...");

  const TipPost = await ethers.getContractFactory("TipPost");
  const tipPost = await TipPost.deploy();

  await tipPost.waitForDeployment();

  const address = await tipPost.getAddress();
  console.log(`TipPost deployed to: ${address}`);
  console.log("Copy this address to frontend/.env.local as VITE_CONTRACT_ADDRESS");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
