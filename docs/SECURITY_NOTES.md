# Security Notes

## Security Checklist

### Smart Contract

- [x] **Access control** — `onlyAdmin` modifier on all admin functions
- [x] **Re-entrancy protection** — `nonReentrant` on `castVote` via OpenZeppelin `ReentrancyGuard`
- [x] **Duplicate vote prevention** — `hasVoted` mapping checked before accepting vote
- [x] **Voter registration required** — `onlyRegisteredVoter` modifier on `castVote`
- [x] **Election state validation** — `electionActive` checks active status and time window
- [x] **Post-election vote blocking** — votes rejected after `endElection` or past `endTime`
- [x] **Admin cannot vote without registration** — admin must be in `registeredVoters` mapping
- [x] **No PII on-chain** — only wallet addresses stored, no names/emails/IDs
- [x] **Input validation** — empty titles/names rejected, zero addresses blocked
- [x] **Time validation** — end time must be after start time, start must be in future
- [x] **Candidate existence check** — vote rejected for non-existent candidates
- [x] **Immutable vote records** — no function to modify or delete votes

### Frontend

- [x] **Network validation** — warns user if on wrong chain
- [x] **Transaction confirmation** — MetaMask popup required for all writes
- [x] **Error parsing** — contract revert reasons shown to user
- [x] **No private keys in code** — all signing via MetaMask
- [x] **Environment variables** — sensitive config in `.env` (gitignored)

### Deployment

- [x] **`.env` gitignored** — private keys never committed
- [x] **`.env.example` provided** — documents required variables without values
- [x] **Sepolia testnet** — test on testnet before mainnet

## Known Limitations

### Centralization
The single `admin` address has full control over election setup, voter registration, and election lifecycle. This is intentional for a managed voting system but means trust in the admin is required.

**Mitigation:** Use multi-sig wallet as admin; implement `transferAdmin` to DAO governance.

### Vote Privacy
Votes are **not secret** — the `voterChoice` mapping records which candidate each address voted for. This is visible on-chain.

**Mitigation:** For secret ballots, implement commit-reveal scheme or zero-knowledge proofs.

### Sybil Resistance
Voter registration is address-based. One person could control multiple wallets.

**Mitigation:** Off-chain identity verification before registering wallet addresses; use soulbound tokens or proof-of-personhood.

### Front-Running
Vote transactions are visible in the mempool before confirmation. A malicious actor could theoretically front-run votes (though impact is limited since each address votes once).

**Mitigation:** Use private transaction pools (Flashbots) or commit-reveal voting.

### Gas Costs
Each vote is an on-chain transaction requiring gas fees. This could exclude voters without ETH.

**Mitigation:** Meta-transactions (gasless voting via relayer); deploy on L2 (Polygon, Arbitrum).

## Best Practices for Production

1. **Audit the smart contract** before mainnet deployment
2. **Use a hardware wallet** or multi-sig for the admin account
3. **Verify the contract** on Etherscan after deployment
4. **Test thoroughly** on Sepolia testnet with realistic scenarios
5. **Monitor events** for suspicious activity during elections
6. **Have an incident response plan** for discovered vulnerabilities
7. **Never store private keys** in frontend code or version control
8. **Use HTTPS** for the frontend in production
9. **Implement rate limiting** on any backend services (if added)
10. **Document the admin key rotation** procedure

## Reporting Vulnerabilities

If you discover a security vulnerability, please report it responsibly rather than opening a public issue.

## OpenZeppelin Dependencies

The contract uses OpenZeppelin's battle-tested `ReentrancyGuard`. Keep dependencies updated:

```bash
cd smart-contracts
npm update @openzeppelin/contracts
npm test  # verify after updates
```
