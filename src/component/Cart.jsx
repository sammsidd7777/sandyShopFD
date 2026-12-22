import { useCallback, useEffect, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { Link, useNavigate } from "react-router-dom";
import { Tag } from "lucide-react";
import { apiRequest, imageUrl } from "../lib/api";
import {
  useCreateOrderMutation,
  useGetPublicSettingsQuery,
  useValidateCouponMutation,
} from "../store/adminApi";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [], totalQuantity: 0, totalPrice: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingItems, setPendingItems] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const { data: settings } = useGetPublicSettingsQuery();
  const [validateCoupon, { isLoading: checkingCoupon }] = useValidateCouponMutation();
  const [createOrder, { isLoading: isPlacingOrder }] = useCreateOrderMutation();

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const netSubtotal = Math.max(0, (cart.totalPrice || 0) - discountAmount);
  const freeThreshold = settings?.shipping?.freeShippingThreshold ?? 1999;
  const shippingFee = netSubtotal >= freeThreshold ? 0 : (settings?.shipping?.flatRate ?? 0);
  const taxAmount = settings?.tax?.enabled
    ? Math.round((netSubtotal * (settings?.tax?.ratePercent ?? 0)) / 100)
    : 0;
  const grandTotal = netSubtotal + shippingFee + taxAmount;

  const applyCoupon = async (e) => {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;
    try {
      const res = await validateCoupon({ code: couponInput.trim(), subtotal: cart.totalPrice }).unwrap();
      setAppliedCoupon(res);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err?.data?.message || "Invalid coupon code");
    }
  };

  const loadCart = useCallback(async () => {
    try {
      const { data } = await apiRequest("/cart");
      setCart(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const run = async (productId, action) => {
    setPendingItems((current) => [...current, productId]);
    try {
      const { data } = await action();
      setCart(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingItems((current) => current.filter((id) => id !== productId));
    }
  };

  const changeQuantity = (item, quantity) =>
    run(item.productId, () =>
      apiRequest(`/cart/items/${item.productId}`, { method: "PATCH", body: { quantity } })
    );

  const removeItem = (item) =>
    run(item.productId, () => apiRequest(`/cart/items/${item.productId}`, { method: "DELETE" }));

  const placeOrder = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setCheckoutError("");
    try {
      const order = await createOrder({
        couponCode: appliedCoupon?.coupon?.code || undefined,
        paymentMethod,
        shippingAddress: {
          FlatNo: form.get("FlatNo"),
          AddressNo: form.get("AddressNo"),
          city: form.get("city"),
          state: form.get("state"),
          pinCode: form.get("pinCode"),
        },
      }).unwrap();
      navigate("/orders", {
        state: { message: `Order ${order?.orderNumber || ""} placed successfully.`.trim() },
      });
    } catch (requestError) {
      setCheckoutError(requestError?.data?.message || "We could not place this order. Please try again.");
    }
  };

  return (
    <>
      <Header />
      <main className="cart-page">
        <div className="content-wrap">
          <div className="page-heading">
            <p className="eyebrow">Your selection</p>
            <h1>Your bag</h1>
            {!loading && <p>{cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "items"}</p>}
          </div>
          {error && <p className="error-state" role="alert">{error}</p>}
          {loading && <p className="loading-state" role="status">Loading your bag…</p>}
          {!loading && cart.items.length === 0 && (
            <div className="empty-state">
              <p>Your bag is waiting for something special.</p>
              <Link className="button-primary" to="/shop">Explore the collection</Link>
            </div>
          )}
          {!loading && cart.items.length > 0 && (
            <div className="cart-layout">
              <div className="cart-list">
                {cart.items.map((item) => {
                  const pending = pendingItems.includes(item.productId);
                  return (
                    <article className="cart-line" key={item.productId}>
                      {item.image ? <img src={imageUrl(item.image)} alt={item.productTitle} /> : <div className="skeleton" />}
                      <div>
                        <h2>{item.productTitle}</h2>
                        <p>{formatPrice(item.productPrice)}</p>
                        <div className="quantity-controls" aria-label={`Quantity for ${item.productTitle}`}>
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={pending}
                            onClick={() => changeQuantity(item, item.quantity - 1)}
                          >
                            <i className="fa-solid fa-minus" aria-hidden="true" />
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={pending || item.quantity >= 99}
                            onClick={() => changeQuantity(item, item.quantity + 1)}
                          >
                            <i className="fa-solid fa-plus" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <button
                        className="remove-item"
                        type="button"
                        aria-label={`Remove ${item.productTitle}`}
                        disabled={pending}
                        onClick={() => removeItem(item)}
                      >
                        <i className="fa-regular fa-trash-can" aria-hidden="true" />
                      </button>
                    </article>
                  );
                })}
              </div>
              <aside className="cart-summary">
                <h2>Order summary</h2>
                <form className="coupon-apply-row" onSubmit={applyCoupon}>
                  <div className="coupon-input-box">
                    <Tag size={14} aria-hidden="true" />
                    <input
                      placeholder="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    />
                  </div>
                  <button type="submit" disabled={checkingCoupon}>
                    {checkingCoupon ? "…" : "Apply"}
                  </button>
                </form>
                {couponError && <p className="error-state" role="alert">{couponError}</p>}
                {appliedCoupon && (
                  <p className="success-state" role="status">
                    Code <b>{appliedCoupon.coupon.code}</b> saved {formatPrice(discountAmount)}!
                  </p>
                )}

                <div className="summary-row"><span>Items ({cart.totalQuantity})</span><span>{formatPrice(cart.totalPrice)}</span></div>
                {discountAmount > 0 && (
                  <div className="summary-row"><span>Coupon discount</span><span>-{formatPrice(discountAmount)}</span></div>
                )}
                <div className="summary-row">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
                </div>
                {taxAmount > 0 && (
                  <div className="summary-row">
                    <span>{settings?.tax?.label || "Tax"} ({settings?.tax?.ratePercent}%)</span>
                    <span>{formatPrice(taxAmount)}</span>
                  </div>
                )}
                <div className="summary-row total"><span>Total</span><span>{formatPrice(grandTotal)}</span></div>
                {!checkoutOpen ? (
                  <button className="button-primary" type="button" onClick={() => setCheckoutOpen(true)}>
                    Continue to checkout
                  </button>
                ) : (
                  <form className="checkout-address-form" onSubmit={placeOrder}>
                    <h3>Delivery &amp; payment</h3>
                    <label htmlFor="checkout-payment">Payment method</label>
                    <select id="checkout-payment" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                      <option value="cod">Cash on Delivery</option>
                      <option value="upi">UPI</option>
                      <option value="razorpay">Razorpay Online</option>
                      <option value="card">Credit / Debit Card</option>
                    </select>
                    <label htmlFor="checkout-flat">Flat / house number</label>
                    <input id="checkout-flat" name="FlatNo" required maxLength={100} />
                    <label htmlFor="checkout-address">Street / address</label>
                    <input id="checkout-address" name="AddressNo" required maxLength={160} />
                    <div className="checkout-address-grid">
                      <div><label htmlFor="checkout-city">City</label><input id="checkout-city" name="city" required maxLength={80} /></div>
                      <div><label htmlFor="checkout-state">State</label><input id="checkout-state" name="state" required maxLength={80} /></div>
                    </div>
                    <label htmlFor="checkout-pin">PIN code</label>
                    <input id="checkout-pin" name="pinCode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required />
                    <p className="product-card-meta">Stock is reserved automatically when your order is placed.</p>
                    {checkoutError && <p className="error-state" role="alert">{checkoutError}</p>}
                    <button className="button-primary" type="submit" disabled={isPlacingOrder}>{isPlacingOrder ? "Placing order…" : `Place order (${formatPrice(grandTotal)})`}</button>
                    <button className="checkout-cancel-button" type="button" disabled={isPlacingOrder} onClick={() => setCheckoutOpen(false)}>Back to bag</button>
                  </form>
                )}
                <Link className="cart-orders-link" to="/orders">View my orders</Link>
              </aside>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Cart;
