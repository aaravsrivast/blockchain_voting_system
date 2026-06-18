// Network configuration for supported chains
export const NETWORKS = {
  31337: {
    name: "Hardhat Local",
    rpcUrl: "http://127.0.0.1:8545",
    blockExplorer: null,
  },
  11155111: {
    name: "Sepolia",
    rpcUrl: import.meta.env.VITE_RPC_URL || "https://sepolia.infura.io/v3/",
    blockExplorer: "https://sepolia.etherscan.io",
  },
};

export const SUPPORTED_CHAIN_IDS = Object.keys(NETWORKS).map(Number);

export const TARGET_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID) || 31337;

export function getNetworkConfig(chainId) {
  return NETWORKS[chainId] || null;
}

export function truncateAddress(address, chars = 4) {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return "N/A";
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleString();
}

export function getElectionStatusLabel(status) {
  const labels = {
    Scheduled: { text: "Scheduled", className: "status-scheduled" },
    Active: { text: "Active", className: "status-active" },
    Ended: { text: "Ended", className: "status-ended" },
    Inactive: { text: "Inactive", className: "status-inactive" },
  };
  return labels[status] || { text: status, className: "status-inactive" };
}

export function parseContractError(error) {
  const message = error?.message || String(error);
  if (message.includes("user rejected")) return "Transaction rejected by user";
  if (message.includes("VotingSystem:")) {
    const match = message.match(/VotingSystem: ([^"]+)/);
    return match ? match[1] : message;
  }
  if (message.includes("insufficient funds")) return "Insufficient funds for gas";
  return message.slice(0, 120);
}
