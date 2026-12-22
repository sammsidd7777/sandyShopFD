import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Minus, Plus, Tag, Trash2 } from "lucide-react";
import Header from "./Header";
import Footer from "./Footer";
import ScrollProgressHUD from "./luxury/ScrollProgressHUD";
import { SplitText } from "./luxury/AnimatedText";
import { apiRequest, imageUrl } from "../lib/api";
import { useLocale } from "../context/LocaleContext";
import {
  useCreateOrderMutation,
  useGetPublicSettingsQuery,
  useValidateCouponMutation,
} from "../store/adminApi";

const Cart = () => {
  const navigate = useNavigate();
  const { formatPrice } = useLocale();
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
      setCouponError(err?.data?.message || "Invalid privilege code");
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
      <ScrollProgressHUD />
      <main className="lux-inner-page">
        <div className="lux-section-wrap">
          <div className="lux-inner-heading">
            <span className="lux-eyebrow">YOUR SELECTION</span>
            <SplitText text="Shopping Bag" as="h1" trigger="mount" className="lux-shop-title" />
            {!loading && (
              <p className="lux-shop-lead">
                {cart.totalQuantity} {cart.totalQuantity === 1 ? "piece" : "pieces"} selected for acquisition.
              </p>
            )}
          </div>

          {error && <p className="lux-alert error" role="alert">{error}</p>}
          {loading && <p className="lux-loading-state" role="status">LOADING SHOPPING BAG…</p>}

          {!loading && cart.items.length === 0 && (
            <div className="lux-empty-state">
              <p>Your shopping bag is currently empty.</p>
              <Link className="lux-btn-dark" to="/shop">
                <span>EXPLORE THE COLLECTION</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {!loading && cart.items.length > 0 && (
            <div className="lux-cart-layout">
              <div className="lux-cart-list">
                {cart.items.map((item) => {
                  const pending = pendingItems.includes(item.productId);
                  return (
                    <article className="lux-cart-line" key={item.productId}>
                      <div className="lux-cart-thumb">
                        {item.image ? (
                          <img src={imageUrl(item.image)} alt={item.productTitle} />
                        ) : (
                          <div className="lux-img-placeholder">SANDY.</div>
                        )}
                      </div>
                      <div className="lux-cart-item-info">
                        <h2>{item.productTitle}</h2>
                        <p className="lux-cart-item-price">{formatPrice(item.productPrice)}</p>
                        <div className="lux-qty-stepper" aria-label={`Quantity for ${item.productTitle}`}>
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={pending}
                            onClick={() => changeQuantity(item, item.quantity - 1)}
                          >
                            <Minus size={13} />
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={pending || item.quantity >= 99}
                            onClick={() => changeQuantity(item, item.quantity + 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="lux-cart-remove"
                        type="button"
                        aria-label={`Remove ${item.productTitle}`}
                        disabled={pending}
                        onClick={() => removeItem(item)}
                      >
                        <Trash2 size={15} strokeWidth={1.5} />
                      </button>
                    </article>
                  );
                })}
              </div>

              <aside className="lux-cart-summary">
                <h2>ORDER SUMMARY</h2>

                <form className="lux-coupon-row" onSubmit={applyCoupon}>
                  <div className="lux-coupon-input">
                    <Tag size={13} aria-hidden="true" />
                    <input
                      placeholder="PRIVILEGE CODE"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    />
                  </div>
                  <button type="submit" disabled={checkingCoupon}>
                    {checkingCoupon ? "…" : "APPLY"}
                  </button>
                </form>

                {couponError && <p className="lux-alert error compact" role="alert">{couponError}</p>}
                {appliedCoupon && (
                  <p className="lux-alert success compact" role="status">
                    Code <b>{appliedCoupon.coupon.code}</b> saved {formatPrice(discountAmount)}.
                  </p>
                )}

                <div className="lux-summary-line">
                  <span>Items ({cart.totalQuantity})</span>
                  <span>{formatPrice(cart.totalPrice)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="lux-summary-line">
                    <span>Privilege discount</span>
                    <span>−{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="lux-summary-line">
                  <span>Express shipping</span>
                  <span>{shippingFee === 0 ? "COMPLIMENTARY" : formatPrice(shippingFee)}</span>
                </div>
                {taxAmount > 0 && (
                  <div className="lux-summary-line">
                    <span>{settings?.tax?.label || "Tax"} ({settings?.tax?.ratePercent}%)</span>
                    <span>{formatPrice(taxAmount)}</span>
                  </div>
                )}
                <div className="lux-summary-line total">
                  <span>TOTAL</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>

                {!checkoutOpen ? (
                  <button
                    className="lux-btn-dark full"
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                  >
                    <span>PROCEED TO CHECKOUT</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <form className="lux-checkout-form" onSubmit={placeOrder}>
                    <h3>DELIVERY &amp; PAYMENT</h3>
                    <label htmlFor="checkout-payment">PAYMENT METHOD</label>
                    <select
                      id="checkout-payment"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="cod">Cash on Delivery</option>
                      <option value="upi">UPI</option>
                      <option value="razorpay">Razorpay Online</option>
                      <option value="card">Credit / Debit Card</option>
                    </select>
                    <label htmlFor="checkout-flat">FLAT / HOUSE NUMBER</label>
                    <input id="checkout-flat" name="FlatNo" required maxLength={100} />
                    <label htmlFor="checkout-address">STREET / ADDRESS</label>
                    <input id="checkout-address" name="AddressNo" required maxLength={160} />
                    <div className="lux-checkout-grid">
                      <div>
                        <label htmlFor="checkout-city">CITY</label>
                        <input id="checkout-city" name="city" required maxLength={80} />
                      </div>
                      <div>
                        <label htmlFor="checkout-state">STATE</label>
                        <input id="checkout-state" name="state" required maxLength={80} />
                      </div>
                    </div>
                    <label htmlFor="checkout-pin">PIN CODE</label>
                    <input
                      id="checkout-pin"
                      name="pinCode"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                    />
                    <p className="lux-checkout-note">Inventory is reserved immediately upon order confirmation.</p>
                    {checkoutError && <p className="lux-alert error compact" role="alert">{checkoutError}</p>}
                    <button className="lux-btn-dark full" type="submit" disabled={isPlacingOrder}>
                      {isPlacingOrder ? "PROCESSING ORDER…" : `PLACE ORDER (${formatPrice(grandTotal)})`}
                    </button>
                    <button
                      className="lux-btn-outline full"
                      type="button"
                      disabled={isPlacingOrder}
                      onClick={() => setCheckoutOpen(false)}
                    >
                      BACK TO SUMMARY
                    </button>
                  </form>
                )}

                <Link className="lux-summary-orders-link" to="/orders">
                  VIEW MY ORDER HISTORY
                </Link>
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
