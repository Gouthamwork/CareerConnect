import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../api";
import "./Auth.css";

function Register() {
  const [role, setRole] = useState("candidate");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getPasswordStrength = (value) => {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    if (value.length === 0) return "";
    if (score <= 2) return "Weak";
    if (score <= 4) return "Medium";
    return "Strong";
  };

  const passwordStrength = getPasswordStrength(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (role === "recruiter" && !companyName.trim()) {
      setError("Please enter your company name.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === "recruiter" ? { company_name: companyName.trim() } : {}),
      };

      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      navigate("/login", {
        state: { message: "Account created successfully. Please sign in." },
      });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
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
        <p>Your career journey starts here.</p>
      </div>

      <section className="auth-card">
        <div className="auth-heading">
          <span className="eyebrow">JOIN OUR PLATFORM</span>
          <h1>Create your account</h1>
          <p>Discover opportunities and build your professional future.</p>
        </div>

        {error && <p role="alert" className="password-mismatch">{error}</p>}

        <form onSubmit={handleRegister}>
          <label>Account Type</label>
          <div className="role-selector">
            <button type="button" className={role === "candidate" ? "role-active" : ""} onClick={() => setRole("candidate")}>
              Candidate
            </button>
            <button type="button" className={role === "recruiter" ? "role-active" : ""} onClick={() => setRole("recruiter")}>
              Recruiter
            </button>
          </div>

          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            type="text"
            placeholder="Enter your full name"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <label htmlFor="registerEmail">Email Address</label>
          <input
            id="registerEmail"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {role === "recruiter" && (
            <>
              <label htmlFor="companyName">Company Name</label>
              <input
                id="companyName"
                type="text"
                placeholder="Enter your company name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </>
          )}

          <label htmlFor="registerPassword">Password</label>
          <div className="password-field">
            <input
              id="registerPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength="8"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {password && (
            <div className="password-strength">
              <div className={`strength-label strength-${passwordStrength.toLowerCase()}`}>
                Password strength: {passwordStrength}
              </div>
            </div>
          )}

          <label htmlFor="confirmPassword">Confirm Password</label>
          <div className="password-field">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              autoComplete="new-password"
              minLength="8"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>

          {confirmPassword && (
            <p className={passwordsMatch ? "password-match" : "password-mismatch"}>
              {passwordsMatch ? "Passwords match!" : "Passwords do not match."}
            </p>
          )}

          <div className="auth-options">
            <label className="remember-option">
              <input type="checkbox" required />
              I agree to the Terms and Conditions
            </label>
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account?
          <Link to="/login"> Sign In</Link>
        </div>
      </section>

      <p className="auth-footer">© 2026 CareerConnect AI. All rights reserved.</p>
    </main>
  );
}

export default Register;
