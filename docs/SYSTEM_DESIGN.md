# System Design

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────────┐  │
│  │  Pages   │  │Components│  │  Hooks & Services     │  │
│  └────┬─────┘  └────┬─────┘  └───────────┬───────────┘  │
│       └──────────────┴────────────────────┘              │
│                      │ Web3.js                           │
└──────────────────────┼───────────────────────────────────┘
                       │
              ┌────────┴────────┐
              │    MetaMask     │
              │  (Wallet/Signer)│
              └────────┬────────┘
                       │ JSON-RPC
              ┌────────┴────────┐
              │ Ethereum Network│
              │  (Local/Sepolia)│
              └────────┬────────┘
                       │
              ┌────────┴────────┐
              │ VotingSystem.sol│
              │ Smart Contract  │
              └─────────────────┘
```

## Data Flow

### Vote Casting Flow

```
Voter → MetaMask Sign → Web3.js → castVote() → Smart Contract
                                                      │
                                              Validate: registered?
                                              Validate: active?
                                              Validate: not voted?
                                              Validate: valid candidate?
                                                      │
                                              Update vote count
                                              Mark hasVoted = true
                                              Emit VoteCast event
                                                      │
Frontend ← Event Subscription ←───────────────────────┘
```

### Admin Election Setup Flow

```
Admin → Create Election → Add Candidates → Register Voters → Start Election
                                                                    │
                                                          Voters can now cast votes
```

## Smart Contract Design

### Single Contract, Multiple Elections

The contract uses an `electionId` index to support multiple elections over the contract's lifetime. Each election maintains independent:
- Candidate list
- Voter registry
- Vote tallies
- Time windows
- Active/ended state

### Identity Model

- **No PII on-chain** — only Ethereum wallet addresses are stored
- **Voter verification** — admin pre-registers wallet addresses
- **One vote per address** — enforced by `hasVoted` mapping
- **Admin separation** — admin must also be registered to vote

### State Machine

```
                    createElection()
                         │
                         ▼
                    ┌──────────┐
                    │ Scheduled │
                    └────┬─────┘
                         │ startElection()
                         ▼
                    ┌──────────┐
              ┌────│  Active   │────┐
              │    └──────────┘    │
    castVote()│                    │ endElection()
              │                    │ or time expires
              ▼                    ▼
         (vote recorded)     ┌──────────┐
                             │  Ended    │
                             └──────────┘
```

## Frontend Architecture

### Layer Separation

| Layer | Responsibility |
|-------|---------------|
| **Pages** | Route-level components, layout, user flows |
| **Components** | Reusable UI elements |
| **Hooks** | State management, side effects |
| **Services** | Web3/contract interaction logic |
| **Utils** | Pure helper functions |

### Real-Time Updates

1. **Event subscriptions** — `VoteCast`, `CandidateAdded`, etc.
2. **Polling fallback** — 15-second interval refresh
3. **Manual refresh** — user-triggered data reload

## Network Support

| Network | Chain ID | Use Case |
|---------|----------|----------|
| Hardhat Local | 31337 | Development & testing |
| Sepolia | 11155111 | Testnet deployment |

## Deployment Pipeline

```
Source (.sol) → Hardhat Compile → Hardhat Test → Deploy Script
                                                      │
                                              Write ABI + Address
                                                      │
                                              Frontend Integration
```

## Scalability Considerations

- Current design suits small-to-medium elections (< 1000 voters, < 50 candidates)
- For larger scale: consider merkle-tree voter verification, IPFS for metadata, L2 deployment
- Batch voter registration reduces gas costs for large voter lists

## Future Enhancements

- Multi-election selector in frontend UI
- Vote delegation / proxy voting
- Encrypted votes with tally reveal (requires ZK proofs)
- IPFS integration for election metadata
- Multi-sig admin controls
- Election history and audit log page
