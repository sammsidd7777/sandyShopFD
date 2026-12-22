import { useState } from "react";
import { Link } from "react-router-dom";
import { Box, Flame, PackagePlus, Pencil, Star, Trash2, TrendingUp, X } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import { imageUrl } from "../../lib/api";
import {
  useDeleteProductMutation,
  useGetCatalogProductsQuery,
  useUpdateProductMutation,
} from "../../store/adminApi";

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value ?? 0);

const CheckProduct = () => {
  const { data: products = [], isLoading, error, refetch } = useGetCatalogProductsQuery();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [updateProduct, { isLoading: isSaving }] = useUpdateProductMutation();

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});

  const openEdit = (product) => {
    setEditing(product);
    setEditForm({
      productName: product.productName || "",
      productBrand: product.productBrand || "",
      productCategory: product.productCategory || "",
      productPrice: product.productPrice ?? 0,
      discountedPrice: product.discountedPrice ?? "",
      stockQuantity: product.stockQuantity ?? 0,
      garmentCategory: product.garmentCategory || "auto",
      fabric: product.fabric || "",
      model3dUrl: product.model3dUrl || "",
      isTrending: Boolean(product.isTrending),
      isBestSeller: Boolean(product.isBestSeller),
      isFlashSale: Boolean(product.isFlashSale),
      isFeatured: Boolean(product.isFeatured),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const form = new FormData();
      Object.entries(editForm).forEach(([k, v]) => {
        if (v !== "" && v !== undefined && v !== null) form.set(k, String(v));
      });
      await updateProduct({ id: editing._id, body: form }).unwrap();
      toast.success("Product updated");
      setEditing(null);
    } catch (err) {
      toast.error(err?.data?.message || "Could not update product");
    }
  };

  const quickToggle = async (product, field) => {
    const form = new FormData();
    form.set(field, String(!product[field]));
    try {
      await updateProduct({ id: product._id, body: form }).unwrap();
      toast.success("Merchandising tag updated");
    } catch (err) {
      toast.error(err?.data?.message || "Update failed");
    }
  };

  const handleDeleteProduct = async (item) => {
    if (!window.confirm(`Delete "${item.productName}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(item._id).unwrap();
      toast.success("Product deleted");
    } catch (requestError) {
      toast.error(requestError?.data?.message || "The product could not be deleted.");
    }
  };

  const visible = products.filter((p) =>
    `${p.productName} ${p.productBrand || ""} ${p.productCategory || ""}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow">Catalog &amp; Merchandising</p>
            <h1>Products ({products.length})</h1>
            <p className="admin-subtitle">Edit listings, manage stock, and tag Best Sellers, Trending, and Flash Sales.</p>
          </div>
          <div className="admin-inline-actions">
            <input
              type="search"
              className="search-control"
              placeholder="Filter products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Link className="button-primary" to="/admin/add/product">
              <PackagePlus size={16} /> Add product
            </Link>
          </div>
        </div>

        {error && (
          <div className="dashboard-error" role="alert">
            <span>{error?.data?.message || "Products could not be loaded."}</span>
            <button type="button" onClick={() => refetch()}>Retry</button>
          </div>
        )}

        {isLoading ? (
          <p className="loading-state" role="status">Loading products…</p>
        ) : visible.length === 0 ? (
          <section className="management-panel"><p className="empty-state">No product listings found.</p></section>
        ) : (
          <section className="admin-product-grid">
            {visible.map((product) => (
              <article className="admin-product-card" key={product._id}>
                <Link to={`/productDetail/${product._id}`} className="admin-product-image">
                  {product.model3dUrl && (
                    <span className="admin-product-3d-badge" title="3D GLB/GLTF model enabled">
                      <Box size={10} /> 3D
                    </span>
                  )}
                  {product.productImg?.[0] ? (
                    <img src={imageUrl(product.productImg[0])} alt={product.productName} loading="lazy" />
                  ) : (
                    <span>No image</span>
                  )}
                </Link>
                <div className="admin-product-copy">
                  <div>
                    <p>{product.productBrand || product.productCategory}</p>
                    <h2>{product.productName}</h2>
                  </div>
                  <div className="admin-product-meta">
                    <strong>{formatPrice(product.discountedPrice || product.productPrice)}</strong>
                    <span>{product.stockQuantity ?? 0} in stock</span>
                  </div>
                  <div className="merch-tag-row">
                    <button
                      type="button"
                      className={`merch-chip${product.isBestSeller ? " active" : ""}`}
                      onClick={() => quickToggle(product, "isBestSeller")}
                      title="Toggle Best Seller"
                    >
                      <Star size={11} /> Best
                    </button>
                    <button
                      type="button"
                      className={`merch-chip${product.isTrending ? " active" : ""}`}
                      onClick={() => quickToggle(product, "isTrending")}
                      title="Toggle Trending"
                    >
                      <TrendingUp size={11} /> Trend
                    </button>
                    <button
                      type="button"
                      className={`merch-chip${product.isFlashSale ? " active" : ""}`}
                      onClick={() => quickToggle(product, "isFlashSale")}
                      title="Toggle Flash Sale"
                    >
                      <Flame size={11} /> Flash
                    </button>
                  </div>
                  <div className="admin-inline-actions" style={{ marginTop: 8 }}>
                    <button type="button" className="management-secondary-button" style={{ flex: 1 }} onClick={() => openEdit(product)}>
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="product-delete-button"
                      style={{ flex: 1 }}
                      disabled={isDeleting}
                      onClick={() => handleDeleteProduct(product)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        {editing && (
          <div className="management-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}>
            <section className="management-modal" role="dialog" aria-modal="true">
              <div className="management-heading-row">
                <div>
                  <p className="eyebrow">Edit Product</p>
                  <h2>{editing.productName}</h2>
                </div>
                <button type="button" className="dashboard-icon-button" onClick={() => setEditing(null)}>
                  <X size={17} />
                </button>
              </div>
              <form className="management-form" onSubmit={handleSaveEdit}>
                <div className="management-form-grid">
                  <div>
                    <label>Name</label>
                    <input value={editForm.productName} onChange={(e) => setEditForm({ ...editForm, productName: e.target.value })} required />
                  </div>
                  <div>
                    <label>Brand</label>
                    <input value={editForm.productBrand} onChange={(e) => setEditForm({ ...editForm, productBrand: e.target.value })} />
                  </div>
                  <div>
                    <label>Category</label>
                    <input value={editForm.productCategory} onChange={(e) => setEditForm({ ...editForm, productCategory: e.target.value })} required />
                  </div>
                  <div>
                    <label>Price (₹)</label>
                    <input type="number" min="0" value={editForm.productPrice} onChange={(e) => setEditForm({ ...editForm, productPrice: Number(e.target.value) })} required />
                  </div>
                  <div>
                    <label>Sale Price (₹)</label>
                    <input type="number" min="0" value={editForm.discountedPrice} onChange={(e) => setEditForm({ ...editForm, discountedPrice: e.target.value })} />
                  </div>
                  <div>
                    <label>Stock</label>
                    <input type="number" min="0" value={editForm.stockQuantity} onChange={(e) => setEditForm({ ...editForm, stockQuantity: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label>Try-On Category</label>
                    <select value={editForm.garmentCategory} onChange={(e) => setEditForm({ ...editForm, garmentCategory: e.target.value })}>
                      <option value="auto">Auto-detect</option>
                      <option value="tops">Tops / Outerwear</option>
                      <option value="bottoms">Bottoms / Trousers</option>
                      <option value="one-pieces">One-Pieces / Dresses</option>
                    </select>
                  </div>
                  <div>
                    <label>Fabric Composition</label>
                    <input value={editForm.fabric} onChange={(e) => setEditForm({ ...editForm, fabric: e.target.value })} placeholder="100% Cashmere" />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label>3D Model URL (.glb / .gltf)</label>
                    <input value={editForm.model3dUrl} onChange={(e) => setEditForm({ ...editForm, model3dUrl: e.target.value })} placeholder="https://... or uploaded filename.glb" />
                  </div>
                </div>
                <div className="settings-toggles">
                  <label className="filter-check"><input type="checkbox" checked={editForm.isBestSeller} onChange={(e) => setEditForm({ ...editForm, isBestSeller: e.target.checked })} /><span>Best Seller</span></label>
                  <label className="filter-check"><input type="checkbox" checked={editForm.isTrending} onChange={(e) => setEditForm({ ...editForm, isTrending: e.target.checked })} /><span>Trending</span></label>
                  <label className="filter-check"><input type="checkbox" checked={editForm.isFlashSale} onChange={(e) => setEditForm({ ...editForm, isFlashSale: e.target.checked })} /><span>Flash Sale</span></label>
                  <label className="filter-check"><input type="checkbox" checked={editForm.isFeatured} onChange={(e) => setEditForm({ ...editForm, isFeatured: e.target.checked })} /><span>Featured</span></label>
                </div>
                <div className="management-modal-actions">
                  <button type="button" className="management-secondary-button" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="button-primary" disabled={isSaving}>{isSaving ? "Saving…" : "Save changes"}</button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default CheckProduct;
