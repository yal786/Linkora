import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate("/dashboard")}>
          <span className="logo">Linkora</span>
        </div>

        <div className="navbar-links">
          <button
            className={isActive("/dashboard") ? "active" : ""}
            onClick={() => navigate("/dashboard")}
          >
            🏠 Dashboard
          </button>
          <button
            className={isActive("/feed") ? "active" : ""}
            onClick={() => navigate("/feed")}
          >
            📰 Feed
          </button>
          <button
            className={isActive("/collaborators") ? "active" : ""}
            onClick={() => navigate("/collaborators")}
          >
            🤝 Collaborators
          </button>
          <button
            className={isActive("/events") ? "active" : ""}
            onClick={() => navigate("/events")}
          >
            📅 Events
          </button>
          <button
            className={isActive("/communities") ? "active" : ""}
            onClick={() => navigate("/communities")}
          >
            👥 Communities
          </button>
          <button
            className={isActive("/feedback") ? "active" : ""}
            onClick={() => navigate("/feedback")}
          >
            ⭐ Feedback
          </button>
        </div>

        <div className="navbar-user">
          <div className="user-avatar" onClick={() => navigate("/profile")}>
            {profile?.profile_image ? (
              <img src={profile.profile_image} alt="Profile" />
            ) : (
              <span>{profile?.name?.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="user-menu">
            <button onClick={() => navigate("/profile")}>Profile</button>
            <button onClick={() => navigate("/settings")}>Settings</button>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
