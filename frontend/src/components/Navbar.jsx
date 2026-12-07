import { Link } from "react-router-dom";

export default function Navbar({ onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand">TaskManager</div>
      <div className="navbar-links">
        <Link to="/">Home Planner</Link>
        <Link to="/dashboard">Dashboard</Link>
        <button onClick={onLogout} className="btn-logout">
          Logout
        </button>
      </div>
    </nav>
  );
}
