
import "./App.css";
import { Routes, Route, Link, Navigate } from "react-router-dom";

import ResumeBuilder from "./pages/candidate/ResumeBuilder";
import JobMatcher from "./pages/candidate/JobMatcher";
import InterviewPrep from "./pages/candidate/InterviewPrep";
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";

import AdminDashboard from "./pages/admin/AdminDashboard";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";

import Jobs from "./pages/public/Jobs";
import Internships from "./pages/public/Internships";

import CandidateLayout from "./components/layout/CandidateLayout";
import Dashboard from "./pages/candidate/Dashboard";
import Profile from "./pages/candidate/Profile";
import Applications from "./pages/candidate/Applications";

function Home() {
  return (
    <div>
      <nav className="navbar">
        <div className="container navbar-container">
          <Link to="/" className="logo">CareerConnect<span>AI.</span></Link>

          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/jobs">Jobs</Link>
            <Link to="/internships">Internships</Link>
            <a href="#features">Features</a>
          </div>

          <div className="nav-actions">
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="container hero-content">
          <span className="hero-tag">YOUR CAREER STARTS HERE</span>
          <h1>Find the Right Job.<br />Build Your Future.</h1>
          <p className="hero-description">
            Discover jobs and internships, improve your resume, and prepare
            for interviews with AI-powered career tools.
          </p>

          <div className="search-box">
            <Link to="/jobs" className="btn btn-primary">
              Explore Opportunities →
            </Link>
            <Link to="/internships" className="btn btn-outline">
              Find Internships
            </Link>
          </div>

          <div className="hero-stats">
            <div><strong>Jobs</strong><span>Explore opportunities</span></div>
            <div><strong>Internships</strong><span>Start your career</span></div>
            <div><strong>AI Tools</strong><span>Prepare with confidence</span></div>
          </div>
        </div>
      </section>

      <section className="container" id="features">
        <div className="section-heading">
          <span className="hero-tag">CAREER DEVELOPMENT</span>
          <h2>Everything You Need to Grow</h2>
          <p>One platform for job discovery and career preparation.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">⌕</div>
            <h3>Job Opportunities</h3>
            <p>Explore opportunities and track your applications.</p>
            <Link to="/jobs">Explore Jobs →</Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">◇</div>
            <h3>Internships</h3>
            <p>Discover internships to gain practical experience.</p>
            <Link to="/internships">Explore Internships →</Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✧</div>
            <h3>AI Career Tools</h3>
            <p>Prepare your resume and improve your interview skills.</p>
            <Link to="/candidate/dashboard">Open Dashboard →</Link>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="section-heading">
          <span className="hero-tag">GET STARTED</span>
          <h2>Your Career Journey</h2>
        </div>

        <div className="steps-grid">
          <div><span className="step-number">01</span><h3>Create Your Profile</h3><p>Add your education and skills.</p></div>
          <div><span className="step-number">02</span><h3>Discover Opportunities</h3><p>Explore jobs and internships.</p></div>
          <div><span className="step-number">03</span><h3>Prepare and Apply</h3><p>Improve your resume and apply.</p></div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-content">
          <div>
            <Link to="/" className="logo">CareerConnect<span>AI.</span></Link>
            <p>Helping students take their next career step.</p>
          </div>
          <div className="footer-links">
            <Link to="/jobs">Jobs</Link>
            <Link to="/internships">Internships</Link>
            <Link to="/login">Login</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          © 2026 CareerConnect AI. Student project prototype.
        </div>
      </footer>
    </div>
  );
}

function ComingSoon({ title, description }) {
  return (
    <div className="dashboard-panel">
      <span className="dashboard-eyebrow">CAREERCONNECT AI TOOL</span>
      <h1>{title}</h1>
      <p>{description}</p>
      <p className="dashboard-demo-note">
        This feature is planned for the next development stage.
      </p>
      <Link to="/candidate/dashboard" className="dashboard-primary-button">
        ← Back to Dashboard
      </Link>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/internships" element={<Internships />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/candidate" element={<CandidateLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="applications" element={<Applications />} />
        <Route path="resume" element={<ResumeBuilder />} />

        /
       <Route path="job-matcher" element={<JobMatcher />} />

        /
        <Route
        path="interview-prep" element={<InterviewPrep />} />

        /
      </Route>
      <Route path="/recruiter" element={<RecruiterDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
