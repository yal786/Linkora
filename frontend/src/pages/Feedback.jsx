import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Feedback.css";

const Feedback = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState({
    contribution: 5,
    skillRelevance: 5,
    teamwork: 5,
    reliability: 5,
    role: "",
    remarks: "",
  });
  const [userFeedback, setUserFeedback] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // Get users you're following or have worked with
      const response = await api.get(`/following/${user.id}`);
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const handleOpenFeedbackModal = (selectedUser) => {
    setSelectedUser(selectedUser);
    setShowFeedbackModal(true);
    fetchUserFeedback(selectedUser.following_id);
  };

  const fetchUserFeedback = async (userId) => {
    try {
      const response = await api.get(`/feedback/${userId}`);
      setUserFeedback(response.data);
    } catch (error) {
      console.error("Error fetching feedback:", error);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setLoading(true);

    console.log("📝 Submitting feedback:", feedback);

    try {
      // Validate required fields
      if (!feedback.role || !feedback.remarks) {
        alert("❌ Please fill in all required fields:\n- Role/Project\n- Remarks");
        setLoading(false);
        return;
      }

      const averageRating =
        (feedback.contribution +
          feedback.skillRelevance +
          feedback.teamwork +
          feedback.reliability) /
        4;

      const feedbackPayload = {
        receiver_id: selectedUser.following_id,
        rating: averageRating,
        contribution: feedback.contribution,
        skill_relevance: feedback.skillRelevance,
        teamwork: feedback.teamwork,
        reliability: feedback.reliability,
        role: feedback.role,
        remarks: feedback.remarks,
        comment: `Role: ${feedback.role}\nContribution: ${feedback.contribution}/5\nSkill Relevance: ${feedback.skillRelevance}/5\nTeamwork: ${feedback.teamwork}/5\nReliability: ${feedback.reliability}/5\n\nRemarks: ${feedback.remarks}`
      };

      console.log("📤 Sending feedback payload:", feedbackPayload);

      const response = await api.post("/feedback", feedbackPayload);
      
      console.log("✅ Feedback submitted successfully:", response.data);

      alert("✅ Feedback submitted successfully!\n\nThe user's reputation has been updated.");
      setShowFeedbackModal(false);
      setFeedback({
        contribution: 5,
        skillRelevance: 5,
        teamwork: 5,
        reliability: 5,
        role: "",
        remarks: "",
      });
      fetchUserFeedback(selectedUser.following_id);
    } catch (error) {
      console.error("❌ Error submitting feedback:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error message:", error.message);
      
      const errorMessage = error.response?.data?.error || error.message;
      const errorDetails = error.response?.data?.details || "";
      
      // Check if it's a database schema error
      if (errorMessage.includes("schema") || errorMessage.includes("column")) {
        alert(
          "❌ DATABASE ERROR\n\n" +
          "The database is missing required columns.\n\n" +
          "TO FIX:\n" +
          "1. Open Supabase SQL Editor\n" +
          "2. Run the file: FIX_ALL_TABLES.sql\n" +
          "3. Restart the backend\n" +
          "4. Try again\n\n" +
          "Error: " + errorMessage
        );
      } else {
        alert(
          "❌ Failed to submit feedback\n\n" +
          "Error: " + errorMessage +
          (errorDetails ? "\n\nDetails: " + errorDetails : "")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateAverageRating = () => {
    return (
      (feedback.contribution +
        feedback.skillRelevance +
        feedback.teamwork +
        feedback.reliability) /
      4
    ).toFixed(1);
  };

  return (
    <div className="feedback-page">
      <Navbar />
      <div className="feedback-container">
        <div className="feedback-header">
          <h1>Give Feedback</h1>
          <p>Rate your collaborators and help build their reputation</p>
        </div>

        <div className="users-list">
          {users.map((user) => (
            <div key={user.following_id} className="user-card">
              <div className="user-avatar">
                {user.users?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <h3>{user.users?.name}</h3>
                <p>{user.users?.designation}</p>
                <p className="reputation">
                  ⭐ {user.users?.reputation_score?.toFixed(1) || "N/A"}
                </p>
              </div>
              <button
                className="feedback-btn"
                onClick={() => handleOpenFeedbackModal(user)}
              >
                Give Feedback
              </button>
            </div>
          ))}
        </div>

        {showFeedbackModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowFeedbackModal(false)}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Feedback for {selectedUser?.users?.name}</h2>
              <p className="modal-subtitle">
                Rate your experience working with this person
              </p>

              <form onSubmit={handleSubmitFeedback}>
                <div className="rating-section">
                  <div className="rating-item">
                    <label>
                      Contribution (1-5)
                      <span className="rating-value">{feedback.contribution}</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={feedback.contribution}
                      onChange={(e) =>
                        setFeedback({
                          ...feedback,
                          contribution: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div className="rating-item">
                    <label>
                      Skill Relevance (1-5)
                      <span className="rating-value">
                        {feedback.skillRelevance}
                      </span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={feedback.skillRelevance}
                      onChange={(e) =>
                        setFeedback({
                          ...feedback,
                          skillRelevance: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div className="rating-item">
                    <label>
                      Teamwork (1-5)
                      <span className="rating-value">{feedback.teamwork}</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={feedback.teamwork}
                      onChange={(e) =>
                        setFeedback({
                          ...feedback,
                          teamwork: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div className="rating-item">
                    <label>
                      Reliability (1-5)
                      <span className="rating-value">{feedback.reliability}</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={feedback.reliability}
                      onChange={(e) =>
                        setFeedback({
                          ...feedback,
                          reliability: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div className="average-rating">
                  <strong>Average Rating:</strong> {calculateAverageRating()}/5
                </div>

                <div className="form-group">
                  <label>Role/Project *</label>
                  <input
                    type="text"
                    value={feedback.role}
                    onChange={(e) =>
                      setFeedback({ ...feedback, role: e.target.value })
                    }
                    required
                    placeholder="e.g., Frontend Developer on Project X"
                  />
                </div>

                <div className="form-group">
                  <label>Remarks *</label>
                  <textarea
                    value={feedback.remarks}
                    onChange={(e) =>
                      setFeedback({ ...feedback, remarks: e.target.value })
                    }
                    required
                    rows="4"
                    placeholder="Share your experience working with this person..."
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowFeedbackModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="submit-btn"
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "Submit Feedback"}
                  </button>
                </div>
              </form>

              {userFeedback.length > 0 && (
                <div className="previous-feedback">
                  <h3>Previous Feedback</h3>
                  {userFeedback.slice(0, 3).map((fb) => (
                    <div key={fb.id} className="feedback-item">
                      <div className="feedback-rating">⭐ {fb.rating.toFixed(1)}</div>
                      <p>{fb.comment}</p>
                      <span className="feedback-date">
                        {new Date(fb.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Feedback;
