# CLAUDE.md — TipPost dApp Build Guide

## Project Overview

TipPost is a pay-to-like social dApp on Ethereum Sepolia testnet. Users post images with captions, and others tip creators with 0.0001 ETH per like. This is a full-stack Web3 project: Solidity smart contract + React/TypeScript frontend.

## Architecture

```
tippost/
├── contracts/                 # Hardhat project
│   ├── contracts/
│   │   └── TipPost.sol
│   ├── test/
│   │   └── TipPost.test.ts
│   ├── scripts/
│   │   └── deploy.ts
│   ├── hardhat.config.ts
│   ├── .env                   # NEVER commit — already in .gitignore
│   └── package.json
├── frontend/                  # React + Vite + TypeScript
│   ├── src/
│   │   ├── abi/
│   │   │   └── TipPost.json   # ABI copied from Hardhat artifacts
│   │   ├── components/
│   │   │   ├── ConnectWallet.tsx
│   │   │   ├── NetworkGuard.tsx
│   │   │   ├── CreatePost.tsx
│   │   │   ├── PostCard.tsx
│   │   │   ├── PostFeed.tsx
│   │   │   ├── EarningsDisplay.tsx
│   │   │   └── TransactionStatus.tsx
│   │   ├── hooks/
│   │   │   ├── useWallet.ts
│   │   │   ├── useContract.ts
│   │   │   ├── usePosts.ts
│   │   │   └── useTransactionStatus.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env                   # VITE_CONTRACT_ADDRESS, VITE_CHAIN_ID=11155111
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

## Part A: Smart Contract — TipPost.sol

### Solidity Requirements (Solidity ^0.8.20)

**Post struct:**
```
id (uint256), creator (address), imageUrl (string), caption (string),
likes (uint256), totalEarned (uint256), timestamp (uint256)
```

**State variables:**
- `postCount` (uint256, starts at 0)
- `LIKE_COST` = 0.0001 ether (constant)

**Mappings:**
- `posts`: uint256 → Post
- `hasLiked`: uint256 → address → bool (nested mapping, prevents double likes)
- `totalEarnedByUser`: address → uint256

**Functions:**
1. `createPost(string imageUrl, string caption)` — validate non-empty, increment postCount, store post, emit `PostCreated`
2. `likePost(uint256 postId)` payable — validate: post exists (id > 0 && id <= postCount), msg.value >= LIKE_COST, not already liked, not self-liking. Increment likes, update totalEarned on post + totalEarnedByUser, transfer ETH via `.call{value: msg.value}`, mark hasLiked, emit `PostLiked`
3. `getAllPosts()` view returns (Post[] memory) — loop from 1 to postCount, build array
4. `checkLiked(uint256 postId, address user)` view returns (bool)

**Events:**
- `PostCreated(uint256 indexed id, address indexed creator, string imageUrl, string caption, uint256 timestamp)`
- `PostLiked(uint256 indexed postId, address indexed liker, address indexed creator, uint256 totalLikes, uint256 totalEarned)`

### Hardhat Tests (minimum 4)

Write in `contracts/test/TipPost.test.ts` using chai + ethers:

1. **Post creation + event emission** — create post, verify struct fields, check PostCreated event args
2. **Successful like + ETH transfer** — like from different account, verify likes incremented, verify creator balance increased by 0.0001 ETH
3. **Rejected double like** — like once, try again, expect revert with appropriate error message
4. **Rejected self-like** — creator tries to like own post, expect revert

### Deployment

- Hardhat config: add Sepolia network using `SEPOLIA_RPC_URL` and `PRIVATE_KEY` from .env
- Deploy script: deploy contract, log address
- After deploy: copy ABI from `contracts/artifacts/contracts/TipPost.sol/TipPost.json` to `frontend/src/abi/TipPost.json`
- Bonus: verify on Etherscan with `npx hardhat verify --network sepolia CONTRACT_ADDRESS`

### Contract .env (contracts/.env)
```
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
PRIVATE_KEY=your_wallet_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## Part B: React Frontend

### Dependencies
```
react, react-dom, ethers@^6, @vitejs/plugin-react, typescript
```

### TypeScript Types (src/types/index.ts)
```typescript
interface Post {
  id: number;
  creator: string;
  imageUrl: string;
  caption: string;
  likes: number;
  totalEarned: string; // formatted ETH string
  timestamp: number;
}

interface TransactionState {
  status: 'idle' | 'pending' | 'success' | 'error';
  message: string;
  hash?: string;
}
```

### Hook Responsibilities

**useWallet.ts** — connect MetaMask, return `{ account, provider, signer, isConnected, connectWallet, chainId }`. Listen for `accountsChanged` and `chainChanged` events on `window.ethereum`.

**useContract.ts** — instantiate ethers.Contract with ABI + address from env vars. Return contract instance with read/write methods. Use `VITE_CONTRACT_ADDRESS` and `VITE_CHAIN_ID` from env.

**usePosts.ts** — fetch all posts via `getAllPosts()`, manage post state. Set up event listeners for `PostCreated` and `PostLiked` to refresh feed in real-time. Clean up listeners on unmount.

**useTransactionStatus.ts** — manage pending/success/error states for on-chain transactions. Show tx hash links to Sepolia Etherscan.

### Component Responsibilities

**ConnectWallet** — button to connect MetaMask, shows truncated address when connected (e.g., 0x1234...abcd)

**NetworkGuard** — checks `chainId === 11155111` (Sepolia). If wrong network, show overlay/modal prompting user to switch. Use `wallet_switchEthereumChain` RPC method.

**CreatePost** — form with image URL input + caption textarea. Calls `createPost()` on contract. Show preview of image before submitting. Handle broken image URLs with fallback.

**PostFeed** — maps over posts array, renders PostCard for each. Newest posts first.

**PostCard** — displays image, caption, creator address (truncated), like count, total ETH earned. Like button sends 0.0001 ETH. Show ❤️ filled when already liked (check via `checkLiked`). Disable like button for own posts. Handle broken images with placeholder.

**EarningsDisplay** — shows connected user's total ETH earned from `totalEarnedByUser`.

**TransactionStatus** — toast/notification showing tx state: spinner for pending, checkmark for success (with Etherscan link), error message for failures.

### Error Handling
- MetaMask not installed → show install prompt
- User rejects transaction → show "Transaction cancelled"
- Wrong network → NetworkGuard overlay
- Transaction reverts → parse revert reason, show user-friendly message
- Broken image URLs → onError fallback to placeholder

### Environment Variables (frontend/.env)
```
VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
VITE_CHAIN_ID=11155111
```

## Part C: UI Design Direction — "Neon Brutalism"

### Aesthetic Vision
A collision of raw brutalist structure with electric neon energy. Think concrete walls lit by glowing arcade signs. The UI should feel like a cyberpunk bulletin board — heavy, blocky frames containing vivid, pulsing content.

### Color Palette (CSS Variables)
```css
:root {
  --bg-primary: #0a0a0a;
  --bg-card: #111111;
  --bg-card-hover: #1a1a1a;
  --border-brutal: #2a2a2a;
  --border-accent: #00ff88;
  --text-primary: #e0e0e0;
  --text-secondary: #707070;
  --text-accent: #00ff88;
  --neon-green: #00ff88;
  --neon-pink: #ff0066;
  --neon-blue: #00ccff;
  --neon-yellow: #ffcc00;
  --danger: #ff3333;
  --success: #00ff88;
  --gradient-glow: linear-gradient(135deg, #00ff8822, #00ccff22);
}
```

### Typography
- **Display / headings:** `"Space Mono", monospace` — raw, technical, programmer aesthetic
- **Body text:** `"Outfit", sans-serif` — clean and modern contrast to monospace headings
- Import from Google Fonts in index.html

### Signature Animations

**1. Neon Pulse Border** — Cards have a subtle animated border glow that pulses between green and blue:
```css
@keyframes neonPulse {
  0%, 100% { box-shadow: 0 0 5px #00ff8833, inset 0 0 5px #00ff8811; border-color: #00ff8844; }
  50% { box-shadow: 0 0 20px #00ccff33, inset 0 0 10px #00ccff11; border-color: #00ccff44; }
}
```

**2. Glitch Text on Hover** — The app title "TIPPOST" does a brief glitch/chromatic aberration effect on hover using clip-path and offset text shadows in red/blue:
```css
@keyframes glitch {
  0% { text-shadow: 2px 0 #ff0066, -2px 0 #00ccff; }
  25% { text-shadow: -2px -1px #ff0066, 2px 1px #00ccff; }
  50% { text-shadow: 1px 2px #ff0066, -1px -2px #00ccff; }
  75% { text-shadow: -1px 1px #ff0066, 1px -1px #00ccff; }
  100% { text-shadow: 2px 0 #ff0066, -2px 0 #00ccff; }
}
```

**3. Staggered Feed Load** — Posts animate in with a staggered upward fade:
```css
@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
.post-card { animation: slideUp 0.5s ease-out forwards; }
.post-card:nth-child(1) { animation-delay: 0.05s; }
.post-card:nth-child(2) { animation-delay: 0.1s; }
/* ...etc, or use style={{ animationDelay: `${index * 0.05}s` }} in JSX */
```

**4. Like Explosion** — On like, the heart icon does a scale-up burst with particle dots radiating outward, then settles to filled state. Use CSS keyframes:
```css
@keyframes likeBurst {
  0% { transform: scale(1); }
  30% { transform: scale(1.6); }
  60% { transform: scale(0.9); }
  100% { transform: scale(1); }
}
```
Add 6-8 small dots (pseudo-elements or tiny spans) that fly outward with opacity fade.

**5. ETH Counter Roll** — When earnings update, the number does a slot-machine roll animation. Digits scroll upward to new value.

**6. Connect Wallet Scan Line** — The connect button has a horizontal scan line that sweeps across it continuously, like a retro CRT monitor effect:
```css
@keyframes scanline {
  0% { top: -100%; }
  100% { top: 200%; }
}
```

**7. Transaction Toast Slide** — Status toasts slide in from the right with a neon left-border accent matching state (green=success, yellow=pending, red=error).

### Layout Details
- **Header:** Fixed top bar, black with bottom neon-green 1px border. Title left, wallet + earnings right.
- **Create Post:** Collapsible panel below header. Thick 3px borders, sharp corners (no border-radius). Image preview with neon frame overlay.
- **Feed:** Single column, max-width 640px centered. Cards have 3px solid borders, sharp corners. 
- **Cards:** Image top (with broken-image fallback showing a static noise pattern), caption below in body font, footer row with creator address (monospace, green), like button, like count, ETH earned.
- **Like button:** Square, bordered, shows "♡ 0.0001 ETH" when unliked, "❤️ LIKED" with filled pink when liked. Disabled + dimmed for own posts.
- **Mobile responsive:** Stack naturally, maintain readability. Touch targets 44px minimum.

### Micro-details
- Cursor: `crosshair` globally for the brutalist feel
- Selection color: neon green text on dark bg
- Scrollbar: thin, neon green thumb on dark track (webkit)
- Image hover: slight brightness increase + neon border intensify
- Truncated addresses: monospace, `#00ff88` color, click to copy with tooltip
- Loading states: pulsing skeleton with neon shimmer gradient sweep
- Empty feed state: ASCII art or glitch-styled "NO POSTS YET" message

## Code Quality Checklist

- [ ] No `any` types — use proper interfaces for Post, TransactionState, etc.
- [ ] Contract address and chain ID from env vars only
- [ ] `.env` in `.gitignore` for both contracts/ and frontend/
- [ ] Clean separation: hooks/, components/, abi/, types/
- [ ] Event listener cleanup in useEffect return functions
- [ ] Error boundaries or try/catch around all contract calls
- [ ] Console.error for debugging, no console.log left in production

## README Template

The README.md should include:
1. Project title + one-line description
2. Live URL (Vercel/Netlify)
3. Sepolia contract address + Etherscan link
4. Screenshot or GIF of the app
5. Tech stack list
6. Local setup instructions (contracts + frontend)
7. How to get Sepolia ETH (link 3 faucets)
8. Environment variable descriptions
9. Testing instructions (`npx hardhat test`)

## Build Order

1. **Contracts first** — write TipPost.sol, write tests, get all 4+ tests passing
2. **Deploy to Sepolia** — configure hardhat, deploy, save contract address
3. **Copy ABI** — from artifacts to frontend/src/abi/
4. **Frontend scaffold** — Vite + React + TS, install ethers
5. **Hooks layer** — useWallet → useContract → usePosts → useTransactionStatus
6. **Components** — ConnectWallet → NetworkGuard → CreatePost → PostCard → PostFeed → EarningsDisplay → TransactionStatus
7. **Styling** — implement Neon Brutalism theme, animations, responsive design
8. **Integration test** — test full flow locally against Sepolia
9. **Deploy frontend** — push to GitHub, deploy on Vercel/Netlify with env vars
10. **Verify contract** — bonus Etherscan verification
11. **Write README** — fill in all deployed URLs and instructions

## Common Pitfalls

- **ethers v6 breaking changes:** Use `ethers.formatEther()` not `ethers.utils.formatEther()`. Use `ethers.parseEther()` not `ethers.utils.parseEther()`. Contract calls use `contract.functionName()` directly.
- **BigInt handling:** Solidity uint256 values come back as BigInt in ethers v6. Convert with `Number()` for display or use `ethers.formatEther()` for wei values.
- **Event listeners:** Must call `contract.removeAllListeners()` on cleanup or you'll get memory leaks and duplicate updates.
- **MetaMask chain switching:** `wallet_switchEthereumChain` requires chainId as hex string: `0xaa36a7` for Sepolia (11155111).
- **Image CORS:** Some image URLs won't load in browsers. Use direct image URLs (.jpg, .png), not page URLs. Suggest picsum.photos for testing.
- **Vite env vars:** Must prefix with `VITE_` to be exposed to client code. Access via `import.meta.env.VITE_CONTRACT_ADDRESS`.
