import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./ProfileSetup.css";

const ProfileSetup = () => {
  const navigate = useNavigate();
  const { fetchProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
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

  const [skills, setSkills] = useState([]);
  const [currentSkill, setCurrentSkill] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.department || !formData.age) {
      setError("Please fill all required fields");
      return;
    }

    if (skills.length === 0) {
      setError("Please add at least one skill");
      return;
    }

    setLoading(true);

    try {
      console.log("Sending profile data:", {
        name: formData.name,
        age: parseInt(formData.age),
        gender: formData.gender,
        department: formData.department,
        year: formData.year,
        designation: formData.designation,
        bio: formData.bio,
        linkedin: formData.linkedin,
        instagram: formData.instagram,
      });

      const profileResponse = await api.put("/profile", {
        name: formData.name,
        age: parseInt(formData.age),
        gender: formData.gender,
        department: formData.department,
        year: formData.year,
        designation: formData.designation,
        bio: formData.bio,
        linkedin: formData.linkedin,
        instagram: formData.instagram,
      });

      console.log("Profile saved:", profileResponse.data);

      for (const skill of skills) {
        console.log("Adding skill:", skill);
        await api.post("/profile/skills", { skill_name: skill });
      }

      console.log("All skills added, fetching profile...");
      await fetchProfile();
      navigate("/dashboard");
    } catch (error) {
      console.error("Profile save error:", error);
      console.error("Error response:", error.response?.data);
      setError(error.response?.data?.error || error.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-setup-container">
      <div className="profile-setup-card">
        <h2 className="setup-title">Complete Your Profile</h2>
        <p className="setup-subtitle">Tell us about yourself to get started</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="setup-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="John Doe"
              />
            </div>

            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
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
                value={formData.gender}
                onChange={handleChange}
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
                value={formData.department}
                onChange={handleChange}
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
                value={formData.year}
                onChange={handleChange}
                placeholder="3rd Year"
              />
            </div>

            <div className="form-group">
              <label>Designation</label>
              <input
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                placeholder="Student / Developer"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Bio *</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              required
              rows="3"
              placeholder="Tell us about yourself..."
            />
          </div>

          <div className="form-group">
            <label>Skills * (Add at least one)</label>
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
                value={formData.linkedin}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div className="form-group">
              <label>Instagram</label>
              <input
                type="text"
                name="instagram"
                value={formData.instagram}
                onChange={handleChange}
                placeholder="@username"
              />
            </div>
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? "Saving..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;
