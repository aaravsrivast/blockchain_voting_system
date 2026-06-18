import Web3 from "web3";
import contractData from "../contracts/VotingSystem.json";
import { TARGET_CHAIN_ID } from "../utils/helpers";

let web3Instance = null;
let contractInstance = null;

/**
 * Initialize Web3 with a provider (MetaMask or read-only RPC).
 */
export function initWeb3(provider) {
  web3Instance = new Web3(provider);
  return web3Instance;
}

export function getWeb3() {
  return web3Instance;
}

/**
 * Get the VotingSystem contract instance.
 * Uses signer from MetaMask when available.
 */
export async function getContract() {
  if (!web3Instance) {
    throw new Error("Web3 not initialized. Connect wallet first.");
  }

  const address =
    import.meta.env.VITE_CONTRACT_ADDRESS || contractData.contractAddress;

  if (!address) {
    throw new Error(
      "Contract address not set. Deploy the contract and update VITE_CONTRACT_ADDRESS or VotingSystem.json"
    );
  }

  contractInstance = new web3Instance.eth.Contract(contractData.abi, address);
  return contractInstance;
}

export function getContractAddress() {
  return import.meta.env.VITE_CONTRACT_ADDRESS || contractData.contractAddress;
}

export function getContractABI() {
  return contractData.abi;
}

export async function getAccounts() {
  if (!web3Instance) return [];
  return web3Instance.eth.getAccounts();
}

export async function getChainId() {
  if (!web3Instance) return null;
  return Number(await web3Instance.eth.getChainId());
}

export function isCorrectNetwork(chainId) {
  return chainId === TARGET_CHAIN_ID;
}

/**
 * Subscribe to contract events for real-time updates.
 */
export function subscribeToEvents(contract, handlers = {}) {
  const subscriptions = [];

  if (handlers.onVoteCast) {
    subscriptions.push(
      contract.events.VoteCast().on("data", handlers.onVoteCast)
    );
  }
  if (handlers.onCandidateAdded) {
    subscriptions.push(
      contract.events.CandidateAdded().on("data", handlers.onCandidateAdded)
    );
  }
  if (handlers.onVoterRegistered) {
    subscriptions.push(
      contract.events.VoterRegistered().on("data", handlers.onVoterRegistered)
    );
  }
  if (handlers.onElectionStarted) {
    subscriptions.push(
      contract.events.ElectionStarted().on("data", handlers.onElectionStarted)
    );
  }
  if (handlers.onElectionEnded) {
    subscriptions.push(
      contract.events.ElectionEnded().on("data", handlers.onElectionEnded)
    );
  }

  return () => {
    subscriptions.forEach((sub) => {
      if (sub && typeof sub.unsubscribe === "function") {
        sub.unsubscribe();
      }
    });
  };
}

// ─── Contract Read Functions ─────────────────────────────────────────────────

export async function fetchElectionCount() {
  const contract = await getContract();
  return Number(await contract.methods.electionCount().call());
}

export async function fetchElection(electionId) {
  const contract = await getContract();
  const data = await contract.methods.getElection(electionId).call();
  return {
    title: data.title,
    description: data.description,
    startTime: data.startTime,
    endTime: data.endTime,
    isActive: data.isActive,
    isEnded: data.isEnded,
    candidateCount: Number(data.candidateCount),
    voterCount: Number(data.voterCount),
    totalVotes: Number(data.totalVotes),
  };
}

export async function fetchElectionStatus(electionId) {
  const contract = await getContract();
  return contract.methods.getElectionStatus(electionId).call();
}

export async function fetchAllCandidates(electionId) {
  const contract = await getContract();
  const candidates = await contract.methods.getAllCandidates(electionId).call();
  return candidates.map((c) => ({
    id: Number(c.id),
    name: c.name,
    party: c.party,
    voteCount: Number(c.voteCount),
    exists: c.exists,
  }));
}

export async function fetchAdmin() {
  const contract = await getContract();
  return contract.methods.admin().call();
}

export async function isVoterRegistered(electionId, address) {
  const contract = await getContract();
  return contract.methods.isVoterRegistered(electionId, address).call();
}

export async function hasVoterVoted(electionId, address) {
  const contract = await getContract();
  return contract.methods.hasVoterVoted(electionId, address).call();
}

// ─── Contract Write Functions ────────────────────────────────────────────────

export async function createElection(title, description, startTime, endTime, from) {
  const contract = await getContract();
  return contract.methods
    .createElection(title, description, startTime, endTime)
    .send({ from });
}

export async function addCandidate(electionId, name, party, from) {
  const contract = await getContract();
  return contract.methods.addCandidate(electionId, name, party).send({ from });
}

export async function registerVoter(electionId, voterAddress, from) {
  const contract = await getContract();
  return contract.methods.registerVoter(electionId, voterAddress).send({ from });
}

export async function registerVotersBatch(electionId, voters, from) {
  const contract = await getContract();
  return contract.methods.registerVotersBatch(electionId, voters).send({ from });
}

export async function startElection(electionId, from) {
  const contract = await getContract();
  return contract.methods.startElection(electionId).send({ from });
}

export async function endElection(electionId, from) {
  const contract = await getContract();
  return contract.methods.endElection(electionId).send({ from });
}

export async function castVote(electionId, candidateId, from) {
  const contract = await getContract();
  return contract.methods.castVote(electionId, candidateId).send({ from });
}
