import "./VoteButton.css";

export default function VoteButton({ onClick, disabled, loading, label = "Cast Vote" }) {
  return (
    <button
      className="vote-button"
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <>
          <span className="spinner" />
          Confirming Transaction...
        </>
      ) : (
        label
      )}
    </button>
  );
}
