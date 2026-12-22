/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "../lib/api";
import { SplitText } from "../component/luxury/AnimatedText";

const PasswordRecovery = ({ reset = false }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = reset ? searchParams.get("token") || "" : "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (reset && password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      if (reset) {
        await apiRequest("/user/password/reset", { method: "POST", body: { token, newPassword: password } });
        setSuccess("Your password has been reset. Redirecting to sign in…");
        window.setTimeout(() => navigate("/login", { replace: true }), 1200);
      } else {
        const { message } = await apiRequest("/user/password/forgot", { method: "POST", body: { email } });
        setSuccess(message);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="lux-auth-split">
      <div className="lux-auth-visual" aria-hidden="true">
        <img src="/editorial/men.jpg" alt="" />
        <div className="lux-auth-visual-shade" />
        <div className="lux-auth-visual-copy">
          <Link className="lux-auth-brand-light" to="/">SANDY.</Link>
          <div>
            <span className="lux-eyebrow light">ACCOUNT SECURITY</span>
            <p>Time-limited encrypted recovery protecting your client archive and order records.</p>
          </div>
        </div>
      </div>

      <div className="lux-auth-panel">
        <div className="lux-auth-topbar">
          <Link className="lux-auth-brand-mobile" to="/">SANDY.</Link>
          <Link className="lux-auth-back" to="/login">
            <ArrowLeft size={13} /> BACK TO SIGN IN
          </Link>
        </div>

        <section className="lux-auth-box" aria-labelledby="recovery-title">
          <span className="lux-eyebrow">ACCOUNT RECOVERY</span>
          <SplitText
            text={reset ? "Choose New Password" : "Reset Password"}
            as="h1"
            trigger="mount"
            id="recovery-title"
            className="lux-auth-title"
          />
          <p className="lux-auth-sub">
            {reset
              ? "Select a strong password you have not used previously."
              : "We will send a secure, time-limited recovery link if an account exists."}
          </p>

          {reset && !token && (
            <p className="lux-alert error compact" role="alert">
              This reset link is incomplete. Please request a new one.
            </p>
          )}

          <form className="lux-auth-form" onSubmit={submit}>
            {!reset ? (
              <div className="lux-field">
                <label htmlFor="recovery-email">EMAIL ADDRESS</label>
                <input
                  id="recovery-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@domain.com"
                  required
                />
              </div>
            ) : (
              <>
                <div className="lux-field">
                  <label htmlFor="reset-password">NEW PASSWORD (MIN 12 CHARACTERS)</label>
                  <div className="lux-password-wrap">
                    <input
                      id="reset-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      minLength={12}
                      maxLength={128}
                      required
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((value) => !value)}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="lux-field">
                  <label htmlFor="reset-password-confirm">CONFIRM NEW PASSWORD</label>
                  <input
                    id="reset-password-confirm"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    minLength={12}
                    maxLength={128}
                    required
                  />
                </div>
              </>
            )}

            {error && <p className="lux-alert error compact" role="alert">{error}</p>}
            {success && <p className="lux-alert success compact" role="status">{success}</p>}

            <button className="lux-btn-dark full" type="submit" disabled={loading || (reset && !token)}>
              <span>{loading ? "PLEASE WAIT…" : reset ? "UPDATE PASSWORD" : "SEND RESET LINK"}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          {!reset && (
            <p className="lux-auth-switch">
              Remembered your password? <Link to="/login">SIGN IN</Link>
            </p>
          )}
        </section>

        <footer className="lux-auth-foot">SANDY ATELIER · SECURE ACCOUNT RECOVERY</footer>
      </div>
    </main>
  );
};

export default PasswordRecovery;
