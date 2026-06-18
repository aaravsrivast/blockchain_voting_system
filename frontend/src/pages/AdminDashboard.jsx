import { useState } from "react";
import { Link } from "react-router-dom";
import ElectionStatus from "../components/ElectionStatus";
import AdminCandidateForm from "../components/AdminCandidateForm";
import VoterRegistrationForm from "../components/VoterRegistrationForm";
import { useElection } from "../hooks/useElection";
import {
  createElection,
  startElection,
  endElection,
} from "../services/web3Service";
import { parseContractError } from "../utils/helpers";
import "./AdminDashboard.css";

export default function AdminDashboard({ wallet }) {
  const { account, isConnected, isAdmin } = wallet;
  const { election, status, loading, refresh } = useElection();
  const [message, setMessage] = useState(null);
  const [txLoading, setTxLoading] = useState(false);

  // Election creation form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  if (!isConnected) {
    return (
      <div className="page">
        <div className="alert alert-info">
          Please <Link to="/connect">connect your wallet</Link> to access the admin dashboard.
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="page">
        <div className="alert alert-error">
          Access denied. Only the contract admin can access this page.
        </div>
      </div>
    );
  }

  const handleCreateElection = async (e) => {
    e.preventDefault();
    setTxLoading(true);
    setMessage(null);

    try {
      const start = Math.floor(new Date(startTime).getTime() / 1000);
      const end = Math.floor(new Date(endTime).getTime() / 1000);

      await createElection(title, description, start, end, account);
      setMessage({ type: "success", text: "Election created successfully!" });
      setTitle("");
      setDescription("");
      setStartTime("");
      setEndTime("");
      refresh();
    } catch (err) {
      setMessage({ type: "error", text: parseContractError(err) });
    } finally {
      setTxLoading(false);
    }
  };

  const handleStartElection = async () => {
    if (!election) return;
    setTxLoading(true);
    setMessage(null);

    try {
      await startElection(election.id, account);
      setMessage({ type: "success", text: "Election started!" });
      refresh();
    } catch (err) {
      setMessage({ type: "error", text: parseContractError(err) });
    } finally {
      setTxLoading(false);
    }
  };

  const handleEndElection = async () => {
    if (!election) return;
    setTxLoading(true);
    setMessage(null);

    try {
      await endElection(election.id, account);
      setMessage({ type: "success", text: "Election ended!" });
      refresh();
    } catch (err) {
      setMessage({ type: "error", text: parseContractError(err) });
    } finally {
      setTxLoading(false);
    }
  };

  const electionId = election?.id ?? 0;

  return (
    <div className="page admin-dashboard">
      <h1>Admin Dashboard</h1>
      <p className="page-subtitle">Manage elections, candidates, and voter registration.</p>

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      <ElectionStatus election={election} status={status} loading={loading} />

      <div className="admin-grid">
        {!election && (
          <form className="admin-form" onSubmit={handleCreateElection}>
            <h3>Create Election</h3>
            <div className="form-group">
              <label>Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Election title"
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Election description"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={txLoading}>
              {txLoading ? "Creating..." : "Create Election"}
            </button>
          </form>
        )}

        {election && (
          <>
            <AdminCandidateForm
              electionId={electionId}
              account={account}
              onSuccess={refresh}
            />
            <VoterRegistrationForm
              electionId={electionId}
              account={account}
              onSuccess={refresh}
            />
          </>
        )}
      </div>

      {election && (
        <div className="election-controls">
          <h3>Election Controls</h3>
          <div className="control-buttons">
            {status !== "Active" && status !== "Ended" && (
              <button
                className="btn-primary"
                onClick={handleStartElection}
                disabled={txLoading || election.candidateCount === 0}
              >
                {txLoading ? "Processing..." : "Start Election"}
              </button>
            )}
            {status === "Active" && (
              <button
                className="btn-danger"
                onClick={handleEndElection}
                disabled={txLoading}
              >
                {txLoading ? "Processing..." : "End Election"}
              </button>
            )}
          </div>
          {election.candidateCount === 0 && status !== "Active" && (
            <p className="hint">Add at least one candidate before starting the election.</p>
          )}
        </div>
      )}
    </div>
  );
}
