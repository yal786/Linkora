import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  return (
    <div className="dashboard-container">
      <Navbar />

      <div className="dashboard-content">
        <div className="welcome-section">
          <h1>Welcome back, {profile?.name}! 👋</h1>
          <p className="user-bio">{profile?.bio}</p>
          <div className="user-info">
            <span className="info-badge">{profile?.department}</span>
            {profile?.year && <span className="info-badge">{profile?.year}</span>}
            {profile?.designation && (
              <span className="info-badge">{profile?.designation}</span>
            )}
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card" onClick={() => navigate("/feed")}>
            <div className="card-icon">📰</div>
            <h3>Feed</h3>
            <p>See what's happening in your network</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/collaborators")}>
            <div className="card-icon">🤝</div>
            <h3>Find Collaborators</h3>
            <p>Discover people with complementary skills</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/events")}>
            <div className="card-icon">📅</div>
            <h3>Events</h3>
            <p>Join hackathons and meetups</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/communities")}>
            <div className="card-icon">👥</div>
            <h3>Communities</h3>
            <p>Connect with like-minded people</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/profile")}>
            <div className="card-icon">👤</div>
            <h3>My Profile</h3>
            <p>View and edit your profile</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/feedback")}>
            <div className="card-icon">⭐</div>
            <h3>Feedback</h3>
            <p>Give and receive feedback</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
