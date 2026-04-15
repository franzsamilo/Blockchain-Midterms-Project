# TipPost

A pay-to-like social dApp on Ethereum Sepolia testnet. Users post images with captions, and others tip creators with 0.0001 ETH per like.

## Live Demo

- **Frontend:** [https://blockchain-midterms-project.vercel.app/](https://blockchain-midterms-project.vercel.app/)
- **Contract:** [0xDEcA3d51aA271e68345Ae63FB058e2092ec2e40e](https://sepolia.etherscan.io/address/0xDEcA3d51aA271e68345Ae63FB058e2092ec2e40e)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Solidity ^0.8.20 |
| Dev Framework | Hardhat + TypeScript |
| Frontend | React + Vite + TypeScript |
| Blockchain Interaction | Ethers.js v6 |
| Wallet | MetaMask |
| Network | Ethereum Sepolia Testnet |
| Hosting | Vercel |

## Features

- **Connect Wallet** — MetaMask integration with truncated address display
- **Network Guard** — auto-prompts to switch to Sepolia if on wrong network
- **Create Posts** — image URL + caption, stored on-chain with image preview
- **Like / Tip** — send 0.0001 ETH directly to post creator per like
- **Double-Like Prevention** — smart contract rejects duplicate likes
- **Self-Like Prevention** — cannot tip your own posts
- **Real-Time Updates** — event listeners refresh feed on PostCreated and PostLiked
- **Earnings Tracker** — displays total ETH earned from tips with rolling counter animation
- **Transaction Status** — toast notifications for pending, success, and error states with Etherscan links

## Project Structure

```
tippost/
├── contracts/              # Hardhat project
│   ├── contracts/
│   │   └── TipPost.sol     # Smart contract
│   ├── test/
│   │   └── TipPost.test.ts # 10 test cases
│   ├── scripts/
│   │   └── deploy.ts       # Deployment script
│   ├── hardhat.config.ts
│   └── .env.example
├── frontend/               # React + Vite + TypeScript
│   └── src/
│       ├── abi/            # Contract ABI (TipPost.json)
│       ├── components/     # ConnectWallet, NetworkGuard, CreatePost,
│       │                   # PostCard, PostFeed, EarningsDisplay,
│       │                   # TransactionStatus
│       ├── hooks/          # useWallet, useContract, usePosts,
│       │                   # useTransactionStatus
│       └── types/          # TypeScript interfaces
├── .gitignore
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
```

```bash
# Compile
npx hardhat compile

# Run tests (10 tests)
npx hardhat test

# Deploy to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# Verify on Etherscan (bonus)
npx hardhat verify --network sepolia CONTRACT_ADDRESS
```

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```
VITE_CONTRACT_ADDRESS=0xDEcA3d51aA271e68345Ae63FB058e2092ec2e40e
VITE_CHAIN_ID=11155111
```

```bash
# Development
npm run dev

# Production build
npm run build
```

## Getting Sepolia ETH

You need free Sepolia testnet ETH to interact with TipPost. Each like costs only 0.0001 ETH (~$0.03). Get test ETH from any of these faucets:

- [Google Cloud Sepolia Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

## Environment Variables

### contracts/.env

| Variable | Description |
|----------|-------------|
| `SEPOLIA_RPC_URL` | Sepolia RPC endpoint (Infura or Alchemy) |
| `PRIVATE_KEY` | Deployer wallet private key (never commit this) |
| `ETHERSCAN_API_KEY` | For contract verification on Etherscan |

### frontend/.env.local

| Variable | Description |
|----------|-------------|
| `VITE_CONTRACT_ADDRESS` | Deployed TipPost contract address |
| `VITE_CHAIN_ID` | `11155111` (Sepolia) |

## Testing

```bash
cd contracts
npx hardhat test
```

10 tests covering:

- Post creation + PostCreated event emission
- Empty image URL rejection
- Empty caption rejection
- Successful like + ETH transfer to creator
- Double-like rejection
- Self-like rejection
- Insufficient ETH rejection
- Non-existent post rejection
- getAllPosts returns correct data
- checkLiked reports liked status correctly

## How It Works

1. Connect your MetaMask wallet on Sepolia network
2. Create a post with an image URL and caption (stored on-chain)
3. Other users can like your post by paying 0.0001 ETH
4. ETH tips transfer directly to the post creator via `address.call{value}`
5. Track your total earnings in the header bar
6. Feed updates in real-time via PostCreated and PostLiked event listeners

## Security

- Private keys are stored in `.env` files, never committed to git
- `.env` and `.env.local` are in `.gitignore`
- Uses a separate development wallet (never use main wallet with real funds)
- ETH transfers use `.call{value}` (recommended over `.transfer()`)
