import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ElectionStatus from "../components/ElectionStatus";
import CandidateCard from "../components/CandidateCard";
import VoteButton from "../components/VoteButton";
import { useElection } from "../hooks/useElection";
import { castVote, isVoterRegistered, hasVoterVoted } from "../services/web3Service";
import { parseContractError } from "../utils/helpers";
import "./VoteCasting.css";

export default function VoteCasting({ wallet }) {
  const { account, isConnected } = wallet;
  const { election, status, candidates, loading, refresh } = useElection();
  const [selectedId, setSelectedId] = useState(null);
  const [txLoading, setTxLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    if (!account || !election) return;

    const check = async () => {
      const [isReg, hasVot] = await Promise.all([
        isVoterRegistered(election.id, account),
        hasVoterVoted(election.id, account),
      ]);
      setRegistered(isReg);
      setVoted(hasVot);
    };
    check();
  }, [account, election]);

  if (!isConnected) {
    return (
      <div className="page">
        <div className="alert alert-info">
          Please <Link to="/connect">connect your wallet</Link> to cast a vote.
        </div>
      </div>
    );
  }

  const handleVote = async () => {
    if (selectedId === null || !election) return;

    setTxLoading(true);
    setMessage(null);

    try {
      await castVote(election.id, selectedId, account);
      setMessage({ type: "success", text: "Your vote has been cast successfully! It is now recorded on the blockchain." });
      setVoted(true);
      refresh();
    } catch (err) {
      setMessage({ type: "error", text: parseContractError(err) });
    } finally {
      setTxLoading(false);
    }
  };

  const canVote = registered && status === "Active" && !voted;

  return (
    <div className="page vote-page">
      <h1>Cast Your Vote</h1>
      <p className="page-subtitle">Select a candidate and confirm your vote on the blockchain.</p>

      <ElectionStatus election={election} status={status} loading={loading} />

      {!registered && !loading && (
        <div className="alert alert-warning">
          You are not registered to vote in this election. Contact the election administrator.
        </div>
      )}

      {voted && (
        <div className="alert alert-success">
          You have already cast your vote in this election. Thank you for participating!
        </div>
      )}

      {status !== "Active" && !loading && (
        <div className="alert alert-info">
          Voting is currently {status === "Ended" ? "closed" : "not open yet"}.
        </div>
      )}

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {candidates.length > 0 && (
        <div className="vote-section">
          <h2>Select a Candidate</h2>
          <div className="candidates-grid">
            {candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                selected={selectedId === candidate.id}
                onSelect={canVote ? setSelectedId : undefined}
              />
            ))}
          </div>

          {canVote && (
            <div className="vote-action">
              <VoteButton
                onClick={handleVote}
                disabled={selectedId === null}
                loading={txLoading}
              />
              {selectedId !== null && (
                <p className="vote-confirm">
                  You are about to vote for{" "}
                  <strong>{candidates.find((c) => c.id === selectedId)?.name}</strong>.
                  This action cannot be undone.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
