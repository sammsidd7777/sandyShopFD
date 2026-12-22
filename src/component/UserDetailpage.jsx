import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Myprofileside from "./Myprofileside";
import Header from "./Header";
import Footer from "./Footer";
import ScrollProgressHUD from "./luxury/ScrollProgressHUD";
import { SplitText } from "./luxury/AnimatedText";
import { apiRequest } from "../lib/api";

const UserDetailpage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/user/current")
      .then(({ data }) => {
        if (active) setUser(data.user);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const changePassword = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = form.get("currentPassword");
    const newPassword = form.get("newPassword");
    if (newPassword !== form.get("confirmPassword")) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    setSubmitting(true);
    setPasswordError("");
    try {
      await apiRequest("/user/current/password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      navigate("/login", {
        replace: true,
        state: { message: "Password updated. Sign in with your new credentials." },
      });
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />
      <ScrollProgressHUD />
      <main className="lux-inner-page">
        <div className="lux-section-wrap">
          <div className="lux-profile-layout">
            <Myprofileside />
            <section className="lux-profile-main">
              <div className="lux-inner-heading compact">
                <span className="lux-eyebrow">CLIENT PROFILE</span>
                <SplitText text="Personal Details" as="h1" trigger="mount" className="lux-shop-title" />
              </div>

              {error && <p className="lux-alert error" role="alert">{error}</p>}

              {user ? (
                <dl className="lux-profile-dl">
                  <div>
                    <dt>FULL NAME</dt>
                    <dd>{user.name}</dd>
                  </div>
                  <div>
                    <dt>EMAIL ADDRESS</dt>
                    <dd>{user.email}</dd>
                  </div>
                  <div>
                    <dt>TELEPHONE</dt>
                    <dd>{user.phone || "—"}</dd>
                  </div>
                </dl>
              ) : !error ? (
                <p className="lux-loading-state">LOADING CLIENT PROFILE…</p>
              ) : null}

              <form className="lux-profile-password-form" onSubmit={changePassword}>
                <h2>SECURITY &amp; PASSWORD</h2>
                <div className="lux-field">
                  <label htmlFor="currentPassword">CURRENT PASSWORD</label>
                  <input id="currentPassword" type="password" name="currentPassword" autoComplete="current-password" required />
                </div>
                <div className="lux-field">
                  <label htmlFor="newPassword">NEW PASSWORD (MIN 12 CHARACTERS)</label>
                  <input id="newPassword" type="password" name="newPassword" minLength={12} autoComplete="new-password" required />
                </div>
                <div className="lux-field">
                  <label htmlFor="confirmPassword">CONFIRM NEW PASSWORD</label>
                  <input id="confirmPassword" type="password" name="confirmPassword" minLength={12} autoComplete="new-password" required />
                </div>
                {passwordError && <p className="lux-alert error compact" role="alert">{passwordError}</p>}
                <button className="lux-btn-dark" type="submit" disabled={submitting}>
                  {submitting ? "UPDATING…" : "UPDATE PASSWORD"}
                </button>
              </form>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default UserDetailpage;
