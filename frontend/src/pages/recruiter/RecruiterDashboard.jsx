import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, logout } from "../../api";
import "./Recruiter.css";

const statusLabels = {
  applied: "Applied",
  reviewing: "Under Review",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  selected: "Selected",
};

const displayStatus = (status) =>
  statusLabels[(status || "pending").toLowerCase()] || status || "Unknown";

function formatDate(value) {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN");
}

export default function RecruiterDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    type: "Internship",
    department: "",
    location: "",
    description: "",
    skills: "",
    eligibility: "",
    deadline: "",
  });

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [jobData, applicantData, userData] = await Promise.all([
        apiRequest("/jobs/mine"),
        apiRequest("/applications/received"),
        apiRequest("/auth/me"),
      ]);

      setJobs(Array.isArray(jobData) ? jobData : []);
      setApplicants(Array.isArray(applicantData) ? applicantData : []);
      setUser(userData);
    } catch (err) {
      setError(err.message || "Unable to load recruiter dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateForm = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  async function postJob(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      await apiRequest("/jobs/", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          job_type: form.type,
          location: form.location.trim(),
          skills: form.skills.trim(),
          eligibility: form.eligibility.trim(),
          deadline: form.deadline || null,
        }),
      });

      setForm({
        title: "",
        type: "Internship",
        department: "",
        location: "",
        description: "",
        skills: "",
        eligibility: "",
        deadline: "",
      });

      setMessage("Opportunity submitted successfully. It is awaiting admin approval.");
      setActiveTab("jobs");
      await loadDashboard();
    } catch (err) {
      setError(err.message || "Unable to publish opportunity.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(applicationId, newStatus) {
    try {
      setUpdatingId(applicationId);
      setMessage("");
      setError("");

      await apiRequest(`/applications/${applicationId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      setApplicants((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      );

      setMessage("Application status updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update application status.");
    } finally {
      setUpdatingId(null);
    }
  }

  const jobsWithCounts = useMemo(
    () =>
      jobs.map((job) => ({
        ...job,
        applicantCount: applicants.filter(
          (application) => application.job_id === job.id
        ).length,
      })),
    [jobs, applicants]
  );

  const filteredApplicants = applicants.filter((application) => {
    const job = jobs.find((item) => item.id === application.job_id);
    const searchText = search.toLowerCase().trim();

    return (
      !searchText ||
      String(application.candidate_id).includes(searchText) ||
      String(application.id).includes(searchText) ||
      (job?.title || "").toLowerCase().includes(searchText) ||
      (application.cover_letter || "").toLowerCase().includes(searchText)
    );
  });

  const activeJobs = jobs.filter((job) => job.status === "approved");
  const pendingJobs = jobs.filter((job) => job.status === "pending");
  const shortlisted = applicants.filter(
    (application) => application.status === "shortlisted"
  );

  function signOut() {
    logout();
    navigate("/login");
  }

  return (
    <div className="recruiter-shell">
      <aside className="recruiter-sidebar">
        <Link to="/" className="recruiter-brand">
          Career<span>Connect</span>
          <small>RECRUITER PORTAL</small>
        </Link>

        <div className="recruiter-menu-label">WORKSPACE</div>

        {[
          ["overview", "▦", "Overview"],
          ["jobs", "▤", "My Opportunities"],
          ["post", "+", "Post Opportunity"],
          ["applicants", "♙", "Applicants"],
        ].map(([id, icon, label]) => (
          <button
            key={id}
            type="button"
            className={`recruiter-nav-item ${activeTab === id ? "active" : ""}`}
            onClick={() => {
              setActiveTab(id);
              setMessage("");
              setError("");
            }}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}

        <div className="recruiter-sidebar-bottom">
          <Link to="/">← Back to website</Link>
          <button type="button" onClick={signOut}>Sign out</button>
        </div>
      </aside>

      <main className="recruiter-main">
        <header className="recruiter-topbar">
          <div>
            <span>CAREERCONNECT</span>
            <strong>Recruiter workspace</strong>
          </div>
          <div className="recruiter-user">
            <span className="recruiter-avatar">R</span>
            <span>{user?.full_name || "Recruiter account"}</span>
          </div>
        </header>

        <div className="recruiter-content">
          {message && <div className="recruiter-message">{message}</div>}
          {error && <div className="recruiter-message">{error}</div>}

          {loading ? (
            <section className="recruiter-panel">
              <h2>Loading recruiter workspace...</h2>
              <p>Please wait while we retrieve your listings and applications.</p>
            </section>
          ) : (
            <>
              {activeTab === "overview" && (
                <>
                  <div className="recruiter-heading">
                    <div>
                      <span className="recruiter-eyebrow">YOUR WORKSPACE</span>
                      <h1>Recruiter Dashboard</h1>
                      <p>Manage opportunities and review candidate applications.</p>
                    </div>
                    <button
                      className="recruiter-primary"
                      onClick={() => setActiveTab("post")}
                    >
                      + Post an opportunity
                    </button>
                  </div>

                  <div className="recruiter-stats">
                    <div>
                      <span>Approved opportunities</span>
                      <strong>{activeJobs.length}</strong>
                      <small>Visible to candidates</small>
                    </div>
                    <div>
                      <span>Total applicants</span>
                      <strong>{applicants.length}</strong>
                      <small>Real submitted applications</small>
                    </div>
                    <div>
                      <span>Shortlisted</span>
                      <strong>{shortlisted.length}</strong>
                      <small>Marked for further review</small>
                    </div>
                    <div>
                      <span>Pending approval</span>
                      <strong>{pendingJobs.length}</strong>
                      <small>Waiting for admin review</small>
                    </div>
                  </div>

                  <section className="recruiter-panel">
                    <div className="recruiter-panel-heading">
                      <div>
                        <h2>Recent opportunities</h2>
                        <p>Your latest job and internship listings</p>
                      </div>
                      <button
                        className="recruiter-text-button"
                        onClick={() => setActiveTab("jobs")}
                      >
                        View all →
                      </button>
                    </div>

                    {jobsWithCounts.slice(0, 5).map((job) => (
                      <div className="recruiter-job-row" key={job.id}>
                        <div className="recruiter-job-icon">▤</div>
                        <div className="recruiter-job-info">
                          <strong>{job.title}</strong>
                          <span>{job.job_type} · {job.location}</span>
                        </div>
                        <span className={`recruiter-status ${job.status}`}>
                          {displayStatus(job.status)}
                        </span>
                        <span className="recruiter-applicant-count">
                          {job.applicantCount} applicants
                        </span>
                      </div>
                    ))}

                    {jobs.length === 0 && (
                      <p>No opportunities yet. Create your first listing.</p>
                    )}
                  </section>

                  <section className="recruiter-panel recruiter-quick-panel">
                    <h2>Quick actions</h2>
                    <div className="recruiter-quick-actions">
                      <button onClick={() => setActiveTab("post")}>
                        ＋ <span><strong>Create a listing</strong><small>Publish a job or internship</small></span>
                      </button>
                      <button onClick={() => setActiveTab("applicants")}>
                        ♙ <span><strong>Review applicants</strong><small>Check candidate applications</small></span>
                      </button>
                      <button onClick={() => setActiveTab("jobs")}>
                        ▤ <span><strong>Manage listings</strong><small>Review your opportunities</small></span>
                      </button>
                    </div>
                  </section>
                </>
              )}

              {activeTab === "jobs" && (
                <>
                  <div className="recruiter-heading">
                    <div>
                      <span className="recruiter-eyebrow">LISTINGS</span>
                      <h1>My Opportunities</h1>
                      <p>Manage the jobs and internships you have created.</p>
                    </div>
                    <button
                      className="recruiter-primary"
                      onClick={() => setActiveTab("post")}
                    >
                      + Post opportunity
                    </button>
                  </div>

                  <section className="recruiter-panel">
                    {jobsWithCounts.map((job) => (
                      <div className="recruiter-job-row" key={job.id}>
                        <div className="recruiter-job-icon">▤</div>
                        <div className="recruiter-job-info">
                          <strong>{job.title}</strong>
                          <span>{job.job_type} · {job.location}</span>
                          <small>Deadline: {formatDate(job.deadline)}</small>
                        </div>
                        <span className={`recruiter-status ${job.status}`}>
                          {displayStatus(job.status)}
                        </span>
                        <span className="recruiter-applicant-count">
                          {job.applicantCount} applicants
                        </span>
                      </div>
                    ))}

                    {jobs.length === 0 && (
                      <p className="recruiter-empty">
                        No opportunities yet. Create your first listing.
                      </p>
                    )}
                  </section>
                </>
              )}

              {activeTab === "post" && (
                <>
                  <div className="recruiter-heading">
                    <div>
                      <span className="recruiter-eyebrow">NEW LISTING</span>
                      <h1>Post an Opportunity</h1>
                      <p>Share a job or internship with candidates.</p>
                    </div>
                  </div>

                  <form className="recruiter-panel recruiter-form" onSubmit={postJob}>
                    <h2>Opportunity details</h2>

                    <div className="recruiter-form-grid">
                      <label>
                        Job / internship title
                        <input
                          name="title"
                          value={form.title}
                          onChange={updateForm}
                          placeholder="e.g. React Developer Intern"
                          required
                        />
                      </label>

                      <label>
                        Opportunity type
                        <select name="type" value={form.type} onChange={updateForm}>
                          <option>Internship</option>
                          <option>Full-time</option>
                          <option>Part-time</option>
                          <option>Contract</option>
                        </select>
                      </label>

                      <label>
                        Department
                        <input
                          name="department"
                          value={form.department}
                          onChange={updateForm}
                          placeholder="e.g. Engineering"
                        />
                      </label>

                      <label>
                        Location
                        <input
                          name="location"
                          value={form.location}
                          onChange={updateForm}
                          placeholder="e.g. Remote / Bengaluru"
                          required
                        />
                      </label>

                      <label className="recruiter-full-field">
                        Description
                        <textarea
                          name="description"
                          value={form.description}
                          onChange={updateForm}
                          placeholder="Describe the role and responsibilities..."
                          rows="4"
                          required
                        />
                      </label>

                      <label className="recruiter-full-field">
                        Required skills
                        <input
                          name="skills"
                          value={form.skills}
                          onChange={updateForm}
                          placeholder="Python, React, SQL..."
                        />
                      </label>

                      <label className="recruiter-full-field">
                        Eligibility
                        <input
                          name="eligibility"
                          value={form.eligibility}
                          onChange={updateForm}
                          placeholder="e.g. B.Tech students, 2027 batch"
                        />
                      </label>

                      <label>
                        Application deadline
                        <input
                          type="date"
                          name="deadline"
                          value={form.deadline}
                          onChange={updateForm}
                        />
                      </label>
                    </div>

                    <div className="recruiter-form-actions">
                      <button
                        type="button"
                        className="recruiter-secondary"
                        onClick={() => setActiveTab("jobs")}
                      >
                        Cancel
                      </button>
                      <button
                        className="recruiter-primary"
                        type="submit"
                        disabled={saving}
                      >
                        {saving ? "Submitting..." : "Submit for approval"}
                      </button>
                    </div>
                    <p className="recruiter-demo-note">
                      New listings require admin approval before appearing on the candidate Jobs page.
                    </p>
                  </form>
                </>
              )}

              {activeTab === "applicants" && (
                <>
                  <div className="recruiter-heading">
                    <div>
                      <span className="recruiter-eyebrow">CANDIDATE MANAGEMENT</span>
                      <h1>Applicants</h1>
                      <p>Review applications and update their status.</p>
                    </div>
                  </div>

                  <section className="recruiter-panel">
                    <input
                      className="recruiter-search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search by candidate ID, application ID or role..."
                    />

                    {filteredApplicants.map((application) => {
                      const job = jobs.find(
                        (item) => item.id === application.job_id
                      );

                      return (
                        <div className="recruiter-applicant-row" key={application.id}>
                          <div className="recruiter-applicant-avatar">
                            {String(application.candidate_id).charAt(0)}
                          </div>

                          <div className="recruiter-applicant-info">
                            <strong>Candidate #{application.candidate_id}</strong>
                            <span>Application #{application.id}</span>
                            <span>Applied for: {job?.title || `Job #${application.job_id}`}</span>
                            <small>Submitted: {formatDate(application.created_at)}</small>
                            {application.cover_letter && (
                              <small>Cover letter: {application.cover_letter}</small>
                            )}
                          </div>

                          <select
                            aria-label={`Update application ${application.id}`}
                            value={application.status}
                            disabled={updatingId === application.id}
                            onChange={(event) =>
                              updateStatus(application.id, event.target.value)
                            }
                          >
                            <option value="applied">Applied</option>
                            <option value="reviewing">Under Review</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="rejected">Rejected</option>
                            <option value="selected">Selected</option>
                          </select>
                        </div>
                      );
                    })}

                    {filteredApplicants.length === 0 && (
                      <p className="recruiter-empty">
                        No matching applications found.
                      </p>
                    )}
                  </section>
                </>
              )}
            </>
          )}

          <p className="recruiter-demo-note">
            Recruiter workspace data is retrieved from the CareerConnect AI backend.
          </p>
        </div>
      </main>
    </div>
  );
}
