
import { NavLink, Link, Outlet } from "react-router-dom";
import "../../App.css";
import "../../pages/candidate/Candidate.css";

const menuItems = [
  { label: "Dashboard", path: "/candidate/dashboard", icon: "▦" },
  { label: "My Profile", path: "/candidate/profile", icon: "♙" },
  { label: "Applications", path: "/candidate/applications", icon: "▤" },
  { label: "Find Jobs", path: "/jobs", icon: "⌕" },
  { label: "Internships", path: "/internships", icon: "◇" },
];

const aiItems = [
  { label: "AI Resume Builder", path: "/candidate/resume", icon: "✎" },
  { label: "AI Job Matcher", path: "/candidate/job-matcher", icon: "✧" },
  { label: "Interview Preparation", path: "/candidate/interview-prep", icon: "◎" },
];

function CandidateLayout() {
  return (
    <div className="candidate-layout">
      <aside className="candidate-sidebar">
        <Link to="/" className="candidate-brand">
          CareerConnect<span>AI.</span>
        </Link>

        <div className="candidate-user">
          <div className="candidate-avatar">G</div>
          <div>
            <h3>Candidate</h3>
            <p>Job Seeker Account</p>
          </div>
        </div>

        <p className="candidate-menu-heading">MAIN MENU</p>

        <nav className="candidate-navigation">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `candidate-nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="candidate-nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <p className="candidate-menu-heading">AI CAREER TOOLS</p>

        <nav className="candidate-navigation">
          {aiItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `candidate-nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="candidate-nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="candidate-sidebar-bottom">
          <Link to="/">← Back to Website</Link>
          <Link to="/login">Sign Out</Link>
        </div>
      </aside>

      <div className="candidate-main">
        <header className="candidate-topbar">
          <div>
            <p className="candidate-topbar-label">CANDIDATE PORTAL</p>
            <h2>Career Development Dashboard</h2>
          </div>

          <div className="candidate-topbar-actions">
            <button
              type="button"
              className="candidate-notification"
              aria-label="Notifications"
            >
              ♧
            </button>
            <div className="candidate-topbar-user">
              <div className="candidate-avatar small">G</div>
              <span>Candidate</span>
            </div>
          </div>
        </header>

        <main className="candidate-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default CandidateLayout;
