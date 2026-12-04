import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, getToken } from "../../api";
import "../../App.css";

function getCategory(job) {
  const text = `${job.title || ""} ${job.description || ""} ${job.skills || ""}`.toLowerCase();

  if (/machine learning|artificial intelligence|\bai\b|deep learning/.test(text)) return "AI & ML";
  if (/data science|data analyst|analytics|power bi/.test(text)) return "Data Science";
  if (/design|figma|ui\/ux|wireframe/.test(text)) return "Design";
  return "Development";
}

function formatDeadline(deadline) {
  if (!deadline) return "Not specified";
  const date = new Date(`${deadline}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? deadline
    : date.toLocaleDateString("en-IN");
}

function Internships() {
  const navigate = useNavigate();

  const [internships, setInternships] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("All");
  const [activeSearch, setActiveSearch] = useState("");
  const [activeLocation, setActiveLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [appliedIds, setAppliedIds] = useState([]);
  const [applyingId, setApplyingId] = useState(null);
  const [messages, setMessages] = useState({});

  useEffect(() => {
    async function loadInternships() {
      try {
        const data = await apiRequest("/jobs/");
        const approvedInternships = (Array.isArray(data) ? data : []).filter(
          (job) => (job.job_type || "").toLowerCase() === "internship"
        );
        setInternships(approvedInternships);
      } catch (err) {
        setError(err.message || "Unable to load internships.");
      } finally {
        setLoading(false);
      }
    }

    async function loadApplications() {
      if (!getToken()) return;

      try {
        const data = await apiRequest("/applications/my");
        if (Array.isArray(data)) {
          setAppliedIds(data.map((application) => application.job_id));
        }
      } catch {
        // Application history will be checked when the candidate applies.
      }
    }

    loadInternships();
    loadApplications();
  }, []);

  const filteredInternships = useMemo(() => {
    return internships.filter((item) => {
      const term = activeSearch.toLowerCase().trim();
      const skills = (item.skills || "")
        .split(",")
        .map((skill) => skill.trim());

      const matchesSearch =
        !term ||
        (item.title || "").toLowerCase().includes(term) ||
        (item.description || "").toLowerCase().includes(term) ||
        skills.some((skill) => skill.toLowerCase().includes(term));

      const matchesLocation =
        !activeLocation ||
        (item.location || "").toLowerCase().includes(activeLocation.toLowerCase().trim());

      const matchesCategory =
        category === "All" || getCategory(item) === category;

      return matchesSearch && matchesLocation && matchesCategory;
    });
  }, [internships, activeSearch, activeLocation, category]);

  function clearFilters() {
    setSearch("");
    setLocation("");
    setActiveSearch("");
    setActiveLocation("");
    setCategory("All");
  }

  async function applyForInternship(item) {
    if (!getToken()) {
      navigate("/login", {
        state: { message: "Please log in as a candidate to apply." },
      });
      return;
    }

    if (appliedIds.includes(item.id)) return;

    try {
      setApplyingId(item.id);
      setMessages((previous) => ({ ...previous, [item.id]: "" }));

      await apiRequest(`/applications/${item.id}`, {
        method: "POST",
        body: JSON.stringify({ cover_letter: "" }),
      });

      setAppliedIds((previous) => [...previous, item.id]);
      setMessages((previous) => ({
        ...previous,
        [item.id]: "Application submitted successfully!",
      }));
    } catch (err) {
      setMessages((previous) => ({
        ...previous,
        [item.id]: err.message || "Unable to submit your application.",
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
            <Link to="/jobs">Jobs</Link>
            <Link to="/internships" className="active">Internships</Link>
            <Link to="/login">Login</Link>
            <Link to="/register" className="jobs-nav-button">Get Started</Link>
          </div>
        </nav>
      </header>

      <main className="jobs-main">
        <section className="jobs-intro">
          <span className="jobs-eyebrow">START YOUR PROFESSIONAL JOURNEY</span>
          <h1>Discover internships. Gain real-world experience.</h1>
          <p>
            Find opportunities to learn, work on projects and develop
            industry-ready skills.
          </p>
        </section>

        <section className="jobs-search-panel">
          <div className="jobs-search-field">
            <label htmlFor="internship-search">Internship or skill</label>
            <input
              id="internship-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Python, React, Data Analyst..."
            />
          </div>

          <div className="jobs-search-field">
            <label htmlFor="internship-location">Location</label>
            <input
              id="internship-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Remote, Hyderabad..."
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
            Search Internships
          </button>
        </section>

        <div className="jobs-content">
          <aside className="jobs-filters">
            <div className="jobs-filter-heading">
              <h2>Filters</h2>
              <button type="button" onClick={clearFilters}>Clear all</button>
            </div>

            <div className="jobs-filter-group">
              <label htmlFor="internship-category">Category</label>
              <select
                id="internship-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="All">All</option>
                <option value="Development">Development</option>
                <option value="AI & ML">AI &amp; ML</option>
                <option value="Data Science">Data Science</option>
                <option value="Design">Design</option>
              </select>
            </div>
          </aside>

          <section className="jobs-results">
            <div className="jobs-results-heading">
              <div>
                <h2>Available internships</h2>
                <p>{filteredInternships.length} opportunities found</p>
              </div>
            </div>

            {loading ? (
              <div className="jobs-empty-state">
                <h3>Loading internships...</h3>
                <p>Fetching approved internships from CareerConnect AI.</p>
              </div>
            ) : error ? (
              <div className="jobs-empty-state">
                <h3>Unable to load internships</h3>
                <p>{error}</p>
                <button type="button" onClick={() => window.location.reload()}>
                  Try again
                </button>
              </div>
            ) : filteredInternships.length > 0 ? (
              <div className="jobs-list">
                {filteredInternships.map((item) => {
                  const skills = (item.skills || "")
                    .split(",")
                    .map((skill) => skill.trim())
                    .filter(Boolean);

                  const alreadyApplied = appliedIds.includes(item.id);

                  return (
                    <article className="job-result-card" key={item.id}>
                      <div className="job-result-top">
                        <div>
                          <span className="job-company">
                            Recruiter #{item.recruiter_id}
                          </span>
                          <h3>{item.title}</h3>
                        </div>
                        <span className="job-type-badge internship">
                          Internship
                        </span>
                      </div>

                      <p className="job-description">{item.description}</p>

                      <div className="job-details">
                        <span>📍 {item.location || "Location not specified"}</span>
                        <span>🎓 {item.eligibility || "Eligibility not specified"}</span>
                        <span>📅 Deadline: {formatDeadline(item.deadline)}</span>
                      </div>

                      {skills.length > 0 && (
                        <div className="job-skills">
                          {skills.map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      )}

                      <div className="job-result-footer">
                        <span>{getCategory(item)}</span>
                        <button
                          type="button"
                          className="job-apply-button"
                          disabled={alreadyApplied || applyingId === item.id}
                          onClick={() => applyForInternship(item)}
                        >
                          {alreadyApplied
                            ? "Already Applied"
                            : applyingId === item.id
                              ? "Applying..."
                              : "Apply Now"}
                        </button>
                      </div>

                      {messages[item.id] && (
                        <p className="matcher-notice" role="status">
                          {messages[item.id]}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="jobs-empty-state">
                <h3>No internships found</h3>
                <p>
                  No approved internships match your search.
                  Try changing your filters.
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

export default Internships;
