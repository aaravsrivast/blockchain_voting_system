import { Link, useLocation } from "react-router-dom";
import WalletConnectButton from "./WalletConnectButton";
import "./Navbar.css";

export default function Navbar({ wallet }) {
  const location = useLocation();
  const { account, isAdmin } = wallet;

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/candidates", label: "Candidates" },
    { to: "/vote", label: "Vote" },
    { to: "/results", label: "Results" },
  ];

  if (account && isAdmin) {
    navLinks.push({ to: "/admin", label: "Admin" });
  }

  if (account) {
    navLinks.push({ to: "/dashboard", label: "Dashboard" });
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">⛓</span>
          <span>VoteChain</span>
        </Link>

        <div className="navbar-links">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link ${location.pathname === link.to ? "active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <WalletConnectButton wallet={wallet} />
      </div>
    </nav>
  );
}
