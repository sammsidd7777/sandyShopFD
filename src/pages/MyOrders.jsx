import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import {
  useCancelMyOrderMutation,
  useGetCurrentUserQuery,
  useGetMyOrdersQuery,
  useRequestOrderReturnMutation,
} from "../store/adminApi";

const ORDER_STEPS = ["placed", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"];
const price = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(value ?? 0);
const date = (value, includeTime = false) => value
  ? new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(value))
  : "—";
const label = (value) => value?.replaceAll("_", " ") || "—";

const MyOrders = () => {
  const location = useLocation();
  const { data: user, isLoading: isCheckingUser, error: userError } = useGetCurrentUserQuery();
  const { data, isLoading, error, refetch } = useGetMyOrdersQuery(
    { page: 1, limit: 50 },
    { pollingInterval: 30000, skip: !user }
  );
  const [cancelOrder, { isLoading: isCancelling }] = useCancelMyOrderMutation();
  const [requestReturn, { isLoading: isReturning }] = useRequestOrderReturnMutation();
  const [returnFor, setReturnFor] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const orders = data?.orders ?? [];
  if (userError?.status === 401) return <Navigate to="/login" replace state={{ message: "Sign in to view your orders." }} />;
  if (isCheckingUser) {
    return <><Header /><main className="my-orders-page"><div className="content-wrap"><p className="loading-state" role="status">Checking your account…</p></div></main><Footer /></>;
  }

  const cancel = async (order) => {
    if (!window.confirm(`Cancel order ${order.orderNumber}? Reserved stock will be returned to inventory.`)) return;
    setActionError("");
    setActionSuccess("");
    try {
      await cancelOrder({ id: order._id, note: "Cancelled by customer" }).unwrap();
      setActionSuccess(`Order ${order.orderNumber} was cancelled.`);
    } catch (requestError) {
      setActionError(requestError?.data?.message || "The order could not be cancelled.");
    }
  };

  const submitReturn = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");
    try {
      await requestReturn({ id: returnFor, reason: returnReason }).unwrap();
      setActionSuccess("Your return request has been submitted.");
      setReturnFor("");
      setReturnReason("");
    } catch (requestError) {
      setActionError(requestError?.data?.message || "The return request could not be submitted.");
    }
  };

  return (
    <>
      <Header />
      <main className="my-orders-page">
        <div className="content-wrap">
          <div className="page-heading">
            <p className="eyebrow">Your account</p>
            <h1>My orders</h1>
            <p>Track deliveries, review your order history and request returns.</p>
          </div>
          {location.state?.message && <p className="success-state" role="status">{location.state.message}</p>}
          {userError && <p className="error-state" role="alert">{userError?.data?.message || "Your account could not be verified. Please retry."}</p>}
          {actionError && <p className="error-state" role="alert">{actionError}</p>}
          {actionSuccess && <p className="success-state" role="status">{actionSuccess}</p>}
          {error && <div className="dashboard-error" role="alert"><span>{error?.data?.message || "Orders could not be loaded."}</span><button type="button" onClick={() => refetch()}>Retry</button></div>}
          {isLoading ? <p className="loading-state" role="status">Loading your order history…</p> : userError ? null : orders.length === 0 ? (
            <div className="empty-state"><p>Your order history is empty.</p><Link className="button-primary" to="/shop">Explore the collection</Link></div>
          ) : (
            <div className="my-orders-list">
              {orders.map((order) => {
                const currentStep = ORDER_STEPS.indexOf(order.status);
                const cancellable = ["pending", "placed", "confirmed", "processing", "packed"].includes(order.status) && order.paymentStatus !== "paid";
                return (
                  <article className="customer-order-card" key={order._id}>
                    <header className="customer-order-heading">
                      <div><p className="eyebrow">Order {order.orderNumber}</p><small>Placed {date(order.createdAt)}</small></div>
                      <div className="customer-order-badges">
                        <span className={`order-status-pill status-${order.status}`}>{label(order.status)}</span>
                        <span className="payment-status-pill">{label(order.paymentStatus)} payment</span>
                      </div>
                    </header>
                    <div className="customer-order-items">
                      {order.items.map((item, index) => <div key={`${item.productId}-${index}`}><span>{item.productName} × {item.quantity}</span><b>{price(item.unitPrice * item.quantity)}</b></div>)}
                    </div>
                    <div className="customer-order-total"><span>Total</span><strong>{price(order.total)}</strong></div>
                    {!["cancelled", "refunded"].includes(order.status) && (
                      <div className="shipment-progress" aria-label={`Order progress: ${label(order.status)}`}>
                        {ORDER_STEPS.map((step, index) => {
                          const complete = currentStep >= 0 && index <= currentStep;
                          return <div className={`shipment-step${complete ? " complete" : ""}`} key={step}><i /><span>{label(step)}</span></div>;
                        })}
                      </div>
                    )}
                    {(order.trackingId || order.courier || order.estimatedDeliveryAt) && (
                      <div className="shipment-info">
                        {order.courier && <span>Courier<strong>{order.courier}</strong></span>}
                        {order.trackingId && <span>Tracking ID<strong>{order.trackingId}</strong></span>}
                        {order.estimatedDeliveryAt && <span>Estimated delivery<strong>{date(order.estimatedDeliveryAt)}</strong></span>}
                      </div>
                    )}
                    {order.returnRequestedAt && <p className="return-request-note">Return requested {date(order.returnRequestedAt)} — {order.returnReason}</p>}
                    <footer className="customer-order-actions">
                      <Link className="management-secondary-button" to={`/orders/${order._id}/invoice`}>Invoice</Link>
                      {cancellable && <button type="button" className="management-secondary-button" disabled={isCancelling} onClick={() => cancel(order)}>{isCancelling ? "Cancelling…" : "Cancel order"}</button>}
                      {order.status === "delivered" && !order.returnRequestedAt && <button type="button" className="button-primary" onClick={() => { setReturnFor(order._id); setActionError(""); }}>Request return</button>}
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
      {returnFor && (
        <div className="management-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isReturning) setReturnFor("");
        }}>
          <section className="management-modal" role="dialog" aria-modal="true" aria-labelledby="return-dialog-title">
            <h2 id="return-dialog-title">Request a return</h2>
            <p>Tell us why you would like to return this order. The store team will review your request.</p>
            <form className="management-form" onSubmit={submitReturn}>
              <label htmlFor="return-reason">Reason</label>
              <textarea id="return-reason" value={returnReason} onChange={(event) => setReturnReason(event.target.value)} maxLength={500} required rows={4} />
              <div className="management-modal-actions">
                <button type="button" className="management-secondary-button" disabled={isReturning} onClick={() => setReturnFor("")}>Close</button>
                <button type="submit" className="button-primary" disabled={isReturning}>{isReturning ? "Submitting…" : "Submit request"}</button>
              </div>
            </form>
          </section>
        </div>
      )}
      <Footer />
    </>
  );
};

export default MyOrders;
