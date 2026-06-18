import { useState } from "react";
import { registerVoter, registerVotersBatch } from "../services/web3Service";
import { parseContractError } from "../utils/helpers";
import "./AdminForms.css";

export default function VoterRegistrationForm({ electionId, account, onSuccess }) {
  const [voterAddress, setVoterAddress] = useState("");
  const [batchAddresses, setBatchAddresses] = useState("");
  const [mode, setMode] = useState("single");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    if (!voterAddress.trim()) return;

    setLoading(true);
    setMessage(null);

    try {
      await registerVoter(electionId, voterAddress.trim(), account);
      setMessage({ type: "success", text: "Voter registered successfully!" });
      setVoterAddress("");
      onSuccess?.();
    } catch (err) {
      setMessage({ type: "error", text: parseContractError(err) });
    } finally {
      setLoading(false);
    }
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    const addresses = batchAddresses
      .split(/[\n,]+/)
      .map((a) => a.trim())
      .filter((a) => a.length > 0);

    if (addresses.length === 0) return;

    setLoading(true);
    setMessage(null);

    try {
      await registerVotersBatch(electionId, addresses, account);
      setMessage({
        type: "success",
        text: `${addresses.length} voter(s) registered successfully!`,
      });
      setBatchAddresses("");
      onSuccess?.();
    } catch (err) {
      setMessage({ type: "error", text: parseContractError(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-form">
      <h3>Register Voters</h3>
      <div className="mode-toggle">
        <button
          type="button"
          className={mode === "single" ? "active" : ""}
          onClick={() => setMode("single")}
        >
          Single
        </button>
        <button
          type="button"
          className={mode === "batch" ? "active" : ""}
          onClick={() => setMode("batch")}
        >
          Batch
        </button>
      </div>

      {mode === "single" ? (
        <form onSubmit={handleSingleSubmit}>
          <div className="form-group">
            <label htmlFor="voter-address">Wallet Address</label>
            <input
              id="voter-address"
              type="text"
              value={voterAddress}
              onChange={(e) => setVoterAddress(e.target.value)}
              placeholder="0x..."
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Registering..." : "Register Voter"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleBatchSubmit}>
          <div className="form-group">
            <label htmlFor="batch-addresses">Wallet Addresses (one per line)</label>
            <textarea
              id="batch-addresses"
              value={batchAddresses}
              onChange={(e) => setBatchAddresses(e.target.value)}
              placeholder={"0x1234...\n0x5678..."}
              rows={4}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Registering..." : "Register Voters"}
          </button>
        </form>
      )}

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}
    </div>
  );
}
