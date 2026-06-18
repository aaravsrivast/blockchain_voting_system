import { Link } from "react-router-dom";
import ElectionStatus from "../components/ElectionStatus";
import { useElection } from "../hooks/useElection";
import "./Home.css";

export default function Home({ wallet }) {
  const { election, status, loading } = useElection();

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>Blockchain Voting System</h1>
          <p className="hero-subtitle">
            Secure, transparent, and tamper-resistant elections powered by Ethereum smart contracts.
            Every vote is immutably recorded on-chain.
          </p>
          <div className="hero-actions">
            {wallet.isConnected ? (
              <>
                <Link to="/vote" className="btn-hero primary">Cast Your Vote</Link>
                <Link to="/results" className="btn-hero secondary">View Results</Link>
              </>
            ) : (
              <Link to="/connect" className="btn-hero primary">Get Started</Link>
            )}
          </div>
        </div>
        <div className="hero-visual">
          <div className="blockchain-visual">
            <div className="block">Block #1</div>
            <div className="chain-link">⛓</div>
            <div className="block active">Vote Block</div>
            <div className="chain-link">⛓</div>
            <div className="block">Block #3</div>
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Why Blockchain Voting?</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <span className="feature-icon">🔒</span>
            <h3>Immutable Records</h3>
            <p>Once cast, votes cannot be altered or deleted from the blockchain.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">👁</span>
            <h3>Transparent</h3>
            <p>All vote counts are publicly verifiable on-chain in real time.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🛡</span>
            <h3>Tamper Resistant</h3>
            <p>Smart contract logic prevents duplicate voting and unauthorized access.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🌐</span>
            <h3>Decentralized</h3>
            <p>No single point of failure — verified by the Ethereum network.</p>
          </div>
        </div>
      </section>

      <section className="election-overview">
        <h2>Current Election</h2>
        <ElectionStatus election={election} status={status} loading={loading} />
      </section>
    </div>
  );
}
