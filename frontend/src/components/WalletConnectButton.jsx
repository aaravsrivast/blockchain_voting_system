import { truncateAddress } from "../utils/helpers";
import "./WalletConnectButton.css";

export default function WalletConnectButton({ wallet }) {
  const {
    account,
    isConnecting,
    isConnected,
    isCorrectNetwork,
    error,
    connectWallet,
    disconnectWallet,
    switchNetwork,
  } = wallet;

  if (!isConnected) {
    return (
      <button
        className="wallet-btn connect"
        onClick={connectWallet}
        disabled={isConnecting}
      >
        {isConnecting ? (
          <>
            <span className="spinner-sm" />
            Connecting...
          </>
        ) : (
          <>
            <span className="wallet-icon">🦊</span>
            Connect Wallet
          </>
        )}
      </button>
    );
  }

  return (
    <div className="wallet-connected">
      {!isCorrectNetwork && (
        <button className="wallet-btn switch" onClick={switchNetwork}>
          Switch Network
        </button>
      )}
      <div className="wallet-info">
        <span className="wallet-dot" />
        <span className="wallet-address">{truncateAddress(account)}</span>
      </div>
      <button className="wallet-btn disconnect" onClick={disconnectWallet}>
        Disconnect
      </button>
      {error && <span className="wallet-error" title={error}>⚠</span>}
    </div>
  );
}
