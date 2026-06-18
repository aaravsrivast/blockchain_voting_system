import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ElectionStatus from "../components/ElectionStatus";
import { useElection } from "../hooks/useElection";
import { isVoterRegistered, hasVoterVoted } from "../services/web3Service";
import { truncateAddress } from "../utils/helpers";
import "./VoterDashboard.css";

export default function VoterDashboard({ wallet }) {
  const { account, isConnected, isAdmin } = wallet;
  const { election, status, candidates, loading, refresh } = useElection();
  const [registered, setRegistered] = useState(false);
  const [voted, setVoted] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!account || !election) {
      setChecking(false);
      return;
    }

    const checkStatus = async () => {
      try {
        const [isReg, hasVot] = await Promise.all([
          isVoterRegistered(election.id, account),
          hasVoterVoted(election.id, account),
        ]);
        setRegistered(isReg);
        setVoted(hasVot);
      } catch {
        setRegistered(false);
        setVoted(false);
      } finally {
        setChecking(false);
      }
    };

    checkStatus();
  }, [account, election]);

  if (!isConnected) {
    return (
      <div className="page">
        <div className="alert alert-info">
          Please <Link to="/connect">connect your wallet</Link> to view your voter dashboard.
        </div>
      </div>
    );
  }

  return (
    <div className="page voter-dashboard">
      <div className="dashboard-header">
        <h1>Voter Dashboard</h1>
        <p className="wallet-display">
          Connected: <code>{truncateAddress(account, 6)}</code>
          {isAdmin && <span className="admin-badge">Admin</span>}
        </p>
      </div>

      <ElectionStatus election={election} status={status} loading={loading} />

      <div className="voter-status-cards">
        <div className={`status-card ${registered ? "active" : ""}`}>
          <span className="card-icon">{registered ? "✅" : "⏳"}</span>
          <h3>Registration</h3>
          <p>{registered ? "You are registered to vote" : "Not registered for this election"}</p>
        </div>
        <div className={`status-card ${voted ? "active" : ""}`}>
          <span className="card-icon">{voted ? "🗳" : "📋"}</span>
          <h3>Voting Status</h3>
          <p>{voted ? "You have cast your vote" : "You have not voted yet"}</p>
        </div>
        <div className="status-card">
          <span className="card-icon">👥</span>
          <h3>Candidates</h3>
          <p>{candidates.length} candidate(s) in this election</p>
        </div>
      </div>

      <div className="dashboard-actions">
        {registered && status === "Active" && !voted && (
          <Link to="/vote" className="btn-primary">Cast Your Vote</Link>
        )}
        <Link to="/candidates" className="btn-secondary">View Candidates</Link>
        <Link to="/results" className="btn-secondary">View Results</Link>
        <button className="btn-secondary" onClick={refresh}>Refresh Data</button>
      </div>
    </div>
  );
}
