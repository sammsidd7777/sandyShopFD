import { Navigate, useParams } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import { useGetCurrentUserQuery, useGetMyOrderQuery } from "../store/adminApi";

const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(value ?? 0);

const OrderInvoice = () => {
  const { id } = useParams();
  const { error: userError, isLoading: isCheckingUser } = useGetCurrentUserQuery();
  const { data: order, error, isLoading } = useGetMyOrderQuery(id, { skip: isCheckingUser || Boolean(userError) });
  if (userError?.status === 401) return <Navigate to="/login" replace state={{ message: "Sign in to view your invoice." }} />;
  return (
    <>
      <Header />
      <main className="invoice-page">
        <div className="invoice-actions"><a className="management-secondary-button" href="/orders">Back to orders</a><button type="button" className="button-primary" onClick={() => window.print()}>Print / Save PDF</button></div>
        {(isCheckingUser || isLoading) && <p className="loading-state" role="status">Loading invoice…</p>}
        {(error || userError) && <p className="error-state" role="alert">{error?.data?.message || userError?.data?.message || "Invoice unavailable."}</p>}
        {order && (
          <article className="invoice-document">
            <header><div><p className="eyebrow">Sandy Store</p><h1>Invoice</h1></div><div><b>{order.orderNumber}</b><small>Issued {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(order.createdAt))}</small></div></header>
            <div className="invoice-parties">
              <section><h2>Bill to</h2><p>{order.shippingAddress?.name || "Customer"}<br />{order.customerId?.email}</p></section>
              <section><h2>Ship to</h2><p>{order.shippingAddress?.FlatNo} {order.shippingAddress?.AddressNo}<br />{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pinCode}<br />{order.shippingAddress?.phone}</p></section>
            </div>
            <table className="invoice-table"><thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>
              {order.items.map((item, index) => <tr key={`${item.productId}-${index}`}><td>{item.productName}</td><td>{item.quantity}</td><td>{money(item.unitPrice)}</td><td>{money(item.unitPrice * item.quantity)}</td></tr>)}
            </tbody></table>
            <div className="invoice-breakdown">
              <div><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
              {order.discountAmount > 0 && <div><span>Discount ({order.couponCode || "Coupon"})</span><span>-{money(order.discountAmount)}</span></div>}
              {order.shippingFee > 0 && <div><span>Shipping</span><span>{money(order.shippingFee)}</span></div>}
              {order.taxAmount > 0 && <div><span>Tax</span><span>{money(order.taxAmount)}</span></div>}
              {order.refundAmount > 0 && <div><span>Refunded</span><span>-{money(order.refundAmount)}</span></div>}
            </div>
            <div className="invoice-total"><span>Total ({order.currency || "INR"})</span><strong>{money(order.total)}</strong></div>
            <p className="invoice-note">Payment method: {(order.paymentMethod || "cod").toUpperCase()} · Payment status: {order.paymentStatus}. Thank you for shopping with Sandy Store.</p>
          </article>
        )}
      </main>
      <Footer />
    </>
  );
};

export default OrderInvoice;
