import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { apiRequest } from "../lib/api";
import { isAdminUser } from "../lib/auth";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function loginHandler(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError("");
    try {
      const { data } = await apiRequest("/user/login", {
        method: "POST",
        body: { email: form.get("email"), password: form.get("password") },
      });
      navigate(isAdminUser(data.user) ? "/admin/panel" : (location.state?.from || "/"), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page auth-refined">
      <div className="auth-topbar">
        <Link className="auth-brand" to="/">
          SANDY<span>.</span>
        </Link>
        <Link className="auth-back-link" to="/shop">
          Continue shopping <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <motion.section
        className="auth-card"
        aria-labelledby="login-title"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <p className="eyebrow">Welcome back</p>
        <h1 id="login-title">Sign in to your account</h1>
        <p className="auth-description">Access your orders, saved fits, wishlist, and personalized mood storefront.</p>

        {location.state?.message && (
          <p className="success-state" role="status">
            {location.state.message}
          </p>
        )}

        <form className="auth-form" onSubmit={loginHandler}>
          <label htmlFor="login-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <label htmlFor="login-password">Password</label>
          <div className="auth-password-field auth-input-wrap">
            <Lock size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <div className="auth-form-meta">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          {error && (
            <p className="error-state" role="alert">
              {error}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          New to Sandy Store? <Link to="/signup">Create an account</Link>
        </p>
        <small className="auth-legal">Protected by encrypted sessions · Terms &amp; Privacy Policy apply.</small>
      </motion.section>

      <footer className="auth-footer">Sandy Store · Everyday, elevated</footer>
    </main>
  );
};

export default Login;
