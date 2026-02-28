import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();
  const { user, profile: authProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    name: "",
    bio: "",
    designation: "",
    linkedin: "",
    instagram: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      // Fetch profile
      const profileRes = await api.get("/profile");
      if (profileRes.data) {
        setProfile(profileRes.data);
        setEditData({
          name: profileRes.data.name || "",
          bio: profileRes.data.bio || "",
          designation: profileRes.data.designation || "",
          linkedin: profileRes.data.linkedin || "",
          instagram: profileRes.data.instagram || "",
        });
      } else {
        console.error("No profile data returned");
        alert("Profile not found. Please complete your profile setup.");
        return;
      }

      // Fetch skills
      try {
        const skillsRes = await api.get("/profile/skills");
        setSkills(skillsRes.data || []);
      } catch (error) {
        console.error("Error fetching skills:", error);
        setSkills([]);
      }

      // Fetch followers
      try {
        const followersRes = await api.get(`/followers/${user.id}`);
        setFollowers(followersRes.data || []);
      } catch (error) {
        console.error("Error fetching followers:", error);
        setFollowers([]);
      }

      // Fetch following
      try {
        const followingRes = await api.get(`/following/${user.id}`);
        setFollowing(followingRes.data || []);
      } catch (error) {
        console.error("Error fetching following:", error);
        setFollowing([]);
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
      alert("Failed to load profile. Please try refreshing the page.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result;
        setImagePreview(base64Image);
        
        // Auto-save immediately
        try {
          await api.put("/profile", {
            profile_image: base64Image,
          });
          
          // Update local profile state
          setProfile({ ...profile, profile_image: base64Image });
          
          alert("Profile image updated successfully!");
          
          // Reload to update navbar and all components
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } catch (error) {
          console.error("Error updating profile image:", error);
          alert("Failed to update profile image");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put("/profile", editData);
      alert("Profile updated successfully!");
      setShowEditModal(false);
      fetchProfileData();
      window.location.reload(); // Refresh to update navbar
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <Navbar />
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Navbar />
      <div className="profile-container">
        <div className="profile-header-card">
          <div className="profile-cover"></div>
          <div className="profile-main">
            <div className="profile-avatar-section">
              <div className="profile-avatar-large">
                {profile?.profile_image ? (
                  <img src={profile?.profile_image} alt="Profile" />
                ) : (
                  <span>{profile?.name?.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <label className="change-photo-btn">
                📷 Change Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            <div className="profile-info">
              <div className="profile-name-section">
                <h1>{profile?.name}</h1>
                <button
                  className="edit-profile-btn"
                  onClick={() => setShowEditModal(true)}
                >
                  ✏️ Edit Profile
                </button>
              </div>
              <p className="profile-designation">{profile?.designation}</p>
              <p className="profile-department">
                {profile?.department} {profile?.year && `• ${profile?.year}`}
              </p>
              {profile?.bio && <p className="profile-bio">{profile?.bio}</p>}

              <div className="profile-stats">
                <div className="stat">
                  <span className="stat-number">{followers.length}</span>
                  <span className="stat-label">Followers</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{following.length}</span>
                  <span className="stat-label">Following</span>
                </div>
                <div className="stat">
                  <span className="stat-number">
                    {profile?.reputation_score?.toFixed(1) || "N/A"}
                  </span>
                  <span className="stat-label">Reputation</span>
                </div>
              </div>

              {(profile?.linkedin || profile?.instagram) && (
                <div className="profile-social">
                  {profile?.linkedin && (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-link"
                    >
                      🔗 LinkedIn
                    </a>
                  )}
                  {profile?.instagram && (
                    <a
                      href={`https://instagram.com/${profile.instagram.replace(
                        "@",
                        ""
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-link"
                    >
                      📸 Instagram
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="profile-content-grid">
          <div className="profile-section">
            <h2>Skills</h2>
            <div className="skills-grid">
              {skills.length > 0 ? (
                skills.map((skill, idx) => (
                  <span key={idx} className="skill-badge">
                    {skill.skill_name}
                  </span>
                ))
              ) : (
                <p className="empty-state">No skills added yet</p>
              )}
            </div>
          </div>

          <div className="profile-section">
            <h2>Followers ({followers.length})</h2>
            <div className="users-list">
              {followers.length > 0 ? (
                followers.slice(0, 5).map((follower) => (
                  <div key={follower.follower_id} className="user-item">
                    <div className="user-avatar-small">
                      {follower.users?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <p className="user-name">{follower.users?.name}</p>
                      <p className="user-designation">
                        {follower.users?.designation}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-state">No followers yet</p>
              )}
              {followers.length > 5 && (
                <p className="view-more">+{followers.length - 5} more</p>
              )}
            </div>
          </div>

          <div className="profile-section">
            <h2>Following ({following.length})</h2>
            <div className="users-list">
              {following.length > 0 ? (
                following.slice(0, 5).map((follow) => (
                  <div key={follow.following_id} className="user-item">
                    <div className="user-avatar-small">
                      {follow.users?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <p className="user-name">{follow.users?.name}</p>
                      <p className="user-designation">
                        {follow.users?.designation}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-state">Not following anyone yet</p>
              )}
              {following.length > 5 && (
                <p className="view-more">+{following.length - 5} more</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Profile</h2>
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) =>
                    setEditData({ ...editData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Bio</label>
                <textarea
                  value={editData.bio}
                  onChange={(e) =>
                    setEditData({ ...editData, bio: e.target.value })
                  }
                  rows="4"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="form-group">
                <label>Designation</label>
                <input
                  type="text"
                  value={editData.designation}
                  onChange={(e) =>
                    setEditData({ ...editData, designation: e.target.value })
                  }
                  placeholder="e.g., Full Stack Developer"
                />
              </div>

              <div className="form-group">
                <label>LinkedIn Profile</label>
                <input
                  type="url"
                  value={editData.linkedin}
                  onChange={(e) =>
                    setEditData({ ...editData, linkedin: e.target.value })
                  }
                  placeholder="https://linkedin.com/in/username"
                />
              </div>

              <div className="form-group">
                <label>Instagram Handle</label>
                <input
                  type="text"
                  value={editData.instagram}
                  onChange={(e) =>
                    setEditData({ ...editData, instagram: e.target.value })
                  }
                  placeholder="@username"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
