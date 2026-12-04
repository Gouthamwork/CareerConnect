import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, getToken } from "../../api";
import "../../App.css";

function Jobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [activeLocation, setActiveLocation] = useState("");
  const [jobType, setJobType] = useState("All");
  const [experience, setExperience] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyingId, setApplyingId] = useState(null);
  const [appliedIds, setAppliedIds] = useState([]);
  const [messages, setMessages] = useState({});

  useEffect(() => {
    async function loadJobs() {
      try {
        const data = await apiRequest("/jobs/");
        setJobs(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Unable to load opportunities.");
      } finally {
        setLoading(false);
      }
    }

    async function loadMyApplications() {
      if (!getToken()) return;

      try {
        const data = await apiRequest("/applications/my");
        if (Array.isArray(data)) {
          setAppliedIds(data.map((application) => application.job_id));
        }
      } catch {
        // Application history will be checked again when the candidate applies.
      }
    }

    loadJobs();
    loadMyApplications();
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = activeSearch.toLowerCase().trim();
      const skills = (job.skills || "")
        .split(",")
        .map((skill) => skill.trim());

      const matchesSearch =
        !searchText ||
        (job.title || "").toLowerCase().includes(searchText) ||
        (job.description || "").toLowerCase().includes(searchText) ||
        skills.some((skill) => skill.toLowerCase().includes(searchText));

      const matchesLocation =
        !activeLocation ||
        (job.location || "")
          .toLowerCase()
          .includes(activeLocation.toLowerCase().trim());

      const matchesType =
        jobType === "All" ||
        (job.job_type || "").toLowerCase() === jobType.toLowerCase();

      const matchesExperience =
        experience === "All" ||
        (job.eligibility || "").toLowerCase().includes(experience.toLowerCase());

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType &&
        matchesExperience
      );
    });
  }, [jobs, activeSearch, activeLocation, jobType, experience]);

  function clearFilters() {
    setSearch("");
    setLocation("");
    setActiveSearch("");
    setActiveLocation("");
    setJobType("All");
    setExperience("All");
  }

  function formatDeadline(deadline) {
    if (!deadline) return "Not specified";

    const date = new Date(`${deadline}T00:00:00`);

    return Number.isNaN(date.getTime())
      ? deadline
      : date.toLocaleDateString("en-IN");
  }

  async function applyForJob(job) {
    if (!getToken()) {
      navigate("/login", {
        state: { message: "Please log in as a candidate to apply." },
      });
      return;
    }

    if (appliedIds.includes(job.id)) return;

    try {
      setApplyingId(job.id);
      setMessages((previous) => ({ ...previous, [job.id]: "" }));

      await apiRequest(`/applications/${job.id}`, {
        method: "POST",
        body: JSON.stringify({ cover_letter: "" }),
      });

      setAppliedIds((previous) => [...previous, job.id]);
      setMessages((previous) => ({
        ...previous,
        [job.id]: "Application submitted successfully!",
      }));
    } catch (err) {
      setMessages((previous) => ({
        ...previous,
        [job.id]: err.message || "Unable to submit your application.",
      }));
    } finally {
      setApplyingId(null);
    }
  }

  return (
    <div className="jobs-page">
      <header className="jobs-header">
        <nav className="jobs-nav">
          <Link to="/" className="jobs-logo">
            CareerConnect <span>AI</span>
          </Link>

          <div className="jobs-nav-links">
            <Link to="/">Home</Link>
            <Link to="/jobs" className="active">Find Opportunities</Link>
            <Link to="/login">Login</Link>
            <Link to="/register" className="jobs-nav-button">
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      <main className="jobs-main">
        <section className="jobs-intro">
          <span className="jobs-eyebrow">CAREER OPPORTUNITIES</span>
          <h1>Find the right opportunity for your future.</h1>
          <p>
            Explore jobs and internships, discover new skills, and take
            the next step in your career.
          </p>
        </section>

        <section className="jobs-search-panel">
          <div className="jobs-search-field">
            <label htmlFor="job-search">Job title, description or skill</label>
            <input
              id="job-search"
              type="text"
              placeholder="e.g. Python Developer, React..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="jobs-search-field">
            <label htmlFor="job-location">Location</label>
            <input
              id="job-location"
              type="text"
              placeholder="e.g. Hyderabad or Remote"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="jobs-search-button"
            onClick={() => {
              setActiveSearch(search.trim());
              setActiveLocation(location.trim());
            }}
          >
            Search Opportunities
          </button>
        </section>

        <div className="jobs-content">
          <aside className="jobs-filters">
            <div className="jobs-filter-heading">
              <h2>Filters</h2>
              <button type="button" onClick={clearFilters}>
                Clear all
              </button>
            </div>

            <div className="jobs-filter-group">
              <label htmlFor="job-type">Opportunity type</label>
              <select
                id="job-type"
                value={jobType}
                onChange={(event) => setJobType(event.target.value)}
              >
                <option value="All">All</option>
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Job">Job</option>
              </select>
            </div>

            <div className="jobs-filter-group">
              <label htmlFor="experience">Eligibility</label>
              <select
                id="experience"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
              >
                <option value="All">All</option>
                <option value="fresher">Fresher</option>
                <option value="student">Student</option>
                <option value="graduate">Graduate</option>
              </select>
            </div>
          </aside>

          <section className="jobs-results">
            <div className="jobs-results-heading">
              <div>
                <h2>Explore opportunities</h2>
                <p>{filteredJobs.length} opportunities found</p>
              </div>
            </div>

            {loading ? (
              <div className="jobs-empty-state">
                <h3>Loading opportunities...</h3>
                <p>Fetching approved jobs and internships.</p>
              </div>
            ) : error ? (
              <div className="jobs-empty-state">
                <h3>Unable to load opportunities</h3>
                <p>{error}</p>
                <button type="button" onClick={() => window.location.reload()}>
                  Try again
                </button>
              </div>
            ) : filteredJobs.length > 0 ? (
              <div className="jobs-list">
                {filteredJobs.map((job) => {
                  const skills = (job.skills || "")
                    .split(",")
                    .map((skill) => skill.trim())
                    .filter(Boolean);

                  const isInternship =
                    (job.job_type || "").toLowerCase() === "internship";

                  const alreadyApplied = appliedIds.includes(job.id);

                  return (
                    <article className="job-result-card" key={job.id}>
                      <div className="job-result-top">
                        <div>
                          <span className="job-company">
                            Recruiter #{job.recruiter_id}
                          </span>
                          <h3>{job.title}</h3>
                        </div>

                        <span
                          className={`job-type-badge ${
                            isInternship ? "internship" : ""
                          }`}
                        >
                          {job.job_type}
                        </span>
                      </div>

                      <p className="job-description">{job.description}</p>

                      <div className="job-details">
                        <span>📍 {job.location || "Location not specified"}</span>
                        <span>🎓 {job.eligibility || "Eligibility not specified"}</span>
                        <span>📅 Deadline: {formatDeadline(job.deadline)}</span>
                      </div>

                      {skills.length > 0 && (
                        <div className="job-skills">
                          {skills.map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      )}

                      <div className="job-result-footer">
                        <span>Listing #{job.id}</span>

                        <button
                          type="button"
                          className="job-apply-button"
                          disabled={alreadyApplied || applyingId === job.id}
                          onClick={() => applyForJob(job)}
                        >
                          {alreadyApplied
                            ? "Already Applied"
                            : applyingId === job.id
                              ? "Applying..."
                              : "Apply Now"}
                        </button>
                      </div>

                      {messages[job.id] && (
                        <p className="matcher-notice" role="status">
                          {messages[job.id]}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="jobs-empty-state">
                <h3>No opportunities found</h3>
                <p>
                  No approved jobs match your search. Try changing your filters.
                </p>
                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="jobs-footer">
        <p>© 2026 CareerConnect AI. Build your future with confidence.</p>
      </footer>
    </div>
  );
}

export default Jobs;
