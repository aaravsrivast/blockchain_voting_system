import { getElectionStatusLabel } from "../utils/helpers";
import "./ElectionStatus.css";

export default function ElectionStatus({ election, status, loading }) {
  if (loading) {
    return <div className="election-status loading">Loading election status...</div>;
  }

  if (!election) {
    return (
      <div className="election-status empty">
        <span className="status-icon">📋</span>
        <p>No active election found. An admin must create one first.</p>
      </div>
    );
  }

  const statusInfo = getElectionStatusLabel(status);

  return (
    <div className="election-status">
      <div className="status-header">
        <h2>{election.title}</h2>
        <span className={`status-badge ${statusInfo.className}`}>
          {statusInfo.text}
        </span>
      </div>
      {election.description && (
        <p className="status-description">{election.description}</p>
      )}
      <div className="status-stats">
        <div className="stat">
          <span className="stat-value">{election.candidateCount}</span>
          <span className="stat-label">Candidates</span>
        </div>
        <div className="stat">
          <span className="stat-value">{election.voterCount}</span>
          <span className="stat-label">Registered Voters</span>
        </div>
        <div className="stat">
          <span className="stat-value">{election.totalVotes}</span>
          <span className="stat-label">Votes Cast</span>
        </div>
      </div>
    </div>
  );
}
