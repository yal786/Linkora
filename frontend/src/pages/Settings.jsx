import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { supabase } from "../utils/supabaseClient";
import Navbar from "../components/Navbar";
import "./Settings.css";

const Settings = () => {
  const navigate = useNavigate();
  const { user, profile, logout, fetchProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Profile edit state
  const [profileData, setProfileData] = useState({
    name: "",
    age: "",
    gender: "",
    department: "",
    year: "",
    designation: "",
    bio: "",
    linkedin: "",
    instagram: "",
  });

  // Skills state
  const [skills, setSkills] = useState([]);
  const [currentSkill, setCurrentSkill] = useState("");
  const [userSkills, setUserSkills] = useState([]);

  // Password change state
  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  // Privacy settings
  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: "public",
    showEmail: false,
  });

  // Load profile data on mount
  useEffect(() => {
    if (profile) {
      setProfileData({
        name: profile.name || "",
        age: profile.age || "",
        gender: profile.gender || "",
        department: profile.department || "",
        year: profile.year || "",
        designation: profile.designation || "",
        bio: profile.bio || "",
        linkedin: profile.linkedin || "",
        instagram: profile.instagram || "",
      });
      fetchUserSkills();
    }
  }, [profile]);

  const fetchUserSkills = async () => {
    try {
      const response = await api.get(`/profile/${user.id}/skills`);
      setUserSkills(response.data);
      setSkills(response.data.map(s => s.skills?.name || s.skill_name));
    } catch (error) {
      console.error("Error fetching skills:", error);
    }
  };

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const addSkill = () => {
    if (currentSkill.trim() && !skills.includes(currentSkill.trim())) {
      setSkills([...skills, currentSkill.trim()]);
      setCurrentSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((skill) => skill !== skillToRemove));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Update profile
      await api.put("/profile", {
        name: profileData.name,
        age: parseInt(profileData.age),
        gender: profileData.gender,
        department: profileData.department,
        year: profileData.year,
        designation: profileData.designation,
        bio: profileData.bio,
        linkedin: profileData.linkedin,
        instagram: profileData.instagram,
      });

      // Delete old skills
      for (const userSkill of userSkills) {
        await api.delete(`/profile/skills/${userSkill.id}`);
      }

      // Add new skills
      for (const skill of skills) {
        await api.post("/profile/skills", { skill_name: skill });
      }

      // Refresh profile
      await fetchProfile();
      await fetchUserSkills();

      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage({ type: "error", text: error.response?.data?.error || "Failed to update profile" });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match" });
      setLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters" });
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) throw error;

      setMessage({ type: "success", text: "Password changed successfully!" });
      setPasswordData({ newPassword: "", confirmPassword: "" });
    } catch (error) {
      console.error("Error changing password:", error);
      setMessage({ type: "error", text: error.message || "Failed to change password" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This action cannot be undone."
    );

    if (!confirmed) return;

    const doubleConfirm = window.confirm(
      "This will permanently delete all your data. Are you absolutely sure?"
    );

    if (!doubleConfirm) return;

    setLoading(true);
    try {
      // Delete user data from database
      await api.delete(`/profile/${user.id}`);
      
      // Sign out
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Error deleting account:", error);
      setMessage({ type: "error", text: "Failed to delete account" });
      setLoading(false);
    }
  };

  return (
    <div className="settings-page">
      <Navbar />
      <div className="settings-container">
        <div className="settings-header">
          <h1>Settings</h1>
          <p>Manage your account preferences</p>
        </div>

        <div className="settings-content">
          <div className="settings-tabs">
            <button
              className={activeTab === "profile" ? "active" : ""}
              onClick={() => setActiveTab("profile")}
            >
              👤 Profile
            </button>
            <button
              className={activeTab === "password" ? "active" : ""}
              onClick={() => setActiveTab("password")}
            >
              🔒 Password
            </button>
            <button
              className={activeTab === "privacy" ? "active" : ""}
              onClick={() => setActiveTab("privacy")}
            >
              🛡️ Privacy
            </button>
            <button
              className={activeTab === "danger" ? "active" : ""}
              onClick={() => setActiveTab("danger")}
            >
              ⚠️ Danger Zone
            </button>
          </div>

          <div className="settings-panel">
            {message.text && (
              <div className={`message ${message.type}`}>
                {message.text}
              </div>
            )}

            {activeTab === "profile" && (
              <form onSubmit={handleProfileUpdate} className="settings-form">
                <h2>Edit Profile</h2>
                <p className="form-description">
                  Update your profile information and skills
                </p>

                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={profileData.name}
                      onChange={handleProfileChange}
                      required
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="form-group">
                    <label>Age *</label>
                    <input
                      type="number"
                      name="age"
                      value={profileData.age}
                      onChange={handleProfileChange}
                      required
                      min="1"
                      placeholder="25"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Gender *</label>
                    <select
                      name="gender"
                      value={profileData.gender}
                      onChange={handleProfileChange}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Department *</label>
                    <input
                      type="text"
                      name="department"
                      value={profileData.department}
                      onChange={handleProfileChange}
                      required
                      placeholder="Computer Science"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Year</label>
                    <input
                      type="text"
                      name="year"
                      value={profileData.year}
                      onChange={handleProfileChange}
                      placeholder="3rd Year"
                    />
                  </div>

                  <div className="form-group">
                    <label>Designation</label>
                    <input
                      type="text"
                      name="designation"
                      value={profileData.designation}
                      onChange={handleProfileChange}
                      placeholder="Student / Developer"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Bio *</label>
                  <textarea
                    name="bio"
                    value={profileData.bio}
                    onChange={handleProfileChange}
                    required
                    rows="3"
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div className="form-group">
                  <label>Skills *</label>
                  <div className="skill-input-group">
                    <input
                      type="text"
                      value={currentSkill}
                      onChange={(e) => setCurrentSkill(e.target.value)}
                      placeholder="e.g., JavaScript, React, Python"
                      onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                    />
                    <button type="button" onClick={addSkill} className="add-skill-btn">
                      Add
                    </button>
                  </div>
                  <div className="skills-list">
                    {skills.map((skill, index) => (
                      <span key={index} className="skill-tag">
                        {skill}
                        <button type="button" onClick={() => removeSkill(skill)}>
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>LinkedIn</label>
                    <input
                      type="url"
                      name="linkedin"
                      value={profileData.linkedin}
                      onChange={handleProfileChange}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>

                  <div className="form-group">
                    <label>Instagram</label>
                    <input
                      type="text"
                      name="instagram"
                      value={profileData.instagram}
                      onChange={handleProfileChange}
                      placeholder="@username"
                    />
                  </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Updating..." : "Update Profile"}
                </button>
              </form>
            )}

            {activeTab === "password" && (
              <form onSubmit={handlePasswordChange} className="settings-form">
                <h2>Change Password</h2>
                <p className="form-description">
                  Update your password to keep your account secure
                </p>

                <div className="form-group">
                  <label>New Password *</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        newPassword: e.target.value,
                      })
                    }
                    required
                    minLength="6"
                    placeholder="At least 6 characters"
                  />
                </div>

                <div className="form-group">
                  <label>Confirm New Password *</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                    minLength="6"
                    placeholder="Re-enter your password"
                  />
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Changing..." : "Change Password"}
                </button>
              </form>
            )}

            {activeTab === "privacy" && (
              <div className="settings-form">
                <h2>Privacy Settings</h2>
                <p className="form-description">
                  Control who can see your information
                </p>

                <div className="privacy-option">
                  <div className="option-info">
                    <h3>Profile Visibility</h3>
                    <p>Control who can view your profile</p>
                  </div>
                  <select
                    value={privacySettings.profileVisibility}
                    onChange={(e) =>
                      setPrivacySettings({
                        ...privacySettings,
                        profileVisibility: e.target.value,
                      })
                    }
                  >
                    <option value="public">Public</option>
                    <option value="connections">Connections Only</option>
                    <option value="private">Private</option>
                  </select>
                </div>

                <div className="privacy-option">
                  <div className="option-info">
                    <h3>Show Email</h3>
                    <p>Display your email on your profile</p>
                  </div>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={privacySettings.showEmail}
                      onChange={(e) =>
                        setPrivacySettings({
                          ...privacySettings,
                          showEmail: e.target.checked,
                        })
                      }
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <p className="privacy-note">
                  Note: Privacy settings are currently for display only. Full implementation coming soon.
                </p>
              </div>
            )}

            {activeTab === "danger" && (
              <div className="settings-form danger-zone">
                <h2>Danger Zone</h2>
                <p className="form-description">
                  Irreversible actions that affect your account
                </p>

                <div className="danger-action">
                  <div className="danger-info">
                    <h3>Delete Account</h3>
                    <p>
                      Permanently delete your account and all associated data.
                      This action cannot be undone.
                    </p>
                  </div>
                  <button
                    className="delete-btn"
                    onClick={handleDeleteAccount}
                    disabled={loading}
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
