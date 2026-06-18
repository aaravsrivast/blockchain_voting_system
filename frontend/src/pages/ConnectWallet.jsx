import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import WalletConnectButton from "../components/WalletConnectButton";
import "./ConnectWallet.css";

export default function ConnectWallet({ wallet }) {
  const navigate = useNavigate();
  const { isConnected, isCorrectNetwork } = wallet;

  useEffect(() => {
    if (isConnected && isCorrectNetwork) {
      navigate("/dashboard");
    }
  }, [isConnected, isCorrectNetwork, navigate]);

  return (
    <div className="page connect-page">
      <div className="connect-card">
        <div className="connect-icon">🦊</div>
        <h1>Connect Your Wallet</h1>
        <p>
          Connect your MetaMask wallet to participate in elections.
          Your wallet address serves as your voter identity — no personal data is stored on-chain.
        </p>

        <div className="connect-steps">
          <div className="step">
            <span className="step-num">1</span>
            <span>Install MetaMask browser extension</span>
          </div>
          <div className="step">
            <span className="step-num">2</span>
            <span>Connect to the correct network</span>
          </div>
          <div className="step">
            <span className="step-num">3</span>
            <span>Click connect and approve the request</span>
          </div>
        </div>

        <WalletConnectButton wallet={wallet} />

        {wallet.error && (
          <div className="alert alert-error">{wallet.error}</div>
        )}

        <p className="connect-note">
          Don't have MetaMask?{" "}
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Download it here
          </a>
        </p>
      </div>
    </div>
  );
}
