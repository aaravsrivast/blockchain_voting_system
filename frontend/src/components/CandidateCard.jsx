import "./CandidateCard.css";

export default function CandidateCard({ candidate, selected, onSelect, showVotes = false }) {
  return (
    <div
      className={`candidate-card ${selected ? "selected" : ""}`}
      onClick={() => onSelect && onSelect(candidate.id)}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
    >
      <div className="candidate-avatar">
        {candidate.name.charAt(0).toUpperCase()}
      </div>
      <div className="candidate-info">
        <h3 className="candidate-name">{candidate.name}</h3>
        {candidate.party && (
          <span className="candidate-party">{candidate.party}</span>
        )}
      </div>
      {showVotes && (
        <div className="candidate-votes">
          <span className="vote-count">{candidate.voteCount}</span>
          <span className="vote-label">votes</span>
        </div>
      )}
      {selected && <div className="selected-badge">✓</div>}
    </div>
  );
}
