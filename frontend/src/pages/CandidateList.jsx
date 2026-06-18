import ElectionStatus from "../components/ElectionStatus";
import CandidateCard from "../components/CandidateCard";
import { useElection } from "../hooks/useElection";
import "./CandidateList.css";

export default function CandidateList() {
  const { election, status, candidates, loading, error } = useElection();

  return (
    <div className="page candidate-list-page">
      <h1>Candidates</h1>
      <p className="page-subtitle">View all candidates registered for the current election.</p>

      <ElectionStatus election={election} status={status} loading={loading} />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">
          <span className="spinner" />
          Loading candidates...
        </div>
      ) : candidates.length === 0 ? (
        <div className="empty-state">
          <p>No candidates have been added yet.</p>
        </div>
      ) : (
        <div className="candidates-grid">
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              showVotes={status === "Active" || status === "Ended"}
            />
          ))}
        </div>
      )}
    </div>
  );
}
