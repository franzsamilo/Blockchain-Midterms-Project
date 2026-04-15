# TipPost

A pay-to-like social dApp on Ethereum Sepolia testnet. Users post images with captions, and others tip creators with 0.0001 ETH per like.

## Live Demo

- **Frontend:** [TODO: add Vercel/Netlify URL after deployment]
- **Contract:** [0xDEcA3d51aA271e68345Ae63FB058e2092ec2e40e](https://sepolia.etherscan.io/address/0xDEcA3d51aA271e68345Ae63FB058e2092ec2e40e)

## Tech Stack

- **Smart Contract:** Solidity ^0.8.20, Hardhat
- **Frontend:** React + Vite + TypeScript
- **Blockchain:** Ethers.js v6, MetaMask
- **Network:** Ethereum Sepolia Testnet

## Project Structure

```
tippost/
├── contracts/          # Hardhat project (Solidity + tests)
│   ├── contracts/      # TipPost.sol
│   ├── test/           # 10 Hardhat tests
│   └── scripts/        # Deploy script
├── frontend/           # React + Vite + TypeScript
│   └── src/
│       ├── abi/        # Contract ABI
│       ├── components/ # React components
│       ├── hooks/      # Custom hooks (useWallet, useContract, usePosts, etc.)
│       └── types/      # TypeScript interfaces
└── README.md
```

## Local Setup

### Prerequisites

- Node.js v18+
- MetaMask browser extension
- Sepolia ETH for testing

### Smart Contract

```bash
cd contracts
npm install
cp .env.example .env
# Fill in SEPOLIA_RPC_URL, PRIVATE_KEY, and ETHERSCAN_API_KEY

# Compile
npx hardhat compile

# Run tests
npx hardhat test

# Deploy to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# Verify on Etherscan (optional)
npx hardhat verify --network sepolia CONTRACT_ADDRESS
```

### Frontend

```bash
cd frontend
npm install
# Create .env.local with VITE_CONTRACT_ADDRESS=0xYourDeployedAddress

# Development
npm run dev

# Production build
npm run build
```

## Getting Sepolia ETH

You need Sepolia testnet ETH to interact with TipPost:

- [Google Cloud Sepolia Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

## Environment Variables

### contracts/.env

| Variable | Description |
|---|---|
| `SEPOLIA_RPC_URL` | Sepolia RPC endpoint (Infura/Alchemy) |
| `PRIVATE_KEY` | Deployer wallet private key |
| `ETHERSCAN_API_KEY` | For contract verification |

### frontend/.env.local

| Variable | Description |
|---|---|
| `VITE_CONTRACT_ADDRESS` | Deployed TipPost contract address |
| `VITE_CHAIN_ID` | Chain ID (11155111 for Sepolia) |

## Testing

```bash
cd contracts
npx hardhat test
```

Runs 10 tests covering:
- Post creation + event emission
- Validation (empty URL, empty caption)
- Like + ETH transfer to creator
- Double-like rejection
- Self-like rejection
- Insufficient ETH rejection
- Non-existent post rejection
- getAllPosts view function
- checkLiked view function

## How It Works

1. Connect your MetaMask wallet (Sepolia network)
2. Create a post with an image URL and caption
3. Other users can like your post by paying 0.0001 ETH
4. ETH tips are transferred directly to the post creator
5. Track your total earnings in the header
