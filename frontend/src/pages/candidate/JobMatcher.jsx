import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./JobMatcher.css";
import { apiRequest } from "../../api";

function JobMatcher() {
  const [skills, setSkills] = useState("");
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState([]);
  const [resume, setResume] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");
  const [subject, setSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalJobs, setTotalJobs] = useState(0);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiRequest("/candidate/profile");
        setProfile(data);
        setSkills(data.skills || "");
      } catch (err) {
        setError(err.message || "Unable to load your profile.");
      } finally {
        setProfileLoading(false);
      }
    }

    loadProfile();
  }, []);

  const runMatching = async () => {
    if (!skills.trim()) {
      setNotice("Please enter your skills first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setNotice("");

      await apiRequest("/candidate/profile", {
        method: "PUT",
        body: JSON.stringify({
          phone: profile?.phone || "",
          location: profile?.location || "",
          education: profile?.education || "",
          skills,
          bio: profile?.bio || "",
        }),
      });

      const data = await apiRequest("/job-matching/recommendations");

      const detailedResults = await Promise.all(
        (data.recommendations || []).map(async (item) => {
          try {
            const job = await apiRequest(`/jobs/${item.job_id}`);

            return {
              ...item,
              location: job.location || "Not specified",
              description: job.description || "",
              recruiter: job.recruiter_id,
              requirements: (job.skills || "")
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean),
            };
          } catch {
            return {
              ...item,
              location: "Details unavailable",
              description: "",
              recruiter: null,
              requirements: [],
            };
          }
        })
      );

      setResults(detailedResults);
      setTotalJobs(data.total_jobs_analyzed || 0);
      setSelected(null);
      setNotice(
        detailedResults.length
          ? "Your job recommendations have been updated."
          : "No approved jobs are currently available for matching."
      );
    } catch (err) {
      setError(err.message || "Unable to calculate job matches.");
    } finally {
      setLoading(false);
    }
  };

  const uploadResume = async () => {
    if (!resume) {
      setNotice("Please select a PDF resume first.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", resume);

      await apiRequest("/resume/upload", {
        method: "POST",
        body: formData,
      });

      setNotice("Resume uploaded successfully.");
    } catch (err) {
      setNotice(err.message || "Resume upload failed.");
    }
  };

  const createDraft = (job) => {
    setSelected(job);
    setSubject(`Application for ${job.job_title}`);

    setEmailBody(
`Dear Recruitment Team,

I am interested in applying for the ${job.job_title} opportunity.

My skills include ${skills}. Based on the available job information, some of my matching skills are ${job.matched_skills.join(", ") || "the skills listed in my profile"}.

I would appreciate the opportunity to be considered for this position.

Thank you for your time and consideration.

Regards,
Your Name
Phone: Your Phone Number`
    );

    setNotice("");
  };

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(
        `Subject: ${subject}\n\n${emailBody}`
      );
      setNotice("Email draft copied. Review it before sending.");
    } catch {
      setNotice("Copy unavailable. Please select and copy the draft manually.");
    }
  };

  const visibleResults = results.filter((job) => {
    if (filter === "All") return true;
    return (job.job_type || "").toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="matcher-page">
      <div className="matcher-heading">
        <div>
          <span className="dashboard-eyebrow">AI CAREER TOOLS</span>
          <h1>AI Job Matcher & HR Outreach</h1>
          <p>Discover opportunities that match your actual skills.</p>
        </div>
        <Link to="/candidate/dashboard" className="matcher-back">
          ← Dashboard
        </Link>
      </div>

      <div className="matcher-disclaimer">
        <strong>How matching works:</strong> Your profile skills are compared
        with approved job descriptions using TF-IDF and cosine similarity.
        Match percentages are algorithmic estimates, not hiring predictions.
        This tool does not send emails.
      </div>

      <section className="matcher-panel matcher-profile">
        <div className="matcher-section-title">
          <span>01</span>
          <div>
            <h2>Your skills and resume</h2>
            <p>Use the skills saved in your candidate profile.</p>
          </div>
        </div>

        {profileLoading ? (
          <p className="matcher-help">Loading your profile...</p>
        ) : (
          <>
            <label className="matcher-label" htmlFor="matcher-skills">
              Your skills (comma-separated)
            </label>
            <textarea
              id="matcher-skills"
              rows="3"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Example: Python, SQL, React, Java"
            />
            <p className="matcher-help">
              Your skills will be saved to your profile before matching.
            </p>
          </>
        )}

        <label className="matcher-label">
          Upload your resume (PDF, maximum 5 MB)
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (file && file.size > 5 * 1024 * 1024) {
                setNotice("Please choose a PDF smaller than 5 MB.");
                e.target.value = "";
                return;
              }

              if (file && file.type !== "application/pdf") {
                setNotice("Please select a PDF file.");
                e.target.value = "";
                return;
              }

              setResume(file || null);
              setNotice("");
            }}
          />
        </label>

        <p className="matcher-file-note">
          {resume ? `Selected: ${resume.name}` : "No new resume selected."}
        </p>

        <div className="matcher-email-actions">
          <button
            className="matcher-secondary-button"
            type="button"
            onClick={uploadResume}
            disabled={!resume}
          >
            Upload Resume
          </button>

          <button
            className="matcher-primary-button"
            type="button"
            onClick={runMatching}
            disabled={loading || profileLoading}
          >
            {loading ? "Finding matches..." : "Find My Job Matches"}
          </button>
        </div>

        {notice && <p className="matcher-notice">{notice}</p>}
        {error && <p className="matcher-notice">{error}</p>}
      </section>

      <section className="matcher-panel">
        <div className="matcher-section-title">
          <span>02</span>
          <div>
            <h2>Matching opportunities</h2>
            <p>
              {results.length
                ? `${results.length} recommendations from ${totalJobs} approved jobs analyzed.`
                : "Run the matching process to see your recommendations."}
            </p>
          </div>
        </div>

        <div className="matcher-filters">
          {["All", "Job", "Internship"].map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item === "All" ? "All opportunities" : `${item}s`}
            </button>
          ))}
        </div>

        <div className="matcher-results">
          {visibleResults.length > 0 ? (
            visibleResults.map((job) => (
              <article className="matcher-job-card" key={job.job_id}>
                <div className="matcher-job-top">
                  <div className="matcher-company-icon">
                    {(job.job_title || "J").charAt(0).toUpperCase()}
                  </div>

                  <div className="matcher-job-info">
                    <h3>{job.job_title}</h3>
                    <p>
                      {job.location} · {job.job_type}
                    </p>
                  </div>

                  <div className="matcher-score">
                    <strong>{job.match_percentage}%</strong>
                    <span>Match score</span>
                  </div>
                </div>

                <div className="matcher-progress">
                  <span
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, job.match_percentage)
                      )}%`,
                    }}
                  />
                </div>

                <div className="matcher-skills-columns">
                  <div>
                    <strong>Matched skills</strong>
                    <p>
                      {job.matched_skills?.length
                        ? job.matched_skills.join(", ")
                        : "No listed skills matched yet"}
                    </p>
                  </div>

                  <div>
                    <strong>Skills to develop</strong>
                    <p>
                      {job.missing_skills?.length
                        ? job.missing_skills.join(", ")
                        : "No missing listed skills"}
                    </p>
                  </div>
                </div>

                {job.description && (
                  <p className="matcher-help">{job.description}</p>
                )}

                <div className="matcher-job-footer">
                  <span>Job ID: {job.job_id}</span>
                  <button type="button" onClick={() => createDraft(job)}>
                    Prepare application email →
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="jobs-empty-state">
              <h3>
                {results.length
                  ? "No opportunities match this filter"
                  : "No recommendations yet"}
              </h3>
              <p>
                Add your skills and select Find My Job Matches. Only approved
                job listings can appear here.
              </p>
              <Link to="/jobs" className="dashboard-primary-button">
                Browse Opportunities
              </Link>
            </div>
          )}
        </div>

        <p className="matcher-help">
          The backend calculates similarity from your skills and job title,
          description and listed skills. Matched and missing skills are based
          on exact skill-name comparisons.
        </p>
      </section>

      {selected && (
        <section className="matcher-panel matcher-email-panel">
          <div className="matcher-section-title">
            <span>03</span>
            <div>
              <h2>Review your HR email draft</h2>
              <p>Check the message and replace placeholders before use.</p>
            </div>
          </div>

          <div className="matcher-recipient">
            <div>
              <strong>Opportunity</strong>
              <span>{selected.job_title}</span>
            </div>
            <div>
              <strong>Job ID</strong>
              <span>{selected.job_id}</span>
            </div>
            <div>
              <strong>Recruiter contact</strong>
              <span>
                Not provided by the backend. Use the official application
                channel.
              </span>
            </div>
          </div>

          <label className="matcher-label">Email subject</label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <label className="matcher-label">Email message</label>
          <textarea
            className="matcher-email-body"
            rows="14"
            value={emailBody}
            onChange={(e) => setEmailBody(e.target.value)}
          />

          <div className="matcher-attachment">
            <strong>Resume attachment:</strong>{" "}
            {resume ? resume.name : "No new resume selected"}
          </div>

          <div className="matcher-email-actions">
            <button
              className="matcher-secondary-button"
              type="button"
              onClick={copyDraft}
            >
              Copy email draft
            </button>
            <Link to="/jobs" className="matcher-primary-button">
              Visit Jobs page
            </Link>
          </div>

          <p className="matcher-help">
            No email is sent automatically. Verify the recipient through the
            company's official website, review your message and attach your
            resume yourself.
          </p>
        </section>
      )}
    </div>
  );
}

export default JobMatcher;
