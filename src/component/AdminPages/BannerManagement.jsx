import { useState } from "react";
import { Image, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import { imageUrl } from "../../lib/api";
import {
  useCreateBannerMutation,
  useDeleteBannerMutation,
  useGetAdminBannersQuery,
  useUpdateBannerMutation,
} from "../../store/adminApi";

const BannerManagement = () => {
  const { data: banners = [], isLoading } = useGetAdminBannersQuery();
  const [createBanner, { isLoading: saving }] = useCreateBannerMutation();
  const [updateBanner] = useUpdateBannerMutation();
  const [deleteBanner] = useDeleteBannerMutation();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("Discover");
  const [href, setHref] = useState("/shop");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("title", title);
    form.set("subtitle", subtitle);
    form.set("ctaText", ctaText);
    form.set("href", href);
    try {
      await createBanner(form).unwrap();
      toast.success("Banner published");
      setTitle("");
      setSubtitle("");
      setCtaText("Discover");
      setHref("/shop");
      e.currentTarget.reset();
    } catch (err) {
      toast.error(err?.data?.message || "Could not create banner");
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><Image size={13} /> Homepage Merchandising</p>
            <h1>Banners &amp; Hero Promotions</h1>
            <p className="admin-subtitle">Manage promotional cards and hero campaigns displayed on the storefront.</p>
          </div>
        </div>

        <div className="admin-split-grid">
          <section className="management-panel">
            <h2>Add promotional banner</h2>
            <form className="management-form" onSubmit={handleSubmit} encType="multipart/form-data">
              <div>
                <label htmlFor="bn-title">Banner headline</label>
                <input id="bn-title" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Autumn Studio Capsule" />
              </div>
              <div>
                <label htmlFor="bn-sub">Subtitle</label>
                <input id="bn-sub" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Up to 30% off seasonal drops" />
              </div>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="bn-cta">CTA label</label>
                  <input id="bn-cta" value={ctaText} onChange={(e) => setCtaText(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="bn-href">Target URL</label>
                  <input id="bn-href" value={href} onChange={(e) => setHref(e.target.value)} />
                </div>
              </div>
              <div>
                <label htmlFor="bn-img">Banner image</label>
                <input id="bn-img" name="image" type="file" accept="image/*" required />
              </div>
              <button type="submit" className="button-primary" disabled={saving}>
                <Plus size={15} /> Publish banner
              </button>
            </form>
          </section>

          <section className="management-panel">
            <h2>Live banners ({banners.length})</h2>
            {isLoading ? (
              <p className="loading-state">Loading banners…</p>
            ) : banners.length === 0 ? (
              <p className="empty-state">No banners configured.</p>
            ) : (
              <div className="admin-list-stack">
                {banners.map((b) => (
                  <article key={b._id} className="admin-entity-row">
                    <div className="admin-entity-main">
                      <img src={imageUrl(b.imageUrl)} alt={b.title} className="admin-thumb" />
                      <div>
                        <strong>{b.title}</strong>
                        <small>{b.subtitle || b.href}</small>
                      </div>
                    </div>
                    <div className="admin-entity-actions">
                      <button
                        type="button"
                        className={`status-toggle ${b.isActive ? "active" : ""}`}
                        onClick={() => updateBanner({ id: b._id, body: { isActive: !b.isActive } })}
                      >
                        {b.isActive ? "Active" : "Hidden"}
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => deleteBanner(b._id)}>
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

export default BannerManagement;
