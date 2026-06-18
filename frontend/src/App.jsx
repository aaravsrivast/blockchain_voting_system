import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useWallet } from "./hooks/useWallet";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ConnectWallet from "./pages/ConnectWallet";
import VoterDashboard from "./pages/VoterDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import CandidateList from "./pages/CandidateList";
import VoteCasting from "./pages/VoteCasting";
import Results from "./pages/Results";
import "./App.css";

export default function App() {
  const wallet = useWallet();

  return (
    <BrowserRouter>
      <div className="app">
        <Navbar wallet={wallet} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home wallet={wallet} />} />
            <Route path="/connect" element={<ConnectWallet wallet={wallet} />} />
            <Route path="/dashboard" element={<VoterDashboard wallet={wallet} />} />
            <Route path="/admin" element={<AdminDashboard wallet={wallet} />} />
            <Route path="/candidates" element={<CandidateList />} />
            <Route path="/vote" element={<VoteCasting wallet={wallet} />} />
            <Route path="/results" element={<Results />} />
          </Routes>
        </main>
        <footer className="footer">
          <p>Blockchain Voting System &mdash; Built with Solidity, Hardhat, Web3.js &amp; React</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
