# Blockchain Voting System

A secure, transparent, blockchain-based voting platform built with Solidity smart contracts, Hardhat, Web3.js, and React. Voters cast votes through MetaMask while all vote counts are immutably recorded on the Ethereum blockchain.

## Features

- **Admin election management** — create elections, add candidates, register voters, start/end voting
- **Voter verification** — wallet-address-based registration with one vote per address
- **Secure vote casting** — smart contract enforces all voting rules on-chain
- **Real-time results** — live vote counts via contract events and polling
- **MetaMask integration** — wallet connection with network detection
- **Responsive React dashboard** — voter and admin interfaces

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contracts | Solidity 0.8.20, OpenZeppelin |
| Development | Hardhat |
| Frontend | React 18, Vite, Web3.js 4 |
| Wallet | MetaMask |
| Networks | Hardhat Local, Sepolia Testnet |

## Project Structure

```
blockchain_voting_system/
├── smart-contracts/
│   ├── contracts/VotingSystem.sol
│   ├── scripts/deploy.js
│   ├── test/VotingSystem.test.js
│   └── hardhat.config.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── services/
│       ├── contracts/
│       └── utils/
└── docs/
    ├── README.md
    ├── SMART_CONTRACT_DOCUMENTATION.md
    ├── FRONTEND_GUIDE.md
    ├── SYSTEM_DESIGN.md
    └── SECURITY_NOTES.md
```

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MetaMask](https://metamask.io/) browser extension
- Git

### 1. Install Dependencies

```bash
# Smart contracts
cd smart-contracts
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Compile & Test Contracts

```bash
cd smart-contracts
npm run compile
npm test
```

### 3. Deploy Locally

Terminal 1 — start local Hardhat node:
```bash
cd smart-contracts
npm run node
```

Terminal 2 — deploy contract:
```bash
cd smart-contracts
npm run deploy:local
```

This writes the contract ABI and address to `frontend/src/contracts/VotingSystem.json`.

### 4. Configure Frontend

```bash
cd frontend
cp .env.example .env
```

Update `.env` with the deployed contract address:
```
VITE_CONTRACT_ADDRESS=0xYourDeployedAddress
VITE_CHAIN_ID=31337
VITE_RPC_URL=http://127.0.0.1:8545
```

### 5. Run Frontend

```bash
cd frontend
npm run dev
```

Open http://localhost:3000 in your browser.

### 6. Connect MetaMask to Local Network

1. Open MetaMask → Add Network
2. Network Name: `Hardhat Local`
3. RPC URL: `http://127.0.0.1:8545`
4. Chain ID: `31337`
5. Import a test account from the Hardhat node output (private keys are printed on startup)

## Sepolia Deployment

```bash
cd smart-contracts
cp .env.example .env
# Fill in SEPOLIA_RPC_URL, PRIVATE_KEY, ETHERSCAN_API_KEY
npm run deploy:sepolia
```

Update frontend `.env`:
```
VITE_CONTRACT_ADDRESS=<deployed_address>
VITE_CHAIN_ID=11155111
VITE_RPC_URL=<your_sepolia_rpc_url>
```

## Usage Flow

1. **Admin** connects wallet (deployer account is admin)
2. **Admin** creates an election with start/end times
3. **Admin** adds candidates and registers voter wallet addresses
4. **Admin** starts the election when ready
5. **Voters** connect MetaMask, select a candidate, and cast vote
6. **Anyone** can view real-time results on the Results page
7. **Admin** ends the election when voting period is over

## Documentation

- [Smart Contract Documentation](SMART_CONTRACT_DOCUMENTATION.md)
- [Frontend Guide](FRONTEND_GUIDE.md)
- [System Design](SYSTEM_DESIGN.md)
- [Security Notes](SECURITY_NOTES.md)

## License

MIT
