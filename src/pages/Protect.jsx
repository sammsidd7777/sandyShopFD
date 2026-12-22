import { Link, Navigate, Outlet } from "react-router-dom";
import { useGetCurrentUserQuery } from "../store/adminApi";
import { isAdminUser } from "../lib/auth";

// Client-side convenience only. The backend enforces admin access on every admin API.
export default function Protect() {
  const { data: user, isLoading, error } = useGetCurrentUserQuery();
  if (isLoading) {
    return (
      <main className="admin-gate-page">
        <div className="admin-gate-card" role="status">
          <span className="lux-eyebrow light">SANDY. ATELIER CRM</span>
          <p>Verifying administrator credentials…</p>
        </div>
      </main>
    );
  }
  if (error) return <Navigate to="/login" replace />;
  if (!isAdminUser(user)) {
    return (
      <main className="admin-gate-page">
        <div className="admin-gate-card">
          <span className="lux-eyebrow light">RESTRICTED ACCESS</span>
          <h1>Administrator Portal</h1>
          <p>Your account does not have permission to access this workspace.</p>
          <Link to="/" className="lux-btn-light">RETURN TO STOREFRONT</Link>
        </div>
      </main>
    );
  }
  return <Outlet />;
}
