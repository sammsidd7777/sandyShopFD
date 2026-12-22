/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from "react";
import AdminPlane from "./AdminPlane";
import { apiRequest } from "../../lib/api";

// Shared by "Appoint admin" and "Remove admin". mode is "grant" or "revoke".
const COPY = {
  grant: {
    title: "Appoint admin",
    confirmTitle: "Make this user an admin?",
    confirmText: "They will be able to manage products, users and orders.",
    button: "Make admin",
    role: "admin",
    filter: (user) => !user.userRole.includes("admin") && !user.userRole.includes("superadmin"),
  },
  revoke: {
    title: "Remove admin",
    confirmTitle: "Remove admin role from this user?",
    confirmText: "They will lose access to the admin area.",
    button: "Remove admin",
    role: "user",
    filter: (user) => user.userRole.includes("admin") && !user.userRole.includes("superadmin"),
  },
};

const RoleManager = ({ mode }) => {
  const copy = COPY[mode];
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await apiRequest("/user/all");
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const confirm = async () => {
    if (!pending) return;
    try {
      await apiRequest(`/user/${pending._id}/role`, { method: "PATCH", body: { role: copy.role } });
      setPending(null);
      await loadUsers();
    } catch (err) {
      setError(err.message);
      setPending(null);
    }
  };

  const eligible = users.filter(copy.filter);

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div><p className="eyebrow">People &amp; access</p><h1>{copy.title}</h1><p className="admin-subtitle">{copy.confirmText}</p></div>
        </div>
        {error && <p className="error-state" role="alert">{error}</p>}
        <section className="management-panel">
          <div className="management-heading-row"><h2>Eligible accounts</h2><button className="management-secondary-button" type="button" onClick={loadUsers}>Refresh</button></div>
          {eligible.length === 0 && !error && <p className="empty-state">No eligible accounts to show.</p>}
          {eligible.length > 0 && (
            <div className="dashboard-table-scroll">
              <table className="dashboard-table">
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Current role</th><th>Action</th></tr></thead>
                <tbody>{eligible.map((user) => (
                  <tr key={user._id}>
                    <td className="table-primary">{user.name}</td><td>{user.email}</td><td>{user.phone || "—"}</td><td>{user.userRole.join(", ")}</td>
                    <td><button className="order-view-button" type="button" onClick={() => setPending(user)}>{copy.button}</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
        {pending && (
          <div className="management-modal-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPending(null);
          }}>
            <section className="management-modal" role="dialog" aria-modal="true" aria-labelledby="role-confirm-title">
              <h2 id="role-confirm-title">{copy.confirmTitle}</h2><p>{copy.confirmText}</p>
              <div className="management-modal-actions">
                <button className="management-secondary-button" type="button" onClick={() => setPending(null)}>Cancel</button>
                <button className="button-primary" type="button" onClick={confirm}>{copy.button}</button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default RoleManager;
