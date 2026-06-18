import { useState } from "react";
import { addCandidate } from "../services/web3Service";
import { parseContractError } from "../utils/helpers";
import "./AdminForms.css";

export default function AdminCandidateForm({ electionId, account, onSuccess }) {
  const [name, setName] = useState("");
  const [party, setParty] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setMessage(null);

    try {
      await addCandidate(electionId, name.trim(), party.trim(), account);
      setMessage({ type: "success", text: `Candidate "${name}" added successfully!` });
      setName("");
      setParty("");
      onSuccess?.();
    } catch (err) {
      setMessage({ type: "error", text: parseContractError(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <h3>Add Candidate</h3>
      <div className="form-group">
        <label htmlFor="candidate-name">Candidate Name</label>
        <input
          id="candidate-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter candidate name"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="candidate-party">Party / Affiliation</label>
        <input
          id="candidate-party"
          type="text"
          value={party}
          onChange={(e) => setParty(e.target.value)}
          placeholder="Enter party or affiliation"
        />
      </div>
      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Adding..." : "Add Candidate"}
      </button>
      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}
    </form>
  );
}
