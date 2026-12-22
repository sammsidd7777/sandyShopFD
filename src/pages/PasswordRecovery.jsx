/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { apiRequest } from "../lib/api";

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
        setSuccess("Your password has been reset. You can now sign in.");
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
    <main className="auth-page">
      <div className="auth-topbar"><Link className="auth-brand" to="/">SANDY<span>.</span></Link><Link to="/login">Back to sign in</Link></div>
      <section className="auth-card" aria-labelledby="recovery-title">
        <p className="eyebrow">Account security</p>
        <h1 id="recovery-title">{reset ? "Choose a new password" : "Reset your password"}</h1>
        <p className="auth-description">{reset ? "Use a strong password you have not used before." : "We’ll email a secure, time-limited reset link if the account exists."}</p>
        {reset && !token && <p className="error-state" role="alert">This reset link is incomplete. Request a new one.</p>}
        <form className="auth-form" onSubmit={submit}>
          {!reset ? (
            <>
              <label htmlFor="recovery-email">Email address</label>
              <input id="recovery-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </>
          ) : (
            <>
              <label htmlFor="reset-password">New password <span>At least 12 characters, mixed case, number and symbol</span></label>
              <div className="auth-password-field">
                <input id="reset-password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={128} required />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
              <label htmlFor="reset-password-confirm">Confirm new password</label>
              <input id="reset-password-confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={12} maxLength={128} required />
            </>
          )}
          {error && <p className="error-state" role="alert">{error}</p>}
          {success && <p className="success-state" role="status">{success}</p>}
          <button className="auth-submit" type="submit" disabled={loading || (reset && !token)}>{loading ? "Please wait…" : reset ? "Update password" : "Send reset link"}</button>
        </form>
        {!reset && <p className="auth-switch">Remembered your password? <Link to="/login">Sign in</Link></p>}
      </section>
      <footer className="auth-footer">Sandy Store · Secure account recovery</footer>
    </main>
  );
};

export default PasswordRecovery;
