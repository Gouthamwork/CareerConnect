import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { apiRequest, saveToken } from "../../api";
import "./Auth.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("candidate");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      saveToken(result.access_token);

      const user = await apiRequest("/auth/me");

      if (user.role !== role) {
        throw new Error(`This account is registered as ${user.role}. Please select the correct account type.`);
      }

      if (user.role === "candidate") navigate("/candidate/dashboard");
      else if (user.role === "recruiter") navigate("/recruiter");
      else if (user.role === "admin") navigate("/admin");
      else throw new Error("Unknown account role.");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-brand">
        <Link to="/" className="auth-logo">
          CareerConnect<span>AI.</span>
        </Link>
        <p>Build your future with confidence.</p>
      </div>

      <section className="auth-card">
        <div className="auth-heading">
          <span className="eyebrow">WELCOME BACK</span>
          <h1>Sign in to your account</h1>
          <p>Continue your journey towards your career goals.</p>
        </div>

        {location.state?.message && <p role="status">{location.state.message}</p>}
        {error && <p role="alert" className="password-mismatch">{error}</p>}

        <form onSubmit={handleLogin}>
          <label>Account Type</label>
          <div className="role-selector">
            <button type="button" className={role === "candidate" ? "role-active" : ""} onClick={() => setRole("candidate")}>
              Candidate
            </button>
            <button type="button" className={role === "recruiter" ? "role-active" : ""} onClick={() => setRole("recruiter")}>
              Recruiter
            </button>
          </div>

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email address"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <div className="auth-options">
            <label className="remember-option">
              <input type="checkbox" />
              Remember me
            </label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </div>
      </section>

      <p className="auth-footer">© 2026 CareerConnect AI. All rights reserved.</p>
    </main>
  );
}

export default Login;
