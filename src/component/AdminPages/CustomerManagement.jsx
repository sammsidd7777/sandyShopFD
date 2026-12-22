import { useEffect, useState } from "react";
import AdminPlane from "./AdminPlane";
import {
  useDeleteCustomerMutation,
  useGetCurrentUserQuery,
  useGetCustomerQuery,
  useGetCustomersQuery,
  useResetCustomerPasswordMutation,
  useUpdateCustomerMutation,
} from "../../store/adminApi";
import { isSuperadmin } from "../../lib/auth";

const PAGE_SIZE = 10;

const errorMessage = (error) =>
  error?.data?.errors?.join(" ") || error?.data?.message || error?.error || "The request could not be completed.";

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
  : "—";

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value ?? 0);

const CustomerManagement = () => {
  const { data: currentUser } = useGetCurrentUserQuery();
  const superadmin = isSuperadmin(currentUser);
  const canManageCustomers = superadmin || currentUser?.effectivePermissions?.includes("users.write");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedId, setSelectedId] = useState("");
  const [editing, setEditing] = useState(null);
  const [resetting, setResetting] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");
  const { data, isLoading, isError, error, refetch } = useGetCustomersQuery({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch,
    status,
    sortBy,
    sortOrder,
  });
  const {
    data: selectedCustomer,
    isLoading: detailLoading,
    error: detailError,
  } = useGetCustomerQuery(selectedId, { skip: !selectedId });
  const [updateCustomer, { isLoading: updating }] = useUpdateCustomerMutation();
  const [resetCustomerPassword, { isLoading: resettingPassword }] = useResetCustomerPasswordMutation();
  const [deleteCustomer, { isLoading: deleting }] = useDeleteCustomerMutation();
  const accounts = data?.accounts ?? [];
  const pagination = data?.pagination;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const submitEdit = async (event) => {
    event.preventDefault();
    if (!editing) return;
    setFormError("");
    const form = new FormData(event.currentTarget);
    try {
      await updateCustomer({
        id: editing._id,
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        status: form.get("status"),
      }).unwrap();
      setEditing(null);
      setFeedback("Customer details updated.");
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  const promoteToAdmin = async (customer) => {
    if (!superadmin || !window.confirm(`Promote ${customer.name} to Admin? This keeps the same customer account.`)) return;
    setFormError("");
    try {
      await updateCustomer({ id: customer._id, role: "admin" }).unwrap();
      setFeedback(`${customer.name} was promoted using the existing account.`);
      setSelectedId("");
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  const submitPasswordReset = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (password !== form.get("confirmPassword")) {
      setFormError("The passwords do not match.");
      return;
    }
    setFormError("");
    try {
      await resetCustomerPassword({ id: resetting._id, password }).unwrap();
      setResetting(null);
      setFeedback("Customer password reset. Existing sessions are invalidated.");
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  const confirmDelete = async (customer) => {
    if (!window.confirm(`Delete customer account for ${customer.name}? Existing order records will be retained.`)) return;
    setFormError("");
    try {
      await deleteCustomer(customer._id).unwrap();
      setFeedback("Customer account deleted.");
      if (selectedId === customer._id) setSelectedId("");
    } catch (requestError) {
      setFormError(errorMessage(requestError));
    }
  };

  const beginEdit = (customer) => {
    setEditing(customer);
    setFormError("");
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <p className="eyebrow">People &amp; access</p>
        <h1>Customer management</h1>
        <p className="admin-subtitle">Search customer records, review order history and manage account access.</p>
        {feedback && <p className="management-feedback" role="status">{feedback}</p>}
        {formError && <p className="error-state management-message" role="alert">{formError}</p>}

        <section className="management-panel">
          <div className="management-heading-row">
            <h2>Customers</h2>
            <button type="button" className="button-secondary" onClick={refetch}>Refresh</button>
          </div>
          <div className="management-toolbar">
            <label>Search<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email or phone" /></label>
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
                <option value="createdAt">Registration date</option>
                <option value="name">Name</option>
                <option value="email">Email</option>
                <option value="lastLoginAt">Last login</option>
              </select>
            </label>
            <button type="button" className="button-secondary" onClick={() => setSortOrder((value) => value === "asc" ? "desc" : "asc")}>
              {sortOrder === "asc" ? "Ascending" : "Descending"}
            </button>
          </div>
          {isLoading && <p className="loading-state" role="status">Loading customers…</p>}
          {isError && <p className="error-state" role="alert">{errorMessage(error)}</p>}
          {!isLoading && !isError && accounts.length === 0 && <p className="empty-state">No customers match these filters.</p>}
          {!isLoading && !isError && accounts.length > 0 && (
            <div className="admin-table-scroll">
              <table className="admin-data-table management-table">
                <thead>
                  <tr><th>Customer</th><th>Phone</th><th>Status</th><th>Registered</th><th>Dataset</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {accounts.map((customer) => (
                    <tr key={customer._id}>
                      <td><strong>{customer.name}</strong><small>{customer.email}</small></td>
                      <td>{customer.phone || "—"}</td>
                      <td><span className={`status-badge status-${customer.status}`}>{customer.status}</span></td>
                      <td>{formatDate(customer.createdAt)}</td>
                      <td><span className={customer.isDemo ? "demo-badge" : "live-badge"}>{customer.isDemo ? "Demo" : "Live"}</span></td>
                      <td>
                        <div className="management-actions">
                          <button type="button" onClick={() => { setSelectedId(customer._id); setFormError(""); }}>View profile</button>
                          {canManageCustomers && <button type="button" onClick={() => beginEdit(customer)}>Edit</button>}
                          {superadmin && <button type="button" onClick={() => promoteToAdmin(customer)}>Promote to admin</button>}
                          {canManageCustomers && <button type="button" onClick={() => { setResetting(customer); setFormError(""); }}>Reset password</button>}
                          {canManageCustomers && <button type="button" className="danger-action" disabled={deleting} onClick={() => confirmDelete(customer)}>Delete</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pagination?.pages > 1 && (
            <nav className="management-pagination" aria-label="Customer pages">
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
              <span>Page {page} of {pagination.pages} · {pagination.total} customers</span>
              <button type="button" disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button>
            </nav>
          )}
        </section>

        {selectedId && (
          <section className="management-panel customer-profile">
            <div className="management-heading-row">
              <h2>Customer profile</h2>
              <button type="button" className="button-secondary" onClick={() => setSelectedId("")}>Close</button>
            </div>
            {detailLoading && <p className="loading-state" role="status">Loading customer profile…</p>}
            {detailError && <p className="error-state" role="alert">{errorMessage(detailError)}</p>}
            {selectedCustomer?.customer && (
              <>
                <dl className="customer-profile-grid">
                  <div><dt>Name</dt><dd>{selectedCustomer.customer.name}</dd></div>
                  <div><dt>Email</dt><dd>{selectedCustomer.customer.email}</dd></div>
                  <div><dt>Phone</dt><dd>{selectedCustomer.customer.phone || "—"}</dd></div>
                  <div><dt>Status</dt><dd><span className={`status-badge status-${selectedCustomer.customer.status}`}>{selectedCustomer.customer.status}</span></dd></div>
                  <div><dt>Registered</dt><dd>{formatDate(selectedCustomer.customer.createdAt)}</dd></div>
                  <div><dt>Last login</dt><dd>{formatDate(selectedCustomer.customer.lastLoginAt)}</dd></div>
                </dl>
                <h3>Saved addresses</h3>
                {!selectedCustomer.customer.Address?.length && <p className="empty-state">No saved addresses.</p>}
                {!!selectedCustomer.customer.Address?.length && (
                  <div className="customer-address-list">
                    {selectedCustomer.customer.Address.map((address, index) => (
                      <article key={`${address._id || address.pinCode}-${index}`}>
                        <strong>{address.FlatNo}</strong>
                        <span>{address.AddressNo}</span>
                        <span>{address.city}, {address.state} {address.pinCode}</span>
                      </article>
                    ))}
                  </div>
                )}
                <h3>Order history</h3>
                {!selectedCustomer.orders?.length && <p className="empty-state">No orders found for this customer.</p>}
                {!!selectedCustomer.orders?.length && (
                  <div className="admin-table-scroll">
                    <table className="admin-data-table management-table">
                      <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
                      <tbody>
                        {selectedCustomer.orders.map((order) => (
                          <tr key={order._id}>
                            <td>{order.orderNumber}</td>
                            <td>{formatDate(order.createdAt)}</td>
                            <td>{order.status}</td>
                            <td>{order.paymentStatus}</td>
                            <td>{formatPrice(order.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </main>

      {editing && (
        <div className="management-modal-backdrop">
          <section className="management-modal" role="dialog" aria-modal="true" aria-labelledby="edit-customer-title">
            <div className="management-heading-row"><h2 id="edit-customer-title">Edit customer</h2><button type="button" onClick={() => setEditing(null)}>Close</button></div>
            <form className="management-form" onSubmit={submitEdit}>
              <div className="management-form-grid">
                <label>Name<input name="name" defaultValue={editing.name} maxLength="100" required /></label>
                <label>Email<input name="email" type="email" defaultValue={editing.email} required /></label>
                <label>Phone<input name="phone" type="tel" defaultValue={editing.phone} required /></label>
                <label>Status
                  <select name="status" defaultValue={editing.status}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </label>
              </div>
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
          <section className="management-modal" role="dialog" aria-modal="true" aria-labelledby="reset-customer-title">
            <div className="management-heading-row"><h2 id="reset-customer-title">Reset customer password</h2><button type="button" onClick={() => setResetting(null)}>Close</button></div>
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

export default CustomerManagement;
