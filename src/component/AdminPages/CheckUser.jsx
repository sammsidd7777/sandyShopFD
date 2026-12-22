import { useEffect, useState } from "react";
import AdminPlane from "./AdminPlane";
import { apiRequest } from "../../lib/api";

const Checkuser = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const customers = users.filter((user) => user.userRole.includes("user"));

  useEffect(() => {
    let active = true;
    apiRequest("/user/all")
      .then(({ data }) => {
        if (active) setUsers(data.users);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <p className="eyebrow">Store operations</p>
        <h1>Customers</h1>
        {error && <p className="error-state" role="alert">{error}</p>}
        {loading && <p className="loading-state" role="status">Loading customers…</p>}
        {!loading && !error && customers.length === 0 && <p className="empty-state">No customers found.</p>}
        {!loading && customers.length > 0 && (
          <div className="admin-table-scroll">
            <table className="admin-data-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Dataset</th></tr>
              </thead>
              <tbody>
                {customers.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>{user.userRole.join(", ")}</td>
                    <td><span className={user.isDemo ? "demo-badge" : "live-badge"}>{user.isDemo ? "Demo" : "Live"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default Checkuser;
