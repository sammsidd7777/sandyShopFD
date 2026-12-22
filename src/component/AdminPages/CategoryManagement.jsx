import { useState } from "react";
import { FolderTree, Layers, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import { imageUrl } from "../../lib/api";
import {
  useCreateBrandMutation,
  useCreateCategoryMutation,
  useCreateCollectionMutation,
  useDeleteBrandMutation,
  useDeleteCategoryMutation,
  useDeleteCollectionMutation,
  useGetAdminBrandsQuery,
  useGetAdminCategoriesQuery,
  useGetAdminCollectionsQuery,
  useUpdateBrandMutation,
  useUpdateCategoryMutation,
  useUpdateCollectionMutation,
} from "../../store/adminApi";

const CategoryManagement = () => {
  const [tab, setTab] = useState("categories");

  // Categories
  const { data: catData, isLoading: loadingCats } = useGetAdminCategoriesQuery();
  const [createCategory, { isLoading: savingCat }] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const categories = catData?.categories ?? [];

  const [editingCat, setEditingCat] = useState(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catParent, setCatParent] = useState("");
  const [catOrder, setCatOrder] = useState(0);
  const [catActive, setCatActive] = useState(true);

  // Brands
  const { data: brands = [] } = useGetAdminBrandsQuery();
  const [createBrand, { isLoading: savingBrand }] = useCreateBrandMutation();
  const [updateBrand] = useUpdateBrandMutation();
  const [deleteBrand] = useDeleteBrandMutation();
  const [brandName, setBrandName] = useState("");
  const [brandDesc, setBrandDesc] = useState("");

  // Collections
  const { data: collections = [] } = useGetAdminCollectionsQuery();
  const [createCollection, { isLoading: savingCol }] = useCreateCollectionMutation();
  const [updateCollection] = useUpdateCollectionMutation();
  const [deleteCollection] = useDeleteCollectionMutation();
  const [colName, setColName] = useState("");
  const [colDesc, setColDesc] = useState("");

  const resetCatForm = () => {
    setEditingCat(null);
    setCatName("");
    setCatSlug("");
    setCatDesc("");
    setCatParent("");
    setCatOrder(0);
    setCatActive(true);
  };

  const startEditCat = (cat) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDesc(cat.description || "");
    setCatParent(cat.parentCategory || "");
    setCatOrder(cat.displayOrder || 0);
    setCatActive(cat.isActive !== false);
  };

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("name", catName);
    form.set("slug", catSlug);
    form.set("description", catDesc);
    form.set("parentCategory", catParent);
    form.set("displayOrder", String(catOrder));
    form.set("isActive", String(catActive));
    try {
      if (editingCat) {
        await updateCategory({ id: editingCat._id, body: form }).unwrap();
        toast.success("Category updated");
      } else {
        await createCategory(form).unwrap();
        toast.success("Category created");
      }
      e.currentTarget.reset();
      resetCatForm();
    } catch (err) {
      toast.error(err?.data?.message || "Could not save category");
    }
  };

  const toggleCatActive = async (cat) => {
    const form = new FormData();
    form.set("isActive", String(!cat.isActive));
    await updateCategory({ id: cat._id, body: form }).unwrap();
    toast.success(`${cat.name} ${!cat.isActive ? "enabled" : "disabled"}`);
  };

  const handleBrandSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("name", brandName);
    form.set("description", brandDesc);
    try {
      await createBrand(form).unwrap();
      toast.success("Brand created");
      setBrandName("");
      setBrandDesc("");
      e.currentTarget.reset();
    } catch (err) {
      toast.error(err?.data?.message || "Could not create brand");
    }
  };

  const handleCollectionSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("name", colName);
    form.set("description", colDesc);
    try {
      await createCollection(form).unwrap();
      toast.success("Collection created");
      setColName("");
      setColDesc("");
      e.currentTarget.reset();
    } catch (err) {
      toast.error(err?.data?.message || "Could not create collection");
    }
  };

  const getParentName = (parentId) => categories.find((c) => c._id === parentId)?.name || "Root";

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow">Catalog architecture</p>
            <h1>Categories, Brands &amp; Collections</h1>
            <p className="admin-subtitle">Manage nested categories, storefront images, brands, and curated collections.</p>
          </div>
          <div className="admin-tab-pills" role="tablist">
            <button type="button" className={tab === "categories" ? "active" : ""} onClick={() => setTab("categories")}>
              <FolderTree size={15} /> Categories ({categories.length})
            </button>
            <button type="button" className={tab === "brands" ? "active" : ""} onClick={() => setTab("brands")}>
              <Tag size={15} /> Brands ({brands.length})
            </button>
            <button type="button" className={tab === "collections" ? "active" : ""} onClick={() => setTab("collections")}>
              <Layers size={15} /> Collections ({collections.length})
            </button>
          </div>
        </div>

        {tab === "categories" && (
          <div className="admin-split-grid">
            <section className="management-panel">
              <h2>{editingCat ? `Edit "${editingCat.name}"` : "Create category / subcategory"}</h2>
              <form className="management-form" onSubmit={handleCatSubmit} encType="multipart/form-data">
                <div className="management-form-grid">
                  <div>
                    <label htmlFor="cat-name">Category name</label>
                    <input id="cat-name" value={catName} onChange={(e) => setCatName(e.target.value)} required placeholder="e.g. Sneakers" />
                  </div>
                  <div>
                    <label htmlFor="cat-slug">Slug (auto if blank)</label>
                    <input id="cat-slug" value={catSlug} onChange={(e) => setCatSlug(e.target.value)} placeholder="sneakers" />
                  </div>
                </div>
                <div className="management-form-grid">
                  <div>
                    <label htmlFor="cat-parent">Parent category (nested)</label>
                    <select id="cat-parent" value={catParent} onChange={(e) => setCatParent(e.target.value)}>
                      <option value="">None (Top-level category)</option>
                      {categories
                        .filter((c) => c._id !== editingCat?._id)
                        .map((c) => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cat-order">Display order</label>
                    <input id="cat-order" type="number" value={catOrder} onChange={(e) => setCatOrder(Number(e.target.value))} />
                  </div>
                </div>
                <div>
                  <label htmlFor="cat-desc">Description</label>
                  <textarea id="cat-desc" rows={2} value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Short storefront description" />
                </div>
                <div className="management-form-grid">
                  <div>
                    <label htmlFor="cat-img">Category thumbnail</label>
                    <input id="cat-img" name="image" type="file" accept="image/*" />
                  </div>
                  <div>
                    <label htmlFor="cat-banner">Category banner</label>
                    <input id="cat-banner" name="bannerImage" type="file" accept="image/*" />
                  </div>
                </div>
                <label className="filter-check">
                  <input type="checkbox" checked={catActive} onChange={(e) => setCatActive(e.target.checked)} />
                  <span>Active on storefront</span>
                </label>
                <div className="admin-inline-actions">
                  <button type="submit" className="button-primary" disabled={savingCat}>
                    <Plus size={15} /> {editingCat ? "Update category" : "Create category"}
                  </button>
                  {editingCat && (
                    <button type="button" className="management-secondary-button" onClick={resetCatForm}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="management-panel">
              <h2>Category directory</h2>
              {loadingCats ? (
                <p className="loading-state">Loading categories…</p>
              ) : categories.length === 0 ? (
                <p className="empty-state">No categories yet. Create your first one.</p>
              ) : (
                <div className="admin-list-stack">
                  {categories.map((cat) => (
                    <article key={cat._id} className="admin-entity-row">
                      <div className="admin-entity-main">
                        {cat.image ? (
                          <img src={imageUrl(cat.image)} alt={cat.name} className="admin-thumb" />
                        ) : (
                          <span className="admin-thumb-fallback">{cat.name.slice(0, 2).toUpperCase()}</span>
                        )}
                        <div>
                          <strong>{cat.name}</strong>
                          <small>
                            /{cat.slug} · Parent: {getParentName(cat.parentCategory)} · {cat.productCount || 0} products
                          </small>
                        </div>
                      </div>
                      <div className="admin-entity-actions">
                        <button
                          type="button"
                          className={`status-toggle ${cat.isActive ? "active" : ""}`}
                          onClick={() => toggleCatActive(cat)}
                        >
                          {cat.isActive ? "Active" : "Disabled"}
                        </button>
                        <button type="button" className="icon-btn" onClick={() => startEditCat(cat)} title="Edit">
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={async () => {
                            if (!window.confirm(`Delete category "${cat.name}"?`)) return;
                            await deleteCategory(cat._id).unwrap();
                            toast.success("Category deleted");
                          }}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === "brands" && (
          <div className="admin-split-grid">
            <section className="management-panel">
              <h2>Add brand</h2>
              <form className="management-form" onSubmit={handleBrandSubmit} encType="multipart/form-data">
                <div>
                  <label htmlFor="brand-name">Brand name</label>
                  <input id="brand-name" value={brandName} onChange={(e) => setBrandName(e.target.value)} required placeholder="e.g. Nike" />
                </div>
                <div>
                  <label htmlFor="brand-desc">Description</label>
                  <textarea id="brand-desc" rows={2} value={brandDesc} onChange={(e) => setBrandDesc(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="brand-logo">Brand logo</label>
                  <input id="brand-logo" name="logo" type="file" accept="image/*" />
                </div>
                <button type="submit" className="button-primary" disabled={savingBrand}>Create brand</button>
              </form>
            </section>

            <section className="management-panel">
              <h2>Brands ({brands.length})</h2>
              <div className="admin-list-stack">
                {brands.map((b) => (
                  <article key={b._id} className="admin-entity-row">
                    <div className="admin-entity-main">
                      {b.logo ? <img src={imageUrl(b.logo)} alt={b.name} className="admin-thumb" /> : <span className="admin-thumb-fallback">{b.name.slice(0, 2).toUpperCase()}</span>}
                      <div>
                        <strong>{b.name}</strong>
                        <small>/{b.slug}</small>
                      </div>
                    </div>
                    <div className="admin-entity-actions">
                      <button
                        type="button"
                        className={`status-toggle ${b.isActive ? "active" : ""}`}
                        onClick={() => updateBrand({ id: b._id, body: { isActive: !b.isActive } })}
                      >
                        {b.isActive ? "Active" : "Hidden"}
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => deleteBrand(b._id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === "collections" && (
          <div className="admin-split-grid">
            <section className="management-panel">
              <h2>Create collection</h2>
              <form className="management-form" onSubmit={handleCollectionSubmit} encType="multipart/form-data">
                <div>
                  <label htmlFor="col-name">Collection name</label>
                  <input id="col-name" value={colName} onChange={(e) => setColName(e.target.value)} required placeholder="e.g. Summer Essentials" />
                </div>
                <div>
                  <label htmlFor="col-desc">Description</label>
                  <textarea id="col-desc" rows={2} value={colDesc} onChange={(e) => setColDesc(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="col-banner">Banner image</label>
                  <input id="col-banner" name="bannerImage" type="file" accept="image/*" />
                </div>
                <button type="submit" className="button-primary" disabled={savingCol}>Create collection</button>
              </form>
            </section>

            <section className="management-panel">
              <h2>Collections ({collections.length})</h2>
              <div className="admin-list-stack">
                {collections.map((c) => (
                  <article key={c._id} className="admin-entity-row">
                    <div className="admin-entity-main">
                      {c.bannerImage ? <img src={imageUrl(c.bannerImage)} alt={c.name} className="admin-thumb" /> : <span className="admin-thumb-fallback">{c.name.slice(0, 2).toUpperCase()}</span>}
                      <div>
                        <strong>{c.name}</strong>
                        <small>{c.productIds?.length || 0} linked products</small>
                      </div>
                    </div>
                    <div className="admin-entity-actions">
                      <button
                        type="button"
                        className={`status-toggle ${c.isActive ? "active" : ""}`}
                        onClick={() => updateCollection({ id: c._id, body: { isActive: !c.isActive } })}
                      >
                        {c.isActive ? "Active" : "Hidden"}
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => deleteCollection(c._id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default CategoryManagement;
