import { useState, useEffect, useCallback } from "react";
import {
  fetchElectionCount,
  fetchElection,
  fetchElectionStatus,
  fetchAllCandidates,
  getContract,
  subscribeToEvents,
} from "../services/web3Service";

export function useElection(electionId = 0) {
  const [election, setElection] = useState(null);
  const [status, setStatus] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [electionCount, setElectionCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadElection = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const count = await fetchElectionCount();
      setElectionCount(count);

      if (count === 0) {
        setElection(null);
        setCandidates([]);
        setStatus("No Elections");
        return;
      }

      const id = Math.min(electionId, count - 1);
      const [electionData, electionStatus, candidateList] = await Promise.all([
        fetchElection(id),
        fetchElectionStatus(id),
        fetchAllCandidates(id),
      ]);

      setElection({ ...electionData, id });
      setStatus(electionStatus);
      setCandidates(candidateList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [electionId]);

  useEffect(() => {
    loadElection();
  }, [loadElection]);

  // Subscribe to contract events for real-time updates
  useEffect(() => {
    let unsubscribe = () => {};

    const setupEvents = async () => {
      try {
        const contract = await getContract();
        unsubscribe = subscribeToEvents(contract, {
          onVoteCast: () => loadElection(),
          onCandidateAdded: () => loadElection(),
          onElectionStarted: () => loadElection(),
          onElectionEnded: () => loadElection(),
        });
      } catch {
        // Contract not available yet
      }
    };

    setupEvents();
    const interval = setInterval(loadElection, 15000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [loadElection]);

  return {
    election,
    status,
    candidates,
    electionCount,
    loading,
    error,
    refresh: loadElection,
  };
}
