# Smart Contract Documentation

## Contract: `VotingSystem.sol`

**Solidity Version:** 0.8.20  
**License:** MIT  
**Dependencies:** OpenZeppelin `ReentrancyGuard`

## Overview

`VotingSystem` is a single-contract election management system. It supports multiple elections (indexed by `electionId`), each with its own candidates, registered voters, and vote tallies.

## State Variables

| Variable | Type | Description |
|----------|------|-------------|
| `admin` | `address` | Contract administrator (set at deploy) |
| `electionCount` | `uint256` | Total elections created |
| `elections` | `mapping` | Election metadata by ID |
| `candidates` | `mapping` | Candidates per election |
| `registeredVoters` | `mapping` | Voter registration status |
| `hasVoted` | `mapping` | Whether a voter has voted |
| `voterChoice` | `mapping` | Which candidate a voter chose |

## Modifiers

### `onlyAdmin`
Restricts function access to the contract `admin` address.

### `onlyRegisteredVoter(uint256 _electionId)`
Requires `msg.sender` to be registered for the given election.

### `electionActive(uint256 _electionId)`
Ensures the election is active, not ended, and within the start/end time window.

### `electionEnded(uint256 _electionId)`
Ensures the election has ended (either manually or by time expiry).

### `electionExists(uint256 _electionId)`
Validates the election ID is within bounds.

## Admin Functions

### `createElection(title, description, startTime, endTime)`
Creates a new election. Start time must be in the future; end time must be after start time.

### `addCandidate(electionId, name, party)`
Adds a candidate before the election starts.

### `registerVoter(electionId, voter)`
Registers a single voter by wallet address.

### `registerVotersBatch(electionId, voters[])`
Batch-registers multiple voters in one transaction.

### `startElection(electionId)`
Activates voting. Requires at least one candidate and start time reached.

### `endElection(electionId)`
Deactivates voting and marks election as ended.

### `transferAdmin(newAdmin)`
Transfers admin role to a new address.

## Voter Functions

### `castVote(electionId, candidateId)`
Casts a vote for a candidate. Protected by:
- `nonReentrant` (re-entrancy guard)
- `onlyRegisteredVoter`
- `electionActive`
- Duplicate vote check

## View Functions

| Function | Returns |
|----------|---------|
| `getElection(id)` | Full election metadata |
| `getCandidate(id, candidateId)` | Single candidate details |
| `getAllCandidates(id)` | Array of all candidates |
| `isVoterRegistered(id, address)` | Registration status |
| `hasVoterVoted(id, address)` | Vote status |
| `getVoterChoice(id, address)` | Candidate ID voted for |
| `getElectionStatus(id)` | Human-readable status string |

## Events

```solidity
event ElectionCreated(uint256 indexed electionId, string title, uint256 startTime, uint256 endTime);
event CandidateAdded(uint256 indexed electionId, uint256 indexed candidateId, string name, string party);
event VoterRegistered(uint256 indexed electionId, address indexed voter);
event ElectionStarted(uint256 indexed electionId, uint256 startTime);
event ElectionEnded(uint256 indexed electionId, uint256 endTime);
event VoteCast(uint256 indexed electionId, address indexed voter, uint256 indexed candidateId);
```

## Election Lifecycle

```
Created → Candidates Added → Voters Registered → Started → Voting → Ended
```

1. Admin creates election (status: **Scheduled**)
2. Admin adds candidates and registers voters
3. Admin calls `startElection` (status: **Active**)
4. Registered voters call `castVote`
5. Admin calls `endElection` or time expires (status: **Ended**)

## ABI Usage

After deployment, the ABI is saved to `frontend/src/contracts/VotingSystem.json`. The frontend uses it to instantiate the contract:

```javascript
import contractData from "../contracts/VotingSystem.json";
const contract = new web3.eth.Contract(contractData.abi, contractAddress);
```

## Gas Considerations

- `registerVotersBatch` is more gas-efficient than multiple `registerVoter` calls
- `getAllCandidates` returns the full array — suitable for small candidate sets
- Vote casting is a single state-changing transaction with event emission

## Test Coverage

Run tests with:
```bash
cd smart-contracts && npm test
```

Tests cover: deployment, election CRUD, candidate management, voter registration, election lifecycle, voting rules, access control, and view functions.
