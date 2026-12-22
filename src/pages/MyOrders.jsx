import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "../component/Header";
import Footer from "../component/Footer";
import ScrollProgressHUD from "../component/luxury/ScrollProgressHUD";
import { SplitText } from "../component/luxury/AnimatedText";
import { useLocale } from "../context/LocaleContext";
import {
  useCancelMyOrderMutation,
  useGetCurrentUserQuery,
  useGetMyOrdersQuery,
  useRequestOrderReturnMutation,
} from "../store/adminApi";

const ORDER_STEPS = ["placed", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"];
const date = (value) =>
  value
    ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value))
    : "—";
const label = (value) => value?.replaceAll("_", " ") || "—";

const MyOrders = () => {
  const location = useLocation();
  const { formatPrice } = useLocale();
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

  if (userError?.status === 401) {
    return <Navigate to="/login" replace state={{ message: "Sign in to view your orders." }} />;
  }
  if (isCheckingUser) {
    return (
      <>
        <Header />
        <main className="lux-inner-page">
          <div className="lux-section-wrap">
            <p className="lux-loading-state" role="status">VERIFYING CLIENT SESSION…</p>
          </div>
        </main>
        <Footer />
      </>
    );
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
      <ScrollProgressHUD />
      <main className="lux-inner-page">
        <div className="lux-section-wrap">
          <div className="lux-inner-heading">
            <span className="lux-eyebrow">CLIENT ARCHIVE</span>
            <SplitText text="My Orders" as="h1" trigger="mount" className="lux-shop-title" />
            <p className="lux-shop-lead">Track deliveries, download atelier invoices, and manage tailored returns.</p>
          </div>

          {location.state?.message && <p className="lux-alert success" role="status">{location.state.message}</p>}
          {userError && <p className="lux-alert error" role="alert">{userError?.data?.message || "Account verification failed. Please retry."}</p>}
          {actionError && <p className="lux-alert error" role="alert">{actionError}</p>}
          {actionSuccess && <p className="lux-alert success" role="status">{actionSuccess}</p>}
          {error && (
            <div className="lux-alert error" role="alert">
              <span>{error?.data?.message || "Orders could not be loaded."}</span>
              <button type="button" className="lux-btn-outline" onClick={() => refetch()}>RETRY</button>
            </div>
          )}

          {isLoading ? (
            <p className="lux-loading-state" role="status">LOADING ORDER HISTORY…</p>
          ) : userError ? null : orders.length === 0 ? (
            <div className="lux-empty-state">
              <p>Your acquisition history is currently empty.</p>
              <Link className="lux-btn-dark" to="/shop">
                <span>EXPLORE THE COLLECTION</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="my-orders-list lux-orders-list">
              {orders.map((order) => {
                const currentStep = ORDER_STEPS.indexOf(order.status);
                const cancellable =
                  ["pending", "placed", "confirmed", "processing", "packed"].includes(order.status) &&
                  order.paymentStatus !== "paid";
                return (
                  <article className="customer-order-card lux-order-card" key={order._id}>
                    <header className="customer-order-heading">
                      <div>
                        <span className="lux-eyebrow">ORDER {order.orderNumber}</span>
                        <small>Placed {date(order.createdAt)}</small>
                      </div>
                      <div className="customer-order-badges">
                        <span className={`order-status-pill status-${order.status}`}>{label(order.status)}</span>
                        <span className="payment-status-pill">{label(order.paymentStatus)} payment</span>
                      </div>
                    </header>

                    <div className="customer-order-items">
                      {order.items.map((item, index) => (
                        <div key={`${item.productId}-${index}`}>
                          <span>{item.productName} × {item.quantity}</span>
                          <b>{formatPrice(item.unitPrice * item.quantity)}</b>
                        </div>
                      ))}
                    </div>

                    <div className="customer-order-total">
                      <span>TOTAL</span>
                      <strong>{formatPrice(order.total)}</strong>
                    </div>

                    {!["cancelled", "refunded"].includes(order.status) && (
                      <div className="shipment-progress" aria-label={`Order progress: ${label(order.status)}`}>
                        {ORDER_STEPS.map((step, index) => {
                          const complete = currentStep >= 0 && index <= currentStep;
                          return (
                            <div className={`shipment-step${complete ? " complete" : ""}`} key={step}>
                              <i />
                              <span>{label(step)}</span>
                            </div>
                          );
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

                    {order.returnRequestedAt && (
                      <p className="return-request-note">
                        Return requested {date(order.returnRequestedAt)} — {order.returnReason}
                      </p>
                    )}

                    <footer className="customer-order-actions">
                      <Link className="lux-btn-outline" to={`/orders/${order._id}/invoice`}>VIEW INVOICE</Link>
                      {cancellable && (
                        <button
                          type="button"
                          className="lux-btn-outline"
                          disabled={isCancelling}
                          onClick={() => cancel(order)}
                        >
                          {isCancelling ? "CANCELLING…" : "CANCEL ORDER"}
                        </button>
                      )}
                      {order.status === "delivered" && !order.returnRequestedAt && (
                        <button
                          type="button"
                          className="lux-btn-dark"
                          onClick={() => {
                            setReturnFor(order._id);
                            setActionError("");
                          }}
                        >
                          REQUEST RETURN
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {returnFor && (
        <div
          className="lux-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isReturning) setReturnFor("");
          }}
        >
          <section className="lux-return-modal" role="dialog" aria-modal="true" aria-labelledby="return-dialog-title">
            <span className="lux-eyebrow">TAILORED RETURNS</span>
            <h2 id="return-dialog-title">Request a Return</h2>
            <p>Share the reason for returning this order. Our client advisors will arrange pickup.</p>
            <form className="lux-auth-form" onSubmit={submitReturn}>
              <div className="lux-field">
                <label htmlFor="return-reason">REASON</label>
                <textarea
                  id="return-reason"
                  value={returnReason}
                  onChange={(event) => setReturnReason(event.target.value)}
                  maxLength={500}
                  required
                  rows={4}
                />
              </div>
              <div className="lux-modal-actions">
                <button
                  type="button"
                  className="lux-btn-outline"
                  disabled={isReturning}
                  onClick={() => setReturnFor("")}
                >
                  CLOSE
                </button>
                <button type="submit" className="lux-btn-dark" disabled={isReturning}>
                  {isReturning ? "SUBMITTING…" : "SUBMIT REQUEST"}
                </button>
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
