import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { apiRequest } from "../lib/api";

const SingUp = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function signupHandler(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const userData = {
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      password: form.get("password"),
    };
    setSubmitting(true);
    setError("");
    try {
      await apiRequest("/user/signup", { method: "POST", body: userData });
      navigate("/");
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
        className="auth-card signup-card"
        aria-labelledby="signup-title"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <p className="eyebrow">Join Sandy Store</p>
        <h1 id="signup-title">Create your account</h1>
        <p className="auth-description">Save virtual try-on previews, track orders in real time, and unlock member offers.</p>

        <form className="auth-form" onSubmit={signupHandler}>
          <label htmlFor="signup-name">Full name</label>
          <div className="auth-input-wrap">
            <User size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              placeholder="Your full name"
              required
            />
          </div>

          <label htmlFor="signup-phone">Phone number</label>
          <div className="auth-input-wrap">
            <Phone size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              id="signup-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              required
            />
          </div>

          <label htmlFor="signup-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              id="signup-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <label htmlFor="signup-password">
            Password <span>At least 8 characters</span>
          </label>
          <div className="auth-password-field auth-input-wrap">
            <Lock size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              placeholder="Create a strong password"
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

          {error && (
            <p className="error-state" role="alert">
              {error}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
        <small className="auth-legal">By continuing, you agree to our Terms and Privacy Policy.</small>
      </motion.section>

      <footer className="auth-footer">Sandy Store · Everyday, elevated</footer>
    </main>
  );
};

export default SingUp;
