import "./ResultsTable.css";

export default function ResultsTable({ candidates, totalVotes, election }) {
  const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
  const maxVotes = sorted.length > 0 ? sorted[0].voteCount : 0;

  return (
    <div className="results-table-container">
      <table className="results-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Candidate</th>
            <th>Party</th>
            <th>Votes</th>
            <th>Share</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((candidate, index) => {
            const percentage =
              totalVotes > 0
                ? ((candidate.voteCount / totalVotes) * 100).toFixed(1)
                : "0.0";
            const isLeading = candidate.voteCount === maxVotes && maxVotes > 0;

            return (
              <tr key={candidate.id} className={isLeading ? "leading" : ""}>
                <td className="rank">
                  {index + 1}
                  {isLeading && <span className="crown">👑</span>}
                </td>
                <td className="name">{candidate.name}</td>
                <td className="party">{candidate.party || "—"}</td>
                <td className="votes">{candidate.voteCount}</td>
                <td className="share">
                  <div className="share-bar-container">
                    <div
                      className="share-bar"
                      style={{ width: `${percentage}%` }}
                    />
                    <span className="share-text">{percentage}%</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan="3"><strong>Total</strong></td>
            <td><strong>{totalVotes}</strong></td>
            <td><strong>100%</strong></td>
          </tr>
        </tfoot>
      </table>

      {election && (
        <div className="results-meta">
          <p>Election: <strong>{election.title}</strong></p>
          <p>Registered Voters: <strong>{election.voterCount}</strong></p>
          <p>Turnout: <strong>
            {election.voterCount > 0
              ? ((totalVotes / election.voterCount) * 100).toFixed(1)
              : 0}%
          </strong></p>
        </div>
      )}
    </div>
  );
}
