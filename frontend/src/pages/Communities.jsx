import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Communities.css";

const Communities = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [suggestedCommunities, setSuggestedCommunities] = useState([]);
  const [myCommunities, setMyCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState("all"); // "all" or "suggested"
  const [newCommunity, setNewCommunity] = useState({
    name: "",
    description: "",
    category: "",
  });

  useEffect(() => {
    fetchCommunities();
    fetchMyCommunities();
    fetchSuggestedCommunities();
  }, []);

  const fetchCommunities = async () => {
    try {
      const response = await api.get("/communities");
      setCommunities(response.data);
    } catch (error) {
      console.error("Error fetching communities:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyCommunities = async () => {
    try {
      const response = await api.get(`/communities/${user.id}/members`);
      setMyCommunities(response.data.map((m) => m.community_id));
    } catch (error) {
      console.error("Error fetching my communities:", error);
    }
  };

  const fetchSuggestedCommunities = async () => {
    try {
      const response = await api.get("/communities/suggested");
      setSuggestedCommunities(response.data);
    } catch (error) {
      console.error("Error fetching suggested communities:", error);
    }
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!newCommunity.name || !newCommunity.description || !newCommunity.category) {
      alert("❌ Please fill in all required fields:\n- Community Name\n- Category\n- Description");
      return;
    }

    console.log("📝 Creating community:", newCommunity);

    try {
      const response = await api.post("/communities", newCommunity);
      console.log("✅ Community created successfully:", response.data);
      
      setShowCreateModal(false);
      setNewCommunity({ name: "", description: "", category: "" });
      
      // Refresh communities list
      await fetchCommunities();
      await fetchSuggestedCommunities();
      
      alert("✅ Community created successfully!");
    } catch (error) {
      console.error("❌ Error creating community:", error);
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
          "❌ Failed to create community\n\n" +
          "Error: " + errorMessage +
          (errorDetails ? "\n\nDetails: " + errorDetails : "")
        );
      }
    }
  };

  const handleJoinCommunity = async (communityId) => {
    try {
      const response = await api.post(`/communities/${communityId}/join`);
      setMyCommunities([...myCommunities, communityId]);
      
      // Show auto-approval message if applicable
      if (response.data?.auto_approved) {
        alert("✅ Automatically approved! You're now a member.");
      } else {
        alert("✅ Successfully joined the community!");
      }
      
      // Refresh suggested communities
      fetchSuggestedCommunities();
    } catch (error) {
      console.error("Error joining community:", error);
      alert(error.response?.data?.error || "Failed to join community");
    }
  };

  const isMember = (communityId) => myCommunities.includes(communityId);

  return (
    <div className="communities-page">
      <Navbar />
      <div className="communities-container">
        <div className="communities-header">
          <h1>Communities</h1>
          <button
            className="create-btn"
            onClick={() => setShowCreateModal(true)}
          >
            + Create Community
          </button>
        </div>

        <div className="communities-tabs">
          <button
            className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            All Communities
          </button>
          <button
            className={`tab-btn ${activeTab === "suggested" ? "active" : ""}`}
            onClick={() => setActiveTab("suggested")}
          >
            💡 Suggested for You
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading communities...</div>
        ) : activeTab === "all" ? (
          <div className="communities-grid">
            {communities.map((community) => (
              <div key={community.id} className="community-card">
                <div className="community-icon">
                  {community.name.charAt(0).toUpperCase()}
                </div>
                <h3>{community.name}</h3>
                <p className="community-category">{community.category}</p>
                <p className="community-description">{community.description}</p>
                <div className="community-actions">
                  {isMember(community.id) ? (
                    <>
                      <button
                        className="view-chat-btn"
                        onClick={() => navigate(`/communities/${community.id}`)}
                      >
                        💬 View Chat
                      </button>
                      <span className="joined-badge">✓ Joined</span>
                    </>
                  ) : (
                    <button
                      className="join-btn"
                      onClick={() => handleJoinCommunity(community.id)}
                    >
                      Join Community
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          suggestedCommunities.length === 0 ? (
            <div className="no-communities">No suggestions yet. Complete your profile to get personalized recommendations!</div>
          ) : (
            <div className="communities-grid">
              {suggestedCommunities.map((community) => (
                <div key={community.id} className="community-card suggested">
                  <div className="suggestion-badge">
                    💡 {Math.round(community.eligibility_score * 10)}% Match
                  </div>
                  <div className="community-icon">
                    {community.name.charAt(0).toUpperCase()}
                  </div>
                  <h3>{community.name}</h3>
                  <p className="community-category">{community.category}</p>
                  <p className="community-description">{community.description}</p>
                  {community.reason && (
                    <div className="match-reason">
                      ✨ {community.reason}
                    </div>
                  )}
                  <button
                    className={`join-btn ${isMember(community.id) ? "joined" : ""}`}
                    onClick={() => handleJoinCommunity(community.id)}
                    disabled={isMember(community.id)}
                  >
                    {isMember(community.id) ? "✓ Joined" : community.eligible ? "⚡ Quick Join" : "Join Community"}
                  </button>
                </div>
              ))}
            </div>
          )
        )}

        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Create Community</h2>
              <form onSubmit={handleCreateCommunity}>
                <div className="form-group">
                  <label>Community Name *</label>
                  <input
                    type="text"
                    value={newCommunity.name}
                    onChange={(e) =>
                      setNewCommunity({ ...newCommunity, name: e.target.value })
                    }
                    required
                    placeholder="e.g., Web Developers"
                  />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <input
                    type="text"
                    value={newCommunity.category}
                    onChange={(e) =>
                      setNewCommunity({ ...newCommunity, category: e.target.value })
                    }
                    required
                    placeholder="e.g., Technology, Design, Business"
                  />
                </div>
                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    value={newCommunity.description}
                    onChange={(e) =>
                      setNewCommunity({
                        ...newCommunity,
                        description: e.target.value,
                      })
                    }
                    required
                    rows="4"
                    placeholder="Describe your community..."
                  />
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn">
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Communities;
