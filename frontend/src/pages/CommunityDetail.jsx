import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import CommunityChat from "../components/CommunityChat";
import "./CommunityDetail.css";

const CommunityDetail = () => {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [community, setCommunity] = useState(null);
  const [members, setMembers] = useState([]);
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommunityDetails();
    fetchMembers();
    checkMembership();
  }, [communityId]);

  const fetchCommunityDetails = async () => {
    try {
      const response = await api.get(`/communities`);
      const foundCommunity = response.data.find((c) => c.id === communityId);
      setCommunity(foundCommunity);
    } catch (error) {
      console.error("Error fetching community:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await api.get(`/communities/${communityId}/members`);
      setMembers(response.data);
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  const checkMembership = async () => {
    try {
      const response = await api.get(`/communities/${user.id}/members`);
      const memberCommunities = response.data.map((m) => m.community_id);
      setIsMember(memberCommunities.includes(communityId));
    } catch (error) {
      console.error("Error checking membership:", error);
    }
  };

  const handleJoinCommunity = async () => {
    try {
      await api.post(`/communities/${communityId}/join`);
      setIsMember(true);
      fetchMembers();
      alert("✅ Successfully joined the community!");
    } catch (error) {
      console.error("Error joining community:", error);
      alert(error.response?.data?.error || "Failed to join community");
    }
  };

  if (loading) {
    return (
      <div className="community-detail-page">
        <Navbar />
        <div className="loading">Loading community...</div>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="community-detail-page">
        <Navbar />
        <div className="error">Community not found</div>
      </div>
    );
  }

  return (
    <div className="community-detail-page">
      <Navbar />
      <div className="community-detail-container">
        <button className="back-btn" onClick={() => navigate("/communities")}>
          ← Back to Communities
        </button>

        <div className="community-header-card">
          <div className="community-icon-large">
            {community.name.charAt(0).toUpperCase()}
          </div>
          <div className="community-info">
            <h1>{community.name}</h1>
            <p className="community-category">{community.category}</p>
            <p className="community-description">{community.description}</p>
            <div className="community-stats">
              <span>👥 {members.length} members</span>
              {community.tags && community.tags.length > 0 && (
                <span>🏷️ {community.tags.join(", ")}</span>
              )}
            </div>
            {!isMember && (
              <button className="join-btn-large" onClick={handleJoinCommunity}>
                Join Community
              </button>
            )}
          </div>
        </div>

        {isMember ? (
          <div className="community-content">
            <div className="members-sidebar">
              <h3>Members ({members.length})</h3>
              <div className="members-list">
                {members.map((member) => (
                  <div key={member.id} className="member-item">
                    <div className="member-avatar">
                      {member.users?.profile_image ? (
                        <img src={member.users.profile_image} alt={member.users?.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {member.users?.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="member-info">
                      <div className="member-name">{member.users?.name}</div>
                      <div className="member-designation">
                        {member.users?.designation || "Member"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="chat-section">
              <CommunityChat 
                communityId={communityId} 
                communityName={community.name}
              />
            </div>
          </div>
        ) : (
          <div className="join-prompt">
            <h2>Join this community to access the chat</h2>
            <p>Connect with {members.length} members and start collaborating!</p>
            <button className="join-btn-large" onClick={handleJoinCommunity}>
              Join {community.name}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunityDetail;
