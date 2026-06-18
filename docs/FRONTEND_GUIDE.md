# Frontend Guide

## Web3.js Integration

The frontend uses **Web3.js v4** to interact with the `VotingSystem` smart contract through MetaMask.

## Architecture

```
src/
├── services/web3Service.js   # Web3 init, contract instance, read/write calls
├── hooks/
│   ├── useWallet.js          # MetaMask connection, network detection
│   └── useElection.js        # Election data fetching + event subscriptions
├── contracts/VotingSystem.json  # ABI + deployed address (auto-generated)
└── utils/helpers.js          # Network config, error parsing, formatting
```

## Wallet Connection

`useWallet` hook manages the full MetaMask lifecycle:

1. **Connect** — requests accounts via `eth_requestAccounts`
2. **Auto-reconnect** — checks existing authorized accounts on load
3. **Network detection** — compares chain ID against `VITE_CHAIN_ID`
4. **Account changes** — listens to `accountsChanged` event
5. **Chain changes** — listens to `chainChanged` event and reloads
6. **Admin detection** — compares connected address with contract `admin()`

```javascript
const { account, isConnected, isAdmin, connectWallet } = useWallet();
```

## Contract Interaction

### Read Calls (no gas)
```javascript
import { fetchElection, fetchAllCandidates } from "../services/web3Service";

const election = await fetchElection(0);
const candidates = await fetchAllCandidates(0);
```

### Write Calls (requires MetaMask signature)
```javascript
import { castVote } from "../services/web3Service";

await castVote(electionId, candidateId, account);
```

## Event Tracking

The `useElection` hook subscribes to contract events for real-time updates:

```javascript
subscribeToEvents(contract, {
  onVoteCast: () => refresh(),
  onCandidateAdded: () => refresh(),
  onElectionStarted: () => refresh(),
  onElectionEnded: () => refresh(),
});
```

A 15-second polling interval serves as a fallback.

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_CONTRACT_ADDRESS` | Deployed contract address | `0x5FbDB...` |
| `VITE_CHAIN_ID` | Target network chain ID | `31337` (local) or `11155111` (Sepolia) |
| `VITE_RPC_URL` | RPC endpoint for read calls | `http://127.0.0.1:8545` |

## Pages

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Home | Landing page with election overview |
| `/connect` | ConnectWallet | MetaMask connection flow |
| `/dashboard` | VoterDashboard | Voter status and quick actions |
| `/admin` | AdminDashboard | Election management (admin only) |
| `/candidates` | CandidateList | View all candidates |
| `/vote` | VoteCasting | Select and cast vote |
| `/results` | Results | Live results table |

## Components

| Component | Purpose |
|-----------|---------|
| `Navbar` | Navigation with wallet button |
| `WalletConnectButton` | Connect/disconnect MetaMask |
| `CandidateCard` | Display candidate info |
| `VoteButton` | Vote submission with loading state |
| `ResultsTable` | Sortable results with percentages |
| `ElectionStatus` | Election metadata and stats |
| `AdminCandidateForm` | Add candidates (admin) |
| `VoterRegistrationForm` | Register voters (admin) |

## Transaction States

All write operations show:
- **Loading** — spinner with "Confirming Transaction..." text
- **Success** — green alert with confirmation message
- **Error** — red alert with parsed contract error message

Errors from the smart contract are parsed by `parseContractError()` to show user-friendly messages.

## Running the Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_CONTRACT_ADDRESS after deployment
npm install
npm run dev
```

Production build:
```bash
npm run build
npm run preview
```

## MetaMask Setup for Local Development

1. Add Hardhat network (Chain ID: 31337, RPC: http://127.0.0.1:8545)
2. Import a test account from Hardhat node output
3. The deployer account is automatically the contract admin

## Contract ABI Usage

The deployment script automatically writes `VotingSystem.json` containing:
- `contractAddress` — deployed address
- `abi` — full contract ABI array
- `chainId` — network chain ID
- `network` — network name

The frontend reads this file at build time. You can also override the address via `VITE_CONTRACT_ADDRESS` environment variable.
