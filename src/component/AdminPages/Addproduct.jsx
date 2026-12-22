import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import AdminPlane from "./AdminPlane";
import {
  useCreateProductMutation,
  useGetAdminCategoriesQuery,
  useGetAdminMoodsQuery,
} from "../../store/adminApi";

const Addproduct = () => {
  const [status, setStatus] = useState({ type: "", message: "" });
  const [createProduct, { isLoading: submitting }] = useCreateProductMutation();
  const { data: catData } = useGetAdminCategoriesQuery();
  const { data: moods = [] } = useGetAdminMoodsQuery();
  const [selectedMoods, setSelectedMoods] = useState([]);
  const [variants, setVariants] = useState([{ size: "M", color: "Black", sku: "", stockQuantity: 10 }]);

  const categories = catData?.categories ?? [];

  const toggleMood = (slug) => {
    setSelectedMoods((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const updateVariant = (idx, field, value) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v)));
  };

  async function submitHandler(e) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    form.set("moods", selectedMoods.join(","));
    const cleanVariants = variants
      .filter((v) => v.size || v.color || v.sku)
      .map((v) => ({
        size: v.size.trim(),
        color: v.color.trim(),
        sku: v.sku.trim(),
        stockQuantity: Number(v.stockQuantity) || 0,
      }));
    form.set("variants", JSON.stringify(cleanVariants));

    setStatus({ type: "", message: "" });
    try {
      await createProduct(form).unwrap();
      formElement.reset();
      setSelectedMoods([]);
      setVariants([{ size: "M", color: "Black", sku: "", stockQuantity: 10 }]);
      setStatus({ type: "success", message: "Product published to storefront catalog" });
    } catch (error) {
      setStatus({ type: "error", message: error?.data?.message || "Product could not be saved." });
    }
  }

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow">Catalog</p>
            <h1>Add product</h1>
            <p className="admin-subtitle">Create a rich product listing with category, SKU, variants, and mood tags.</p>
          </div>
          <Link className="panel-link" to="/admin/admin-product">
            View product catalog <span aria-hidden="true">→</span>
          </Link>
        </div>

        <section className="management-panel admin-product-form-panel">
          <form className="management-form" onSubmit={submitHandler} encType="multipart/form-data">
            <div className="management-form-grid">
              <div>
                <label htmlFor="productName">Product Name</label>
                <input id="productName" name="productName" required placeholder="Air Jordan 1 Low" />
              </div>
              <div>
                <label htmlFor="productBrand">Brand</label>
                <input id="productBrand" name="productBrand" required placeholder="Nike" />
              </div>
              <div>
                <label htmlFor="productPrice">Price (₹)</label>
                <input id="productPrice" type="number" min="0" step="0.01" name="productPrice" required placeholder="8995" />
              </div>
              <div>
                <label htmlFor="discountedPrice">Sale Price (₹, optional)</label>
                <input id="discountedPrice" type="number" min="0" step="0.01" name="discountedPrice" placeholder="7499" />
              </div>
              <div>
                <label htmlFor="productCategory">Category</label>
                <input id="productCategory" name="productCategory" list="category-options" required placeholder="Sneakers" />
                <datalist id="category-options">
                  {categories.map((c) => <option key={c._id} value={c.name} />)}
                </datalist>
              </div>
              <div>
                <label htmlFor="productType">Product Type</label>
                <input id="productType" name="productType" required placeholder="Footwear / Apparel" />
              </div>
              <div>
                <label htmlFor="sku">Primary SKU</label>
                <input id="sku" name="sku" placeholder="SND-AJ1-BLK" />
              </div>
              <div>
                <label htmlFor="stockQuantity">Opening Stock</label>
                <input id="stockQuantity" type="number" min="0" name="stockQuantity" defaultValue="15" />
              </div>
            </div>

            <div>
              <label htmlFor="productDescription">Description</label>
              <textarea id="productDescription" name="productDescription" rows={3} required placeholder="Material, fit, and key craft details" />
            </div>

            <div className="management-form-grid">
              <div>
                <label htmlFor="garmentCategory">AI Try-On Garment Category</label>
                <select id="garmentCategory" name="garmentCategory" defaultValue="auto">
                  <option value="auto">Auto-detect</option>
                  <option value="tops">Tops / Coats / Blazers / Shirts</option>
                  <option value="bottoms">Bottoms / Trousers / Skirts</option>
                  <option value="one-pieces">One-Pieces / Dresses / Jumpsuits</option>
                </select>
              </div>
              <div>
                <label htmlFor="fabric">Fabric &amp; Material Composition</label>
                <input id="fabric" name="fabric" placeholder="100% Virgin Italian Wool" />
              </div>
              <div>
                <label htmlFor="model3dUrl">3D Model URL (optional .glb/.gltf HTTPS URL)</label>
                <input id="model3dUrl" name="model3dUrl" placeholder="https://cdn.example.com/garment.glb" />
              </div>
              <div>
                <label htmlFor="model3d">Or Upload 3D Model (.glb / .gltf, max 25MB)</label>
                <input id="model3d" type="file" name="model3d" accept=".glb,.gltf" />
              </div>
            </div>

            {moods.length > 0 && (
              <div>
                <label>Shop by Mood tags</label>
                <div className="mood-tag-picker">
                  {moods.map((m) => (
                    <button
                      key={m._id}
                      type="button"
                      className={`mood-pill${selectedMoods.includes(m.slug) ? " active" : ""}`}
                      onClick={() => toggleMood(m.slug)}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="management-heading-row" style={{ marginBottom: 8 }}>
                <label>Variants (Sizes &amp; Colours)</label>
                <button
                  type="button"
                  className="management-secondary-button"
                  onClick={() => setVariants((v) => [...v, { size: "", color: "", sku: "", stockQuantity: 5 }])}
                >
                  <Plus size={14} /> Add variant
                </button>
              </div>
              <div className="variant-builder">
                {variants.map((v, idx) => (
                  <div key={idx} className="variant-builder-row">
                    <input placeholder="Size (e.g. UK 8 / M)" value={v.size} onChange={(e) => updateVariant(idx, "size", e.target.value)} />
                    <input placeholder="Color" value={v.color} onChange={(e) => updateVariant(idx, "color", e.target.value)} />
                    <input placeholder="Variant SKU" value={v.sku} onChange={(e) => updateVariant(idx, "sku", e.target.value)} />
                    <input type="number" min="0" placeholder="Stock" value={v.stockQuantity} onChange={(e) => updateVariant(idx, "stockQuantity", e.target.value)} />
                    <button type="button" className="icon-btn danger" onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="productImg">Product Images</label>
              <input
                id="productImg"
                type="file"
                multiple
                name="productImg"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
              />
            </div>

            <button type="submit" className="button-primary" disabled={submitting}>
              {submitting ? "Publishing…" : "Publish product"}
            </button>
            {status.message && (
              <p className={status.type === "error" ? "error-state" : "success-state"} role={status.type === "error" ? "alert" : "status"}>
                {status.message}
              </p>
            )}
          </form>
        </section>
      </main>
    </div>
  );
};

export default Addproduct;
