import { useNavigate } from "react-router-dom";
import "./Landing.css";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <div className="landing-hero">
        <div className="landing-content">
          <div className="landing-badge">Campus Collaboration Intelligence</div>
          <h1 className="landing-title">
            Structured Collaboration
            <br />
            <span className="accent-text">Execution-Based Credibility</span>
          </h1>
          <p className="landing-subtitle">
            Linkora transforms campus networking through intelligent skill graphs,
            execution-based reputation, and compatibility-driven team formation.
          </p>
          <div className="landing-buttons">
            <button
              className="landing-btn primary"
              onClick={() => navigate("/auth?mode=signup")}
            >
              Start Connecting
            </button>
            <button
              className="landing-btn secondary"
              onClick={() => navigate("/auth")}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>

      <div className="landing-features">
        <div className="feature-card">
          <div className="feature-icon">🎯</div>
          <h3>Skill-Based Matching</h3>
          <p>Find collaborators with complementary skills through our intelligent compatibility engine</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⭐</div>
          <h3>Execution-Based Reputation</h3>
          <p>Build credibility through project contributions, not follower counts</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🤝</div>
          <h3>Smart Communities</h3>
          <p>Auto-join relevant communities based on your skills and interests</p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
