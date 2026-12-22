import { useMemo, useState } from "react";
import { useDeferredValue } from "react";
import { Search, X } from "lucide-react";
import AdminPlane from "./AdminPlane";
import { useGetOrdersQuery, useUpdateOrderMutation } from "../../store/adminApi";

const ORDER_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  placed: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: ["returned"],
  returned: [],
  cancelled: [],
  refunded: [],
};
const price = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(value ?? 0);
const date = (value) => value
  ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value))
  : "—";
const label = (value) => value?.replaceAll("_", " ") || "—";

const OrderManagement = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [source, setSource] = useState("");
  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState("");
  const [nextPaymentStatus, setNextPaymentStatus] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [courier, setCourier] = useState("");
  const [estimatedDeliveryAt, setEstimatedDeliveryAt] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const deferredSearch = useDeferredValue(search.trim());
  const params = useMemo(() => ({
    page,
    limit: 20,
    search: deferredSearch,
    status,
    paymentStatus,
    source,
    sortBy: "createdAt",
    sortOrder: "desc",
  }), [page, deferredSearch, status, paymentStatus, source]);
  const { data, isLoading, isFetching, error, refetch } = useGetOrdersQuery(params);
  const [updateOrder, { isLoading: isSaving }] = useUpdateOrderMutation();

  const openOrder = (order) => {
    setSelected(order);
    setNextStatus("");
    setNextPaymentStatus(order.paymentStatus || "pending");
    setRefundAmount(order.refundAmount ? String(order.refundAmount) : "");
    setRefundReason(order.refundReason || "");
    setTrackingId(order.trackingId || "");
    setCourier(order.courier || "");
    setEstimatedDeliveryAt(order.estimatedDeliveryAt ? new Date(order.estimatedDeliveryAt).toISOString().slice(0, 10) : "");
    setNote("");
    setFormError("");
  };

  const saveOrder = async (event) => {
    event.preventDefault();
    const body = {};
    if (nextStatus) body.status = nextStatus;
    if (nextPaymentStatus && nextPaymentStatus !== selected.paymentStatus) {
      body.paymentStatus = nextPaymentStatus;
      if (nextPaymentStatus === "refunded") {
        body.refundAmount = Number(refundAmount) || selected.total;
        body.refundReason = refundReason.trim() || "Refund issued by admin";
      }
    }
    body.trackingId = trackingId.trim();
    body.courier = courier.trim();
    body.estimatedDeliveryAt = estimatedDeliveryAt || "";
    if (note.trim()) body.note = note.trim();
    try {
      await updateOrder({ id: selected._id, ...body }).unwrap();
      setSelected(null);
    } catch (requestError) {
      setFormError(requestError?.data?.message || "The order could not be updated.");
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow">Store management</p>
            <h1>Orders</h1>
            <p className="admin-subtitle">Track fulfillment, customer details and shipment updates.</p>
          </div>
          <span className="order-list-total">{data?.pagination?.total ?? 0} orders</span>
        </div>
        <section className="management-panel">
          <div className="order-filters">
            <label className="inventory-search"><Search size={16} /><span className="sr-only">Search orders</span>
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search order number or customer" />
            </label>
            <select aria-label="Filter by fulfillment status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
              <option value="">All statuses</option>
              {Object.keys(ORDER_TRANSITIONS).map((value) => <option value={value} key={value}>{label(value)}</option>)}
            </select>
            <select aria-label="Filter by payment status" value={paymentStatus} onChange={(event) => { setPaymentStatus(event.target.value); setPage(1); }}>
              <option value="">All payments</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="failed">Failed</option><option value="refunded">Refunded</option>
            </select>
            <select aria-label="Filter live or demo orders" value={source} onChange={(event) => { setSource(event.target.value); setPage(1); }}>
              <option value="">All data</option><option value="live">Live</option><option value="demo">Demo</option>
            </select>
          </div>
          {error && <div className="dashboard-error" role="alert"><span>{error?.data?.message || "Orders could not be loaded."}</span><button type="button" onClick={() => refetch()}>Retry</button></div>}
          {isLoading ? <p className="loading-state" role="status">Loading orders…</p> : !data?.orders?.length ? (
            <p className="empty-state">{deferredSearch || status || paymentStatus || source ? "No orders match the selected filters." : "No orders have been placed yet."}</p>
          ) : (
            <div className="dashboard-table-scroll">
              <table className="dashboard-table order-management-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Fulfillment</th><th>Payment</th><th>Total</th><th>Source</th><th /></tr></thead>
                <tbody>
                  {data.orders.map((order) => (
                    <tr key={order._id}>
                      <td className="table-primary">{order.orderNumber}</td>
                      <td>{order.customerId?.name || "Customer unavailable"}<small>{order.customerId?.email || ""}</small></td>
                      <td>{date(order.createdAt)}</td>
                      <td><span className={`order-status-pill status-${order.status}`}>{label(order.status)}</span></td>
                      <td><span className="payment-status-pill">{label(order.paymentStatus)}</span></td>
                      <td>{price(order.total)}</td>
                      <td><span className={`source-pill ${order.isDemo ? "source-demo" : "source-live"}`}>{order.isDemo ? "Demo" : "Live"}</span></td>
                      <td><button className="order-view-button" type="button" onClick={() => openOrder(order)}>Manage</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {data?.pagination?.pages > 1 && <div className="management-pagination">
            <span>Page {page} of {data.pagination.pages} {isFetching ? "· Updating…" : ""}</span>
            <div><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><button type="button" disabled={page >= data.pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div>
          </div>}
        </section>

        {selected && (
          <div className="management-modal-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) setSelected(null);
          }}>
            <section className="management-modal order-detail-modal" role="dialog" aria-modal="true" aria-labelledby="order-dialog-title">
              <div className="management-heading-row">
                <div><p className="eyebrow">Order details</p><h2 id="order-dialog-title">{selected.orderNumber}</h2></div>
                <button type="button" className="dashboard-icon-button" aria-label="Close order details" onClick={() => setSelected(null)}><X size={17} /></button>
              </div>
              <div className="order-detail-summary">
                <span>Customer<strong>{selected.customerId?.name || "Customer unavailable"}</strong><small>{selected.customerId?.email}</small></span>
                <span>Order total<strong>{price(selected.total)}</strong><small>{date(selected.createdAt)}</small></span>
                <span>Payment<strong>{label(selected.paymentStatus)}</strong><small>{label(selected.status)}</small></span>
              </div>
              <div className="order-detail-items">
                <h3>Items</h3>
                {selected.items?.map((item, index) => <div key={`${item.productId}-${index}`}><span>{item.productName} × {item.quantity}</span><b>{price(item.unitPrice * item.quantity)}</b></div>)}
              </div>
              <div className="order-detail-items">
                <h3>Delivery address</h3>
                <p>{selected.shippingAddress?.name || selected.customerId?.name}<br />{selected.shippingAddress?.FlatNo} {selected.shippingAddress?.AddressNo}<br />{selected.shippingAddress?.city}, {selected.shippingAddress?.state} {selected.shippingAddress?.pinCode}<br />{selected.shippingAddress?.phone || selected.customerId?.phone}</p>
              </div>
              {selected.statusHistory?.length > 0 && <div className="order-detail-items">
                <h3>Status history</h3>
                <div className="order-timeline">
                  {selected.statusHistory.map((entry, index) => <div key={`${entry.status}-${entry.createdAt}-${index}`}><i /><span><b>{label(entry.status)}</b><small>{date(entry.createdAt)} {entry.note ? `· ${entry.note}` : ""}</small></span></div>)}
                </div>
              </div>}
              <form className="management-form order-edit-form" onSubmit={saveOrder}>
                <h3>Fulfillment update</h3>
                <label htmlFor="next-order-status">Next status</label>
                <select id="next-order-status" value={nextStatus} onChange={(event) => setNextStatus(event.target.value)}>
                  <option value="">Keep {label(selected.status)}</option>
                  {(ORDER_TRANSITIONS[selected.status] || []).map((value) => <option key={value} value={value}>{label(value)}</option>)}
                </select>
                <div className="order-form-grid">
                  <label htmlFor="next-payment-status">Payment status
                    <select id="next-payment-status" value={nextPaymentStatus} onChange={(e) => setNextPaymentStatus(e.target.value)}>
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </label>
                  {nextPaymentStatus === "refunded" && (
                    <>
                      <label htmlFor="refund-amount">Refund amount (₹)<input id="refund-amount" type="number" min="0" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} placeholder={String(selected.total)} /></label>
                      <label htmlFor="refund-reason">Refund reason<input id="refund-reason" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Customer return / cancellation" /></label>
                    </>
                  )}
                </div>
                <div className="order-form-grid">
                  <label htmlFor="tracking-id">Tracking ID<input id="tracking-id" value={trackingId} onChange={(event) => setTrackingId(event.target.value)} maxLength={100} /></label>
                  <label htmlFor="courier-name">Courier<input id="courier-name" value={courier} onChange={(event) => setCourier(event.target.value)} maxLength={100} /></label>
                  <label htmlFor="estimated-delivery">Estimated delivery<input id="estimated-delivery" type="date" value={estimatedDeliveryAt} onChange={(event) => setEstimatedDeliveryAt(event.target.value)} /></label>
                </div>
                <label htmlFor="order-note">Update note<input id="order-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={240} /></label>
                {formError && <p className="error-state" role="alert">{formError}</p>}
                <div className="management-modal-actions"><button type="button" className="management-secondary-button" onClick={() => setSelected(null)} disabled={isSaving}>Close</button><button type="submit" className="button-primary" disabled={isSaving}>{isSaving ? "Saving…" : "Save update"}</button></div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default OrderManagement;
