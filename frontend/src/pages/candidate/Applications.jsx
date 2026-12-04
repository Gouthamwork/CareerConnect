import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../../App.css";
import { apiRequest } from "../../api";

const statusLabels = {
  applied: "Applied",
  reviewing: "Under Review",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  selected: "Selected",
};

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Applications() {
  const [filter, setFilter] = useState("All");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadApplications() {
      try {
        setLoading(true);
        setError("");

        const records = await apiRequest("/applications/my");

        const enrichedRecords = await Promise.all(
          records.map(async (application) => {
            try {
              const job = await apiRequest(`/jobs/${application.job_id}`);

              return {
                ...application,
                role: job.title || "Untitled opportunity",
                location: job.location || "Location not specified",
                type: job.job_type || "Opportunity",
                recruiter: job.recruiter_id,
              };
            } catch {
              return {
                ...application,
                role: `Opportunity #${application.job_id}`,
                location: "Details unavailable",
                type: "Opportunity",
                recruiter: null,
              };
            }
          })
        );

        if (active) setApplications(enrichedRecords);
      } catch (err) {
        if (active) setError(err.message || "Unable to load applications.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadApplications();

    return () => {
      active = false;
    };
  }, []);

  const getStatusLabel = (status) => {
    const normalized = (status || "applied").toLowerCase();
    return statusLabels[normalized] || normalized;
  };

  const counts = useMemo(() => {
    const result = {
      All: applications.length,
      Applied: 0,
      "Under Review": 0,
      Shortlisted: 0,
      Rejected: 0,
      Selected: 0,
    };

    applications.forEach((application) => {
      const label = getStatusLabel(application.status);
      if (Object.prototype.hasOwnProperty.call(result, label)) {
        result[label] += 1;
      }
    });

    return result;
  }, [applications]);

  const filteredApplications =
    filter === "All"
      ? applications
      : applications.filter(
          (application) => getStatusLabel(application.status) === filter
        );

  return (
    <div className="candidate-applications-page">
      <div className="candidate-page-heading">
        <div>
          <span className="dashboard-eyebrow">APPLICATION TRACKER</span>
          <h1>My Applications</h1>
          <p>Track your job and internship application progress.</p>
        </div>

        <Link to="/jobs" className="dashboard-primary-button">
          + Find Opportunities
        </Link>
      </div>

      <div className="application-summary-grid">
        {Object.entries(counts).map(([status, count]) => (
          <article className="application-summary-card" key={status}>
            <span>{status}</span>
            <h2>{count.toString().padStart(2, "0")}</h2>
          </article>
        ))}
      </div>

      <section className="dashboard-panel applications-list-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Application History</h2>
            <p>Review your submitted applications and their statuses.</p>
          </div>
        </div>

        <div className="application-filter-tabs">
          {Object.keys(counts).map((status) => (
            <button
              type="button"
              key={status}
              className={filter === status ? "active" : ""}
              onClick={() => setFilter(status)}
            >
              {status}
              <span>{counts[status]}</span>
            </button>
          ))}
        </div>

        <div className="application-list">
          {loading ? (
            <div className="jobs-empty-state">
              <h3>Loading applications...</h3>
              <p>Please wait while we retrieve your application history.</p>
            </div>
          ) : error ? (
            <div className="jobs-empty-state">
              <h3>Could not load applications</h3>
              <p>{error}</p>
              <button
                type="button"
                className="dashboard-primary-button"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          ) : filteredApplications.length > 0 ? (
            filteredApplications.map((application) => {
              const status = getStatusLabel(application.status);

              return (
                <article className="application-item" key={application.id}>
                  <div className="application-company-icon">
                    {(application.role || "J").charAt(0).toUpperCase()}
                  </div>

                  <div className="application-item-info">
                    <h3>{application.role}</h3>
                    <p>
                      {application.recruiter
                        ? `Recruiter #${application.recruiter}`
                        : "Recruiter details unavailable"}
                    </p>

                    <div className="application-item-meta">
                      <span>📍 {application.location}</span>
                      <span>{application.type}</span>
                      <span>Applied: {formatDate(application.created_at)}</span>
                    </div>
                  </div>

                  <div className="application-item-status">
                    <span
                      className={`application-status ${status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {status}
                    </span>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="jobs-empty-state">
              <h3>
                {filter === "All"
                  ? "You haven't applied to any opportunities yet"
                  : "No applications found"}
              </h3>
              <p>
                {filter === "All"
                  ? "Explore jobs and internships to start building your application history."
                  : `There are no applications with the status "${filter}".`}
              </p>
              <Link to="/jobs" className="dashboard-primary-button">
                Explore Opportunities
              </Link>
            </div>
          )}
        </div>
      </section>

      <p className="dashboard-demo-note">
        Your application history and statuses are retrieved from the CareerConnect AI backend.
      </p>
    </div>
  );
}

export default Applications;
