import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Collaborators.css";

const Collaborators = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState([]);

  useEffect(() => {
    fetchMatches();
    fetchFollowing();
  }, []);

  const fetchFollowing = async () => {
    try {
      const response = await api.get(`/following/${user.id}`);
      setFollowing(response.data.map((f) => f.following_id));
    } catch (error) {
      console.error("Error fetching following:", error);
    }
  };

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/match/${user.id}`);
      setMatches(response.data);
    } catch (error) {
      console.error("Error fetching matches:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      await api.post(`/follow/${userId}`);
      setFollowing([...following, userId]);
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  const handleUnfollow = async (userId) => {
    try {
      await api.delete(`/unfollow/${userId}`);
      setFollowing(following.filter((id) => id !== userId));
    } catch (error) {
      console.error("Error unfollowing user:", error);
    }
  };

  const isFollowing = (userId) => following.includes(userId);

  const getCompatibilityPercentage = (score) => {
    return Math.min(Math.round(score * 10), 100);
  };

  const getCompatibilityColor = (percentage) => {
    if (percentage >= 80) return "#48bb78";
    if (percentage >= 60) return "#4299e1";
    if (percentage >= 40) return "#ed8936";
    return "#f56565";
  };

  return (
    <div className="collaborators-page">
      <Navbar />
      <div className="collaborators-container">
        <div className="collaborators-header">
          <h1>Find Collaborators</h1>
          <p>Discover people with complementary skills and shared interests</p>
        </div>

        {loading ? (
          <div className="loading">Finding your perfect matches...</div>
        ) : matches.length === 0 ? (
          <div className="no-matches">
            No matches found. Try updating your profile with more skills!
          </div>
        ) : (
          <div className="matches-grid">
            {matches.map((match) => {
              const percentage = getCompatibilityPercentage(match.score);
              const color = getCompatibilityColor(percentage);

              return (
                <div key={match.user.id} className="match-card">
                  <div className="match-header">
                    <div className="match-avatar">
                      {match.user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div
                      className="compatibility-badge"
                      style={{ background: color }}
                    >
                      {percentage}% Match
                    </div>
                  </div>

                  <div className="match-info">
                    <h3>{match.user.name}</h3>
                    <p className="designation">{match.user.designation}</p>
                    <p className="department">{match.user.department}</p>
                    {match.user.reputation_score && (
                      <p className="reputation">
                        ⭐ {match.user.reputation_score.toFixed(1)}
                      </p>
                    )}
                  </div>

                  {match.user.bio && (
                    <div className="match-bio">
                      <p>{match.user.bio}</p>
                    </div>
                  )}

                  <div className="match-skills">
                    <h4>Skills</h4>
                    <div className="skills-list">
                      {match.user.user_skills?.slice(0, 5).map((skill, idx) => (
                        <span key={idx} className="skill-tag">
                          {skill.skill_name}
                        </span>
                      ))}
                      {match.user.user_skills?.length > 5 && (
                        <span className="skill-tag more">
                          +{match.user.user_skills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="match-actions">
                    <button
                      className={`follow-btn ${
                        isFollowing(match.user.id) ? "following" : ""
                      }`}
                      onClick={() =>
                        isFollowing(match.user.id)
                          ? handleUnfollow(match.user.id)
                          : handleFollow(match.user.id)
                      }
                    >
                      {isFollowing(match.user.id) ? "Following" : "Follow"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Collaborators;
