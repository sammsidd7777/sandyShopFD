import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "../lib/api";
import { isAdminUser } from "../lib/auth";
import { SplitText } from "./luxury/AnimatedText";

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
    <main className="lux-auth-split">
      <div className="lux-auth-visual" aria-hidden="true">
        <img src="/editorial/campaign.jpg" alt="" />
        <div className="lux-auth-visual-shade" />
        <div className="lux-auth-visual-copy">
          <Link className="lux-auth-brand-light" to="/">SANDY.</Link>
          <div>
            <span className="lux-eyebrow light">AUTUMN / WINTER — 2026</span>
            <p>Access private archive previews, order tracking, saved fits, and personal concierge.</p>
          </div>
        </div>
      </div>

      <div className="lux-auth-panel">
        <div className="lux-auth-topbar">
          <Link className="lux-auth-brand-mobile" to="/">SANDY.</Link>
          <Link className="lux-auth-back" to="/shop">
            CONTINUE BROWSING <ArrowRight size={13} />
          </Link>
        </div>

        <motion.section
          className="lux-auth-box"
          aria-labelledby="login-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="lux-eyebrow">CLIENT ACCESS</span>
          <SplitText text="Sign In" as="h1" trigger="mount" id="login-title" className="lux-auth-title" />
          <p className="lux-auth-sub">Enter your credentials to enter your personal SANDY account.</p>

          {location.state?.message && (
            <p className="lux-alert success compact" role="status">{location.state.message}</p>
          )}

          <form className="lux-auth-form" onSubmit={loginHandler}>
            <div className="lux-field">
              <label htmlFor="login-email">EMAIL ADDRESS</label>
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="name@domain.com"
                required
              />
            </div>

            <div className="lux-field">
              <label htmlFor="login-password">PASSWORD</label>
              <div className="lux-password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <div className="lux-auth-meta">
              <Link to="/forgot-password">FORGOT PASSWORD?</Link>
            </div>

            {error && <p className="lux-alert error compact" role="alert">{error}</p>}

            <button className="lux-btn-dark full" type="submit" disabled={submitting}>
              <span>{submitting ? "AUTHENTICATING…" : "SIGN IN"}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          <p className="lux-auth-switch">
            New to SANDY? <Link to="/signup">CREATE AN ACCOUNT</Link>
          </p>
        </motion.section>

        <footer className="lux-auth-foot">SANDY ATELIER · ENCRYPTED CLIENT SESSION</footer>
      </div>
    </main>
  );
};

export default Login;
