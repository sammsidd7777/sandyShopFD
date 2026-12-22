import { useState } from "react";
import { Plus, Tags, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import {
  useCreateCouponMutation,
  useDeleteCouponMutation,
  useGetAdminCouponsQuery,
  useUpdateCouponMutation,
} from "../../store/adminApi";

const CouponManagement = () => {
  const { data: coupons = [], isLoading } = useGetAdminCouponsQuery();
  const [createCoupon, { isLoading: saving }] = useCreateCouponMutation();
  const [updateCoupon] = useUpdateCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState("percentage");
  const [discountValue, setDiscountValue] = useState(10);
  const [minimumSpend, setMinimumSpend] = useState(0);
  const [expiresAt, setExpiresAt] = useState("");

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCoupon({
        code,
        description,
        discountType,
        discountValue: Number(discountValue),
        minimumSpend: Number(minimumSpend) || 0,
        expiresAt: expiresAt || undefined,
      }).unwrap();
      toast.success(`Coupon ${code.toUpperCase()} created`);
      setCode("");
      setDescription("");
      setDiscountValue(10);
      setMinimumSpend(0);
      setExpiresAt("");
    } catch (err) {
      toast.error(err?.data?.message || "Could not create coupon");
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><Tags size={13} /> Growth &amp; Offers</p>
            <h1>Coupons &amp; Discounts</h1>
            <p className="admin-subtitle">Create promo codes applied automatically in customer carts and orders.</p>
          </div>
        </div>

        <div className="admin-split-grid">
          <section className="management-panel">
            <h2>Create coupon</h2>
            <form className="management-form" onSubmit={handleCreate}>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="cpn-code">Coupon code</label>
                  <input id="cpn-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required placeholder="WELCOME15" />
                </div>
                <div>
                  <label htmlFor="cpn-type">Discount type</label>
                  <select id="cpn-type" value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed amount (₹)</option>
                  </select>
                </div>
              </div>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="cpn-val">Discount value</label>
                  <input id="cpn-val" type="number" min="1" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} required />
                </div>
                <div>
                  <label htmlFor="cpn-min">Minimum spend (₹)</label>
                  <input id="cpn-min" type="number" min="0" value={minimumSpend} onChange={(e) => setMinimumSpend(e.target.value)} />
                </div>
              </div>
              <div>
                <label htmlFor="cpn-desc">Offer description</label>
                <input id="cpn-desc" value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="15% off on orders over ₹1,999" />
              </div>
              <div>
                <label htmlFor="cpn-exp">Expiry date (optional)</label>
                <input id="cpn-exp" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
              </div>
              <button type="submit" className="button-primary" disabled={saving}>
                <Plus size={15} /> Create coupon
              </button>
            </form>
          </section>

          <section className="management-panel">
            <h2>All coupons ({coupons.length})</h2>
            {isLoading ? (
              <p className="loading-state">Loading coupons…</p>
            ) : coupons.length === 0 ? (
              <p className="empty-state">No coupons created yet.</p>
            ) : (
              <div className="admin-list-stack">
                {coupons.map((c) => (
                  <article key={c._id} className="admin-entity-row">
                    <div>
                      <strong>{c.code}</strong> — {c.discountType === "percentage" ? `${c.discountValue}% off` : `₹${c.discountValue} off`}
                      <small>{c.description} · Min ₹{c.minimumSpend || 0}</small>
                    </div>
                    <div className="admin-entity-actions">
                      <button
                        type="button"
                        className={`status-toggle ${c.isActive ? "active" : ""}`}
                        onClick={() => updateCoupon({ id: c._id, isActive: !c.isActive })}
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => deleteCoupon(c._id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default CouponManagement;
