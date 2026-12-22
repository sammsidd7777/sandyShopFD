import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "../lib/api";
import { SplitText } from "./luxury/AnimatedText";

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
    <main className="lux-auth-split">
      <div className="lux-auth-visual" aria-hidden="true">
        <img src="/editorial/women.jpg" alt="" />
        <div className="lux-auth-visual-shade" />
        <div className="lux-auth-visual-copy">
          <Link className="lux-auth-brand-light" to="/">SANDY.</Link>
          <div>
            <span className="lux-eyebrow light">JOIN THE HOUSE</span>
            <p>Archive virtual try-on silhouettes, manage orders, and receive private collection invitations.</p>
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
          aria-labelledby="signup-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="lux-eyebrow">NEW CLIENT REGISTRATION</span>
          <SplitText text="Create Account" as="h1" trigger="mount" id="signup-title" className="lux-auth-title" />
          <p className="lux-auth-sub">Register to access your wardrobe archive and real-time deliveries.</p>

          <form className="lux-auth-form" onSubmit={signupHandler}>
            <div className="lux-field">
              <label htmlFor="signup-name">FULL NAME</label>
              <input id="signup-name" name="name" type="text" autoComplete="name" maxLength={100} placeholder="Your full name" required />
            </div>

            <div className="lux-field">
              <label htmlFor="signup-phone">TELEPHONE</label>
              <input id="signup-phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" required />
            </div>

            <div className="lux-field">
              <label htmlFor="signup-email">EMAIL ADDRESS</label>
              <input id="signup-email" type="email" name="email" autoComplete="email" placeholder="name@domain.com" required />
            </div>

            <div className="lux-field">
              <label htmlFor="signup-password">PASSWORD (MIN 8 CHARACTERS)</label>
              <div className="lux-password-wrap">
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
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            {error && <p className="lux-alert error compact" role="alert">{error}</p>}

            <button className="lux-btn-dark full" type="submit" disabled={submitting}>
              <span>{submitting ? "CREATING ACCOUNT…" : "CREATE ACCOUNT"}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          <p className="lux-auth-switch">
            Already registered? <Link to="/login">SIGN IN</Link>
          </p>
        </motion.section>

        <footer className="lux-auth-foot">BY CONTINUING YOU AGREE TO OUR TERMS &amp; PRIVACY POLICY</footer>
      </div>
    </main>
  );
};

export default SingUp;
