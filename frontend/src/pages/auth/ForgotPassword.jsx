import { useState } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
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
          <span className="eyebrow">ACCOUNT RECOVERY</span>
          <h1>Forgot your password?</h1>
          <p>
            Enter your registered email address to request a
            password reset.
          </p>
        </div>

        {submitted ? (
          <div className="auth-heading">
            <h3>Request submitted</h3>
            <p>
              If this email belongs to an account, password
              reset instructions will be sent.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="resetEmail">Email Address</label>

            <input
              id="resetEmail"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />

            <button type="submit" className="auth-submit">
              Send Reset Link
            </button>
          </form>
        )}

        <div className="auth-switch">
          Remember your password?
          <Link to="/login"> Back to Login</Link>
        </div>
      </section>

      <p className="auth-footer">
        © 2026 CareerConnect AI. All rights reserved.
      </p>
    </main>
  );
}

export default ForgotPassword;
