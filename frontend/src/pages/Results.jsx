import ElectionStatus from "../components/ElectionStatus";
import ResultsTable from "../components/ResultsTable";
import { useElection } from "../hooks/useElection";
import "./Results.css";

export default function Results() {
  const { election, status, candidates, loading, error, refresh } = useElection();

  return (
    <div className="page results-page">
      <div className="results-header">
        <div>
          <h1>Election Results</h1>
          <p className="page-subtitle">
            Live vote counts recorded immutably on the Ethereum blockchain.
          </p>
        </div>
        <button className="btn-secondary" onClick={refresh}>
          Refresh Results
        </button>
      </div>

      <ElectionStatus election={election} status={status} loading={loading} />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">
          <span className="spinner" />
          Loading results...
        </div>
      ) : candidates.length === 0 ? (
        <div className="empty-state">
          <p>No results available yet. Candidates must be added first.</p>
        </div>
      ) : (
        <div className="results-content">
          <ResultsTable
            candidates={candidates}
            totalVotes={election?.totalVotes || 0}
            election={election}
          />
        </div>
      )}

      <div className="results-footer">
        <p>
          Results are fetched directly from the smart contract and update in real time
          via blockchain event subscriptions.
        </p>
      </div>
    </div>
  );
}
