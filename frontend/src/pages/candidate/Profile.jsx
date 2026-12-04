import { useEffect, useState } from "react";
import { apiRequest } from "../../api";
import "../../App.css";

function Profile() {
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    headline: "B.Tech Computer Science Student",
    college: "",
    degree: "B.Tech",
    branch: "Computer Science",
    graduationYear: "2027",
    skills: "",
    about: "",
    projects: "",
  });

  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState("Loading profile...");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [existingResume, setExistingResume] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const [data, user] = await Promise.all([
          apiRequest("/candidate/profile"),
          apiRequest("/auth/me"),
        ]);

        const educationParts = (data.education || "").split(" | ");

        setProfile({
          fullName: user.full_name || "",
          email: user.email || "",
          phone: data.phone || "",
          location: data.location || "",
          headline: "B.Tech Computer Science Student",
          college: educationParts[0] || "",
          degree: educationParts[1] || "B.Tech",
          branch: educationParts[2] || "Computer Science",
          graduationYear: educationParts[3] || "2027",
          skills: data.skills || "",
          about: data.bio || "",
          projects: "",
        });

        setExistingResume(Boolean(data.resume_path));
        setMessage("Profile loaded successfully.");
      } catch (error) {
        setMessage(error.message || "Unable to load profile. Please log in again.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
    setMessage("");
  }

  function handleResumeChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setMessage("Please upload your resume in PDF format.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Resume must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setResume(file);
    setMessage("Resume selected. Click Save Profile to upload it.");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const education = [
        profile.college,
        profile.degree,
        profile.branch,
        profile.graduationYear,
      ].join(" | ");

      await apiRequest("/candidate/profile", {
        method: "PUT",
        body: JSON.stringify({
          phone: profile.phone,
          location: profile.location,
          education,
          skills: profile.skills,
          bio: profile.about,
        }),
      });

      if (resume) {
        const formData = new FormData();
        formData.append("file", resume);

        await apiRequest("/resume/upload", {
          method: "POST",
          body: formData,
        });

        setResume(null);
        setExistingResume(true);
        const fileInput = document.getElementById("resume-upload");
        if (fileInput) fileInput.value = "";
      }

      setMessage("Profile saved successfully!");
    } catch (error) {
      setMessage(error.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="candidate-profile-page">
      <div className="candidate-page-heading">
        <div>
          <span className="dashboard-eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and professional details.</p>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-panel">Loading your profile...</div>
      ) : (
        <form onSubmit={handleSubmit} className="profile-form">
          <section className="dashboard-panel profile-section">
            <div className="profile-section-heading">
              <div className="profile-large-avatar">
                {profile.fullName.charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <h2>Personal Information</h2>
                <p>Tell recruiters about yourself.</p>
              </div>
            </div>

            <div className="profile-fields-grid">
              <div className="profile-field">
                <label htmlFor="fullName">Full Name *</label>
                <input id="fullName" name="fullName" value={profile.fullName} readOnly />
              </div>

              <div className="profile-field">
                <label htmlFor="email">Email Address *</label>
                <input id="email" name="email" type="email" value={profile.email} readOnly />
              </div>

              <div className="profile-field">
                <label htmlFor="phone">Phone Number</label>
                <input id="phone" name="phone" type="tel" value={profile.phone} onChange={handleChange} placeholder="Enter phone number" />
              </div>

              <div className="profile-field">
                <label htmlFor="location">Location</label>
                <input id="location" name="location" value={profile.location} onChange={handleChange} placeholder="City, State" />
              </div>

              <div className="profile-field full-width">
                <label htmlFor="headline">Professional Headline</label>
                <input id="headline" name="headline" value={profile.headline} onChange={handleChange} placeholder="Example: Aspiring Python Developer" />
              </div>

              <div className="profile-field full-width">
                <label htmlFor="about">About Me</label>
                <textarea id="about" name="about" value={profile.about} onChange={handleChange} rows="4" placeholder="Write a short introduction about your interests, strengths and career goals..." />
              </div>
            </div>
          </section>

          <section className="dashboard-panel profile-section">
            <div className="profile-section-heading">
              <div>
                <h2>Education Details</h2>
                <p>Add your academic background.</p>
              </div>
            </div>

            <div className="profile-fields-grid">
              <div className="profile-field full-width">
                <label htmlFor="college">College / University</label>
                <input id="college" name="college" value={profile.college} onChange={handleChange} placeholder="Enter your college name" />
              </div>

              <div className="profile-field">
                <label htmlFor="degree">Degree</label>
                <select id="degree" name="degree" value={profile.degree} onChange={handleChange}>
                  <option>B.Tech</option>
                  <option>B.E.</option>
                  <option>B.Sc</option>
                  <option>BCA</option>
                  <option>MCA</option>
                  <option>M.Tech</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="profile-field">
                <label htmlFor="branch">Branch / Specialization</label>
                <input id="branch" name="branch" value={profile.branch} onChange={handleChange} />
              </div>

              <div className="profile-field">
                <label htmlFor="graduationYear">Graduation Year</label>
                <input id="graduationYear" name="graduationYear" type="number" min="2000" max="2100" value={profile.graduationYear} onChange={handleChange} />
              </div>
            </div>
          </section>

          <section className="dashboard-panel profile-section">
            <div className="profile-section-heading">
              <div>
                <h2>Technical Skills</h2>
                <p>List the technologies and tools you know.</p>
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="skills">Your Skills</label>
              <textarea id="skills" name="skills" value={profile.skills} onChange={handleChange} rows="3" placeholder="Python, Java, React, SQL..." />
              <small>Separate each skill with a comma.</small>
            </div>

            <div className="profile-field profile-project-field">
              <label htmlFor="projects">Academic / Personal Projects</label>
              <textarea id="projects" name="projects" value={profile.projects} onChange={handleChange} rows="4" placeholder="Describe your project, technologies used and your contribution..." />
            </div>
          </section>

          <section className="dashboard-panel profile-section">
            <div className="profile-section-heading">
              <div>
                <h2>My Resume</h2>
                <p>Upload your latest resume as a PDF file.</p>
              </div>
            </div>

            <div className="resume-upload-area">
              <span className="resume-upload-icon">📄</span>
              <h3>{resume ? resume.name : existingResume ? "Resume uploaded" : "Upload your resume"}</h3>
              <p>PDF format only · Maximum file size 5 MB</p>

              <label htmlFor="resume-upload" className="resume-upload-button">
                Choose PDF
              </label>

              <input id="resume-upload" type="file" accept=".pdf,application/pdf" onChange={handleResumeChange} hidden />
            </div>
          </section>

          {message && (
            <div className="profile-message" role="status">
              {message}
            </div>
          )}

          <div className="profile-save-actions">
            <button type="submit" className="dashboard-primary-button" disabled={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      )}

      <p className="dashboard-demo-note">
        Your personal information, education, skills and bio are saved in the backend. Projects and professional headline are currently display-only.
      </p>
    </div>
  );
}

export default Profile;
