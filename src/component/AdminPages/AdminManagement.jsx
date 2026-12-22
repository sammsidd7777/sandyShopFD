import { useEffect, useState } from "react";
import AdminPlane from "./AdminPlane";
import {
  useCreateAdminMutation,
  useDeleteAdminMutation,
  useGetAdminActivityQuery,
  useGetAdminsQuery,
  useGetCurrentUserQuery,
  useResetAdminPasswordMutation,
  useUpdateAdminMutation,
} from "../../store/adminApi";
import { isSuperadmin } from "../../lib/auth";

const ROLES = ["superadmin", "admin", "manager", "staff"];
const PERMISSIONS = [
  ["dashboard.read", "View dashboard"],
  ["users.read", "View customers"],
  ["users.write", "Manage customers"],
  ["admins.read", "View admin team"],
  ["admins.write", "Manage team accounts"],
  ["products.manage", "Manage products"],
  ["orders.manage", "Manage orders"],
];
const PAGE_SIZE = 10;

const errorMessage = (error) =>
  error?.data?.errors?.join(" ") || error?.data?.message || error?.error || "The request could not be completed.";

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
  : "Never";

const AdminManagement = () => {
  const { data: currentUser } = useGetCurrentUserQuery();
  const superadmin = isSuperadmin(currentUser);
  const effectivePermissions = currentUser?.effectivePermissions ?? [];
  const canManageTeam = superadmin || effectivePermissions.includes("admins.write");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editing, setEditing] = useState(null);
  const [resetting, setResetting] = useState(null);
  const [activityId, setActivityId] = useState("");
  const { data, isLoading, isError, error, refetch } = useGetAdminsQuery({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch,
    role,
    status,
    sortBy,
    sortOrder,
  });
  const {
    data: activity,
    isFetching: activityLoading,
    error: activityError,
  } = useGetAdminActivityQuery(activityId, { skip: !activityId });
  const [createAdmin, { isLoading: creating }] = useCreateAdminMutation();
  const [updateAdmin, { isLoading: updating }] = useUpdateAdminMutation();
  const [resetAdminPassword, { isLoading: resettingPassword }] = useResetAdminPasswordMutation();
  const [deleteAdmin, { isLoading: deleting }] = useDeleteAdminMutation();
  const accounts = data?.accounts ?? [];
  const pagination = data?.pagination;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const submitCreate = async (event) => {
    event.preventDefault();
    setFormError("");
    setFeedback("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await createAdmin({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        password: form.get("password"),
        role: form.get("role"),
        permissions: form.getAll("permissions"),
      }).unwrap();
      formElement.reset();
      setFeedback("Admin account created.");
      setPage(1);
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  const submitEdit = async (event) => {
    event.preventDefault();
    if (!editing) return;
    setFormError("");
    const form = new FormData(event.currentTarget);
    try {
      await updateAdmin({
        id: editing._id,
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        role: form.get("role"),
        status: form.get("status"),
        permissions: form.getAll("permissions"),
      }).unwrap();
      setEditing(null);
      setFeedback("Admin account updated.");
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  const submitPasswordReset = async (event) => {
    event.preventDefault();
    setFormError("");
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (password !== form.get("confirmPassword")) {
      setFormError("The passwords do not match.");
      return;
    }
    try {
      await resetAdminPassword({ id: resetting._id, password }).unwrap();
      setResetting(null);
      setFormError("");
      setFeedback("Password reset. Existing sessions for this account are invalidated.");
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  const confirmDelete = async (account) => {
    if (!window.confirm(`Delete admin account for ${account.name}? This cannot be undone.`)) return;
    setFormError("");
    try {
      await deleteAdmin(account._id).unwrap();
      setFeedback("Admin account deleted.");
      if (activityId === account._id) setActivityId("");
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <p className="eyebrow">People &amp; access</p>
        <h1>Admin management</h1>
        <p className="admin-subtitle">Create team accounts, assign permissions and review account activity.</p>
        {feedback && <p className="management-feedback" role="status">{feedback}</p>}
        {formError && <p className="error-state management-message" role="alert">{formError}</p>}

        {canManageTeam && (
          <section className="management-panel">
            <h2>Create admin account</h2>
            <form className="management-form" onSubmit={submitCreate}>
              <div className="management-form-grid">
                <label>Name<input name="name" autoComplete="name" maxLength="100" required /></label>
                <label>Email<input name="email" type="email" autoComplete="email" required /></label>
                <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
                <label>Temporary password<input name="password" type="password" autoComplete="new-password" minLength="12" required /></label>
                <label>Role
                  <select name="role" defaultValue="staff">
                    {(superadmin ? ROLES : ["manager", "staff"]).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>
              <fieldset className="management-permissions">
                <legend>Additional permissions</legend>
                {PERMISSIONS.map(([value, label]) => (
                  <label key={value}><input name="permissions" type="checkbox" value={value} />{label}</label>
                ))}
              </fieldset>
              <button className="button-primary" type="submit" disabled={creating}>
                {creating ? "Creating…" : "Create account"}
              </button>
            </form>
          </section>
        )}

        <section className="management-panel">
          <div className="management-heading-row">
            <h2>Team accounts</h2>
            <button type="button" className="button-secondary" onClick={refetch}>Refresh</button>
          </div>
          <div className="management-toolbar">
            <label>Search<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email or phone" /></label>
            <label>Role
              <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}>
                <option value="">All roles</option>
                {ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label>Status
              <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="blocked">Blocked</option>
              </select>
            </label>
            <label>Sort
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="createdAt">Date added</option>
                <option value="name">Name</option>
                <option value="email">Email</option>
                <option value="lastLoginAt">Last login</option>
              </select>
            </label>
            <button type="button" className="button-secondary" onClick={() => setSortOrder((value) => value === "asc" ? "desc" : "asc")}>
              {sortOrder === "asc" ? "Ascending" : "Descending"}
            </button>
          </div>
          {isLoading && <p className="loading-state" role="status">Loading team accounts…</p>}
          {isError && <p className="error-state" role="alert">{errorMessage(error)}</p>}
          {!isLoading && !isError && accounts.length === 0 && <p className="empty-state">No admin accounts match these filters.</p>}
          {!isLoading && !isError && accounts.length > 0 && (
            <div className="admin-table-scroll">
              <table className="admin-data-table management-table">
                <thead>
                  <tr><th>Admin</th><th>Role</th><th>Status</th><th>Last login</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {accounts.map((account) => {
                    const privileged = account.userRole.some((item) => ["admin", "superadmin"].includes(item));
                    const canEdit = canManageTeam && (superadmin || !privileged);
                    return (
                      <tr key={account._id}>
                        <td><strong>{account.name}</strong><small>{account.email}</small><small>{account.phone || "No phone added"}</small></td>
                        <td>{account.userRole.join(", ")}</td>
                        <td><span className={`status-badge status-${account.status}`}>{account.status}</span></td>
                        <td>{formatDate(account.lastLoginAt)}</td>
                        <td>
                          <div className="management-actions">
                            {canEdit && <button type="button" onClick={() => setEditing({
                              ...account,
                              permissions: account.effectivePermissions ?? account.permissions ?? [],
                            })}>Edit</button>}
                            <button type="button" onClick={() => setActivityId(activityId === account._id ? "" : account._id)}>Activity</button>
                            {canManageTeam && (superadmin || !privileged) && <button type="button" onClick={() => { setResetting(account); setFormError(""); }}>Reset password</button>}
                            {superadmin && <button type="button" className="danger-action" disabled={deleting} onClick={() => confirmDelete(account)}>Delete</button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {pagination?.pages > 1 && (
            <nav className="management-pagination" aria-label="Admin account pages">
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
              <span>Page {page} of {pagination.pages} · {pagination.total} accounts</span>
              <button type="button" disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button>
            </nav>
          )}
        </section>

        {activityId && (
          <section className="management-panel">
            <div className="management-heading-row">
              <h2>Account activity</h2>
              <button type="button" className="button-secondary" onClick={() => setActivityId("")}>Close</button>
            </div>
            {activityLoading && <p className="loading-state">Loading activity…</p>}
            {activityError && <p className="error-state" role="alert">{errorMessage(activityError)}</p>}
            {!activityLoading && !activity?.length && <p className="empty-state">No recorded activity for this account.</p>}
            {!!activity?.length && (
              <ul className="activity-list">
                {activity.map((entry) => (
                  <li key={entry._id}>
                    <strong>{entry.summary}</strong>
                    <span>{entry.actorId?.name || "Admin"} · {formatDate(entry.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>

      {editing && (
        <div className="management-modal-backdrop">
          <section className="management-modal" role="dialog" aria-modal="true" aria-labelledby="edit-admin-title">
            <div className="management-heading-row"><h2 id="edit-admin-title">Edit admin account</h2><button type="button" onClick={() => setEditing(null)}>Close</button></div>
            <form className="management-form" onSubmit={submitEdit}>
              <div className="management-form-grid">
                <label>Name<input name="name" defaultValue={editing.name} maxLength="100" required /></label>
                <label>Email<input name="email" type="email" defaultValue={editing.email} required /></label>
                <label>Phone<input name="phone" defaultValue={editing.phone} /></label>
                <label>Role
                  <select name="role" defaultValue={editing.userRole[0]}>
                    {(superadmin ? ROLES : ["manager", "staff"]).map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label>Status
                  <select name="status" defaultValue={editing.status}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </label>
              </div>
              <fieldset className="management-permissions">
                <legend>Permissions</legend>
                {PERMISSIONS.map(([value, label]) => (
                  <label key={value}>
                    <input
                      name="permissions"
                      type="checkbox"
                      value={value}
                      defaultChecked={editing.permissions.includes("*") || editing.permissions.includes(value)}
                    />
                    {label}
                  </label>
                ))}
              </fieldset>
              <div className="management-actions">
                <button className="button-primary" type="submit" disabled={updating}>{updating ? "Saving…" : "Save changes"}</button>
                <button className="button-secondary" type="button" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {resetting && (
        <div className="management-modal-backdrop">
          <section className="management-modal" role="dialog" aria-modal="true" aria-labelledby="reset-admin-title">
            <div className="management-heading-row"><h2 id="reset-admin-title">Reset password</h2><button type="button" onClick={() => setResetting(null)}>Close</button></div>
            <p className="admin-subtitle">Set a strong password for {resetting.email}. Existing sessions will be revoked.</p>
            <form className="management-form" onSubmit={submitPasswordReset}>
              <label>New password<input name="password" type="password" autoComplete="new-password" minLength="12" required /></label>
              <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength="12" required /></label>
              <div className="management-actions">
                <button className="button-primary" type="submit" disabled={resettingPassword}>{resettingPassword ? "Resetting…" : "Reset password"}</button>
                <button className="button-secondary" type="button" onClick={() => setResetting(null)}>Cancel</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;
