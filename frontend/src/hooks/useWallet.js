import { useState, useEffect, useCallback } from "react";
import {
  initWeb3,
  getWeb3,
  getChainId,
  fetchAdmin,
} from "../services/web3Service";
import { TARGET_CHAIN_ID, getNetworkConfig } from "../utils/helpers";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdmin = useCallback(async (address) => {
    try {
      const admin = await fetchAdmin();
      setIsAdmin(admin.toLowerCase() === address.toLowerCase());
    } catch {
      setIsAdmin(false);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask is not installed. Please install MetaMask to continue.");
      }

      const web3 = initWeb3(window.ethereum);
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const currentChainId = await getChainId();
      setChainId(currentChainId);
      setAccount(accounts[0]);
      await checkAdmin(accounts[0]);

      if (currentChainId !== TARGET_CHAIN_ID) {
        const network = getNetworkConfig(TARGET_CHAIN_ID);
        setError(
          `Please switch to ${network?.name || "the correct network"} (Chain ID: ${TARGET_CHAIN_ID})`
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsConnecting(false);
    }
  }, [checkAdmin]);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setIsAdmin(false);
    setError(null);
  }, []);

  const switchNetwork = useCallback(async () => {
    if (!window.ethereum) return;

    const network = getNetworkConfig(TARGET_CHAIN_ID);
    const chainIdHex = `0x${TARGET_CHAIN_ID.toString(16)}`;

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainIdHex }],
      });
    } catch (switchError) {
      if (switchError.code === 4902 && TARGET_CHAIN_ID === 31337) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: chainIdHex,
              chainName: "Hardhat Local",
              rpcUrls: ["http://127.0.0.1:8545"],
              nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
            },
          ],
        });
      } else {
        throw switchError;
      }
    }

    const newChainId = await getChainId();
    setChainId(newChainId);
    setError(null);
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        setAccount(accounts[0]);
        checkAdmin(accounts[0]);
      }
    };

    const handleChainChanged = (chainIdHex) => {
      const newChainId = parseInt(chainIdHex, 16);
      setChainId(newChainId);
      if (newChainId !== TARGET_CHAIN_ID) {
        const network = getNetworkConfig(TARGET_CHAIN_ID);
        setError(`Wrong network. Please switch to ${network?.name}`);
      } else {
        setError(null);
      }
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    // Auto-connect if previously authorized
    window.ethereum
      .request({ method: "eth_accounts" })
      .then(async (accounts) => {
        if (accounts.length > 0) {
          initWeb3(window.ethereum);
          setAccount(accounts[0]);
          const id = await getChainId();
          setChainId(id);
          await checkAdmin(accounts[0]);
        }
      })
      .catch(() => {});

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [disconnectWallet, checkAdmin]);

  return {
    account,
    chainId,
    isConnecting,
    error,
    isAdmin,
    isConnected: !!account,
    isCorrectNetwork: chainId === TARGET_CHAIN_ID,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    getWeb3,
  };
}
