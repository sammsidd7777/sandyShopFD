import { useEffect, useState } from "react";
import { Save, Settings2 } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import { useGetPublicSettingsQuery, useUpdateSettingsMutation } from "../../store/adminApi";

const StoreSettingsPage = () => {
  const { data: settings, isLoading } = useGetPublicSettingsQuery();
  const [updateSettings, { isLoading: saving }] = useUpdateSettingsMutation();

  const [form, setForm] = useState({
    storeName: "Sandy Store",
    storeTagline: "A considered collection for the everyday",
    supportEmail: "",
    supportPhone: "",
    currency: "INR",
    defaultNavbarPosition: "top",
    homepageSections: {
      showMoodBar: true,
      showCategories: true,
      showFlashSales: true,
      showNewArrivals: true,
      showBestSellers: true,
      showTrending: true,
      showCollections: true,
      showTryOnSpotlight: true,
      showRecentlyViewed: true,
    },
    shipping: { flatRate: 99, freeShippingThreshold: 1999, expressRate: 249, estimatedDays: "3–5 business days" },
    tax: { enabled: true, ratePercent: 12, label: "GST" },
    payments: { enableCOD: true, enableRazorpay: true, enableUPI: true },
  });

  useEffect(() => {
    if (settings) {
      setForm({
        storeName: settings.storeName || "Sandy Store",
        storeTagline: settings.storeTagline || "",
        supportEmail: settings.supportEmail || "",
        supportPhone: settings.supportPhone || "",
        currency: settings.currency || "INR",
        defaultNavbarPosition: settings.defaultNavbarPosition || "top",
        homepageSections: { ...form.homepageSections, ...(settings.homepageSections || {}) },
        shipping: { ...form.shipping, ...(settings.shipping || {}) },
        tax: { ...form.tax, ...(settings.tax || {}) },
        payments: { ...form.payments, ...(settings.payments || {}) },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(form).unwrap();
      toast.success("Store settings saved");
    } catch (err) {
      toast.error(err?.data?.message || "Could not update settings");
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><Settings2 size={13} /> Configuration</p>
            <h1>Store, Shipping &amp; Payment Settings</h1>
            <p className="admin-subtitle">Control shipping thresholds, taxes, payment options, and default storefront navigation.</p>
          </div>
        </div>

        {isLoading ? (
          <p className="loading-state">Loading settings…</p>
        ) : (
          <section className="management-panel">
            <form className="management-form" onSubmit={handleSave}>
              <h3>General &amp; Navigation</h3>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="st-name">Store name</label>
                  <input id="st-name" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="st-nav">Default global navbar layout</label>
                  <select id="st-nav" value={form.defaultNavbarPosition} onChange={(e) => setForm({ ...form, defaultNavbarPosition: e.target.value })}>
                    <option value="top">Top Navbar</option>
                    <option value="left">Left Sidebar</option>
                    <option value="bottom">Bottom Dock</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="st-email">Support email</label>
                  <input id="st-email" value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="st-phone">Support phone</label>
                  <input id="st-phone" value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} />
                </div>
              </div>

              <h3>Shipping &amp; Delivery</h3>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="sh-flat">Standard shipping fee (₹)</label>
                  <input
                    id="sh-flat"
                    type="number"
                    min="0"
                    value={form.shipping.flatRate}
                    onChange={(e) => setForm({ ...form, shipping: { ...form.shipping, flatRate: Number(e.target.value) } })}
                  />
                </div>
                <div>
                  <label htmlFor="sh-free">Free shipping threshold (₹)</label>
                  <input
                    id="sh-free"
                    type="number"
                    min="0"
                    value={form.shipping.freeShippingThreshold}
                    onChange={(e) => setForm({ ...form, shipping: { ...form.shipping, freeShippingThreshold: Number(e.target.value) } })}
                  />
                </div>
                <div>
                  <label htmlFor="sh-days">Estimated delivery window</label>
                  <input
                    id="sh-days"
                    value={form.shipping.estimatedDays}
                    onChange={(e) => setForm({ ...form, shipping: { ...form.shipping, estimatedDays: e.target.value } })}
                  />
                </div>
              </div>

              <h3>Tax &amp; Payments</h3>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="tx-label">Tax label</label>
                  <input id="tx-label" value={form.tax.label} onChange={(e) => setForm({ ...form, tax: { ...form.tax, label: e.target.value } })} />
                </div>
                <div>
                  <label htmlFor="tx-rate">Tax rate (%)</label>
                  <input
                    id="tx-rate"
                    type="number"
                    min="0"
                    max="50"
                    value={form.tax.ratePercent}
                    onChange={(e) => setForm({ ...form, tax: { ...form.tax, ratePercent: Number(e.target.value) } })}
                  />
                </div>
              </div>

              <div className="settings-toggles">
                <label className="filter-check">
                  <input type="checkbox" checked={form.tax.enabled} onChange={(e) => setForm({ ...form, tax: { ...form.tax, enabled: e.target.checked } })} />
                  <span>Enable tax calculation</span>
                </label>
                <label className="filter-check">
                  <input type="checkbox" checked={form.payments.enableCOD} onChange={(e) => setForm({ ...form, payments: { ...form.payments, enableCOD: e.target.checked } })} />
                  <span>Cash on Delivery</span>
                </label>
                <label className="filter-check">
                  <input type="checkbox" checked={form.payments.enableRazorpay} onChange={(e) => setForm({ ...form, payments: { ...form.payments, enableRazorpay: e.target.checked } })} />
                  <span>Razorpay Online</span>
                </label>
                <label className="filter-check">
                  <input type="checkbox" checked={form.payments.enableUPI} onChange={(e) => setForm({ ...form, payments: { ...form.payments, enableUPI: e.target.checked } })} />
                  <span>UPI Payments</span>
                </label>
              </div>

              <h3>Homepage Sections Visibility</h3>
              <div className="settings-toggles">
                {[
                  ["showMoodBar", "Shop by Mood Bar"],
                  ["showCategories", "Dynamic Categories"],
                  ["showFlashSales", "Flash Sales & Offers"],
                  ["showNewArrivals", "New Arrivals"],
                  ["showTrending", "Best Sellers & Trending"],
                  ["showCollections", "Featured Collections"],
                  ["showTryOnSpotlight", "AI Try-On Spotlight"],
                  ["showRecentlyViewed", "Recently Viewed"],
                ].map(([key, label]) => (
                  <label key={key} className="filter-check">
                    <input
                      type="checkbox"
                      checked={form.homepageSections?.[key] !== false}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          homepageSections: { ...form.homepageSections, [key]: e.target.checked },
                        })
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <button type="submit" className="button-primary" disabled={saving}>
                <Save size={15} /> {saving ? "Saving…" : "Save store settings"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
};

export default StoreSettingsPage;
