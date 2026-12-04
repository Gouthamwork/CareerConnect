import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, logout } from "../../api";
import "./Admin.css";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [recruiters, setRecruiters] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [userData, jobData, recruiterData] = await Promise.all([
        apiRequest("/admin/users"),
        apiRequest("/admin/jobs/pending"),
        apiRequest("/admin/recruiters/pending"),
      ]);

      setUsers(Array.isArray(userData) ? userData : []);
      setListings(Array.isArray(jobData) ? jobData : []);
      setRecruiters(Array.isArray(recruiterData) ? recruiterData : []);
    } catch (err) {
      setError(err.message || "Unable to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const candidates = users.filter((user) => user.role === "candidate");
  const recruiterUsers = users.filter((user) => user.role === "recruiter");

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return users.filter((user) =>
      `${user.name} ${user.email} ${user.role}`
        .toLowerCase()
        .includes(query)
    );
  }, [users, search]);

  async function moderateJob(jobId, status) {
    try {
      setUpdating(`job-${jobId}`);
      setError("");
      setMessage("");

      await apiRequest(
        `/admin/jobs/${jobId}/status?status=${status}`,
        { method: "PATCH" }
      );

      setListings((previous) =>
        previous.filter((job) => job.id !== jobId)
      );

      setMessage(
        status === "approved"
          ? "Job approved successfully. It is now available to candidates."
          : "Job rejected successfully."
      );
    } catch (err) {
      setError(err.message || "Unable to update job status.");
    } finally {
      setUpdating("");
    }
  }

  async function verifyRecruiter(recruiterId, status) {
    try {
      setUpdating(`recruiter-${recruiterId}`);
      setError("");
      setMessage("");

      await apiRequest(
        `/admin/recruiters/${recruiterId}/verification?status=${status}`,
        { method: "PATCH" }
      );

      setRecruiters((previous) =>
        previous.filter((recruiter) => recruiter.id !== recruiterId)
      );

      setMessage(
        status === "verified"
          ? "Recruiter verified successfully."
          : "Recruiter verification rejected."
      );
    } catch (err) {
      setError(err.message || "Unable to update recruiter verification.");
    } finally {
      setUpdating("");
    }
  }

  function signOut() {
    logout();
    navigate("/login");
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          Career<span>Connect</span>
          <small>ADMIN CONTROL</small>
        </Link>

        <p className="admin-menu-label">ADMIN MENU</p>

        {[
          ["overview", "▦", "Overview"],
          ["users", "♙", "User Management"],
          ["recruiters", "✓", "Recruiter Verification"],
          ["listings", "▤", "Job Moderation"],
        ].map(([id, icon, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setSearch("");
              setMessage("");
              setError("");
            }}
            className={`admin-nav ${tab === id ? "active" : ""}`}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}

        <div className="admin-side-bottom">
          <Link to="/">← Back to website</Link>
          <button type="button" onClick={signOut}>Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>CAREERCONNECT</span>
            <strong>Administration</strong>
          </div>
          <div className="admin-account">
            <b>A</b> Administrator
          </div>
        </header>

        <div className="admin-content">
          {message && (
            <div className="admin-message" role="status">{message}</div>
          )}

          {error && (
            <div className="admin-message" role="alert">{error}</div>
          )}

          {loading ? (
            <section className="admin-panel">
              <h2>Loading administration data...</h2>
              <p>Please wait while we retrieve platform records.</p>
            </section>
          ) : (
            <>
              {tab === "overview" && (
                <>
                  <div className="admin-heading">
                    <div>
                      <span>PLATFORM MANAGEMENT</span>
                      <h1>Admin Dashboard</h1>
                      <p>Monitor users, recruiters and platform opportunities.</p>
                    </div>
                    <button
                      className="admin-search"
                      type="button"
                      onClick={loadDashboard}
                    >
                      Refresh data
                    </button>
                  </div>

                  <div className="admin-stats">
                    <article>
                      <span>Total users</span>
                      <strong>{users.length}</strong>
                      <small>Registered accounts</small>
                    </article>
                    <article>
                      <span>Candidates</span>
                      <strong>{candidates.length}</strong>
                      <small>Candidate accounts</small>
                    </article>
                    <article>
                      <span>Recruiters</span>
                      <strong>{recruiterUsers.length}</strong>
                      <small>Registered recruiter accounts</small>
                    </article>
                    <article>
                      <span>Pending listings</span>
                      <strong>{listings.length}</strong>
                      <small>Awaiting moderation</small>
                    </article>
                  </div>

                  <section className="admin-panel">
                    <h2>Platform activity</h2>
                    <p>Review pending actions to keep the platform reliable.</p>

                    <div className="admin-action-row">
                      <div>
                        <b>Recruiter verification</b>
                        <small>{recruiters.length} recruiter accounts awaiting verification.</small>
                      </div>
                      <button onClick={() => setTab("recruiters")}>
                        Review recruiters →
                      </button>
                    </div>

                    <div className="admin-action-row">
                      <div>
                        <b>Opportunity moderation</b>
                        <small>{listings.length} job and internship listings awaiting approval.</small>
                      </div>
                      <button onClick={() => setTab("listings")}>
                        Review listings →
                      </button>
                    </div>
                  </section>
                </>
              )}

              {tab === "users" && (
                <>
                  <div className="admin-heading">
                    <div>
                      <span>ACCOUNT CONTROL</span>
                      <h1>User Management</h1>
                      <p>View registered platform accounts.</p>
                    </div>
                  </div>

                  <section className="admin-panel">
                    <input
                      className="admin-search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search name, email or role..."
                    />

                    {filteredUsers.map((user) => (
                      <div className="admin-table-row" key={user.id}>
                        <div className="admin-user-avatar">
                          {(user.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="admin-user-info">
                          <b>{user.name}</b>
                          <small>{user.email}</small>
                        </div>
                        <span className="admin-role">{user.role}</span>
                        <span className={`admin-pill ${user.is_active ? "active" : "suspended"}`}>
                          {user.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    ))}

                    {filteredUsers.length === 0 && <p>No users found.</p>}
                  </section>
                </>
              )}

              {tab === "recruiters" && (
                <>
                  <div className="admin-heading">
                    <div>
                      <span>TRUST & SAFETY</span>
                      <h1>Recruiter Verification</h1>
                      <p>Review recruiter accounts awaiting verification.</p>
                    </div>
                  </div>

                  <section className="admin-panel">
                    {recruiters.map((recruiter) => (
                      <div className="admin-table-row" key={recruiter.id}>
                        <div className="admin-user-avatar">
                          {(recruiter.company_name || "R").charAt(0).toUpperCase()}
                        </div>

                        <div className="admin-user-info">
                          <b>{recruiter.company_name}</b>
                          <small>Recruiter account #{recruiter.user_id}</small>
                          <small>{recruiter.website || "Website not provided"}</small>
                        </div>

                        <span className="admin-pill pending">Pending</span>

                        <div>
                          <button
                            type="button"
                            className="admin-approve-button"
                            disabled={updating === `recruiter-${recruiter.id}`}
                            onClick={() => verifyRecruiter(recruiter.id, "verified")}
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            className="admin-reject-button"
                            disabled={updating === `recruiter-${recruiter.id}`}
                            onClick={() => verifyRecruiter(recruiter.id, "rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}

                    {recruiters.length === 0 && (
                      <p>No recruiters are currently awaiting verification.</p>
                    )}
                  </section>
                </>
              )}

              {tab === "listings" && (
                <>
                  <div className="admin-heading">
                    <div>
                      <span>CONTENT MODERATION</span>
                      <h1>Job Moderation</h1>
                      <p>Review job and internship listings before publication.</p>
                    </div>
                  </div>

                  <section className="admin-panel">
                    {listings.map((job) => (
                      <div className="admin-listing-row" key={job.id}>
                        <div>
                          <b>{job.title}</b>
                          <small>
                            {job.job_type} · {job.location} · Recruiter #{job.recruiter_id}
                          </small>
                          <small>{job.description}</small>
                        </div>

                        <span className="admin-pill pending">Pending</span>

                        <div>
                          <button
                            type="button"
                            className="admin-approve-button"
                            disabled={updating === `job-${job.id}`}
                            onClick={() => moderateJob(job.id, "approved")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="admin-reject-button"
                            disabled={updating === `job-${job.id}`}
                            onClick={() => moderateJob(job.id, "rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}

                    {listings.length === 0 && (
                      <p>No job listings are currently awaiting moderation.</p>
                    )}
                  </section>
                </>
              )}
            </>
          )}

          <p className="admin-demo-note">
            Admin data is retrieved from the backend. User management is currently read-only; recruiter verification and job moderation are connected to their respective API endpoints.
          </p>
        </div>
      </main>
    </div>
  );
}
