
import { Link } from "react-router-dom";
import "../../App.css";

const statistics = [
  { label: "Applications Sent", value: "12", icon: "📨", detail: "Across jobs and internships" },
  { label: "Profile Views", value: "28", icon: "👁️", detail: "Demo statistics" },
  { label: "Shortlisted", value: "03", icon: "⭐", detail: "Awaiting further updates" },
  { label: "Saved Jobs", value: "08", icon: "🔖", detail: "Opportunities saved" },
];

const recentApplications = [
  {
    company: "TechNova Solutions",
    role: "Frontend Developer Intern",
    date: "25 Nov 2026",
    status: "Under Review",
  },
  {
    company: "DataSphere",
    role: "Data Analyst Intern",
    date: "23 Nov 2026",
    status: "Applied",
  },
  {
    company: "CodeCraft Technologies",
    role: "Python Developer",
    date: "20 Nov 2026",
    status: "Shortlisted",
  },
];

const recommendedJobs = [
  {
    title: "Junior Python Developer",
    company: "Innovation Technologies",
    location: "Remote",
    type: "Full-time",
    match: "85%",
  },
  {
    title: "React Developer Intern",
    company: "Digital Solutions",
    location: "Hyderabad",
    type: "Internship",
    match: "78%",
  },
  {
    title: "Data Analyst Intern",
    company: "Analytics Hub",
    location: "Bengaluru",
    type: "Internship",
    match: "72%",
  },
];

function Dashboard() {
  const profileCompletion = 65;

  return (
    <div className="candidate-dashboard">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">YOUR CAREER OVERVIEW</span>
          <h1>Good to see you again! 👋</h1>
          <p>
            Keep building your profile, explore opportunities and move
            closer to your career goals.
          </p>
        </div>

        <Link to="/candidate/profile" className="dashboard-primary-button">
          Complete Your Profile
        </Link>
      </section>

      <section className="dashboard-stats">
        {statistics.map((stat) => (
          <article className="dashboard-stat-card" key={stat.label}>
            <div className="dashboard-stat-top">
              <span>{stat.label}</span>
              <span className="dashboard-stat-icon">{stat.icon}</span>
            </div>
            <h2>{stat.value}</h2>
            <p>{stat.detail}</p>
          </article>
        ))}
      </section>

      <div className="dashboard-main-grid">
        <section className="dashboard-panel profile-progress-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Profile completion</h2>
              <p>Make your profile stronger for recruiters.</p>
            </div>
            <span className="dashboard-progress-value">
              {profileCompletion}%
            </span>
          </div>

          <div className="dashboard-progress-track">
            <div
              className="dashboard-progress-fill"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>

          <div className="dashboard-checklist">
            <p><span>✓</span> Basic information</p>
            <p><span>✓</span> Contact information</p>
            <p><span>○</span> Education details</p>
            <p><span>○</span> Technical skills</p>
            <p><span>○</span> Upload your resume</p>
          </div>

          <Link to="/candidate/profile" className="dashboard-text-link">
            Complete profile →
          </Link>
        </section>

        <section className="dashboard-panel career-tip-panel">
          <span className="dashboard-tip-icon">💡</span>
          <span className="dashboard-eyebrow">CAREER TIP</span>
          <h2>Make your profile stand out</h2>
          <p>
            Add your technical skills, academic projects and practical
            experience. A complete and truthful profile helps recruiters
            understand your strengths.
          </p>
          <Link to="/candidate/profile" className="dashboard-text-link">
            Improve my profile →
          </Link>
        </section>
      </div>

      <section className="dashboard-panel dashboard-applications-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Recent applications</h2>
            <p>Keep track of your application activity.</p>
          </div>
          <Link to="/candidate/applications" className="dashboard-text-link">
            View all →
          </Link>
        </div>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Position</th>
                <th>Applied on</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentApplications.map((application) => (
                <tr key={`${application.company}-${application.role}`}>
                  <td>{application.company}</td>
                  <td>{application.role}</td>
                  <td>{application.date}</td>
                  <td>
                    <span
                      className={`application-status ${application.status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {application.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-panel recommended-panel">
        <div className="dashboard-panel-heading">
          <div>
            <span className="dashboard-eyebrow">OPPORTUNITIES FOR YOU</span>
            <h2>Recommended opportunities</h2>
            <p>Explore roles that may match your interests.</p>
          </div>
          <Link to="/jobs" className="dashboard-text-link">
            Explore all →
          </Link>
        </div>

        <div className="recommended-grid">
          {recommendedJobs.map((job) => (
            <article className="recommended-job-card" key={job.title}>
              <div className="recommended-job-top">
                <span className="recommended-job-icon">💼</span>
                <span className="recommended-match">
                  {job.match} demo match
                </span>
              </div>

              <h3>{job.title}</h3>
              <p>{job.company}</p>

              <div className="recommended-job-details">
                <span>📍 {job.location}</span>
                <span>{job.type}</span>
              </div>

              <Link to="/jobs" className="recommended-job-link">
                View opportunities →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-panel dashboard-tools-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>AI career tools</h2>
            <p>Use these tools to prepare for your next opportunity.</p>
          </div>
        </div>

        <div className="dashboard-tools-grid">
          <Link to="/candidate/resume" className="dashboard-tool-card">
            <span>📄</span>
            <div>
              <h3>AI Resume Analysis</h3>
              <p>Review your resume and identify areas to improve.</p>
            </div>
            <b>→</b>
          </Link>

          <Link to="/candidate/job-matcher" className="dashboard-tool-card">
            <span>🎯</span>
            <div>
              <h3>AI Job Matcher & HR Outreach</h3>
              <p>Discover suitable roles and prepare application emails.</p>
            </div>
            <b>→</b>
          </Link>

          <Link to="/candidate/interview-prep" className="dashboard-tool-card">
            <span>🧠</span>
            <div>
              <h3>Interview Preparation</h3>
              <p>Practice technical and HR interview questions.</p>
            </div>
            <b>→</b>
          </Link>
        </div>
      </section>

      <p className="dashboard-demo-note">
        Note: Dashboard statistics, applications and recommendations are
        demonstration data. They will be replaced with your real account
        information after backend integration.
      </p>
    </div>
  );
}

export default Dashboard;
