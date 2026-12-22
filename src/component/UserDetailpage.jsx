import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Myprofileside from "./Myprofileside";
import Header from "./Header";
import Footer from "./Footer";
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
        state: { message: "Password changed. Sign in with your new password." },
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
      <main className="profile">
        <Myprofileside />
        <section className="user-info">
          <div>
            <p className="eyebrow">Your account</p>
            <h1>Personal details</h1>
          </div>
          {error && <p className="error-state" role="alert">{error}</p>}
          {user ? (
            <dl className="profile-details">
              <div><dt>Name</dt><dd>{user.name}</dd></div>
              <div><dt>Email</dt><dd>{user.email}</dd></div>
              <div><dt>Phone</dt><dd>{user.phone}</dd></div>
            </dl>
          ) : !error ? <p className="loading-state">Loading your details…</p> : null}

          <form className="password-form" onSubmit={changePassword}>
            <h2>Change password</h2>
            <label htmlFor="currentPassword">Current password</label>
            <input id="currentPassword" type="password" name="currentPassword" autoComplete="current-password" required />
            <label htmlFor="newPassword">New password</label>
            <input id="newPassword" type="password" name="newPassword" minLength={12} autoComplete="new-password" required />
            <label htmlFor="confirmPassword">Confirm new password</label>
            <input id="confirmPassword" type="password" name="confirmPassword" minLength={12} autoComplete="new-password" required />
            {passwordError && <p className="error-state" role="alert">{passwordError}</p>}
            <button className="button-primary" type="submit" disabled={submitting}>
              {submitting ? "Updating…" : "Update password"}
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default UserDetailpage;
