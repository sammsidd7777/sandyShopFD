import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { History, PackagePlus, Search, X } from "lucide-react";
import AdminPlane from "./AdminPlane";
import {
  useAdjustInventoryMutation,
  useGetInventoryMovementsQuery,
  useGetInventoryQuery,
} from "../../store/adminApi";

const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(value ?? 0);

const InventoryManagement = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [stockStatus, setStockStatus] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [historyId, setHistoryId] = useState("");
  const [change, setChange] = useState("");
  const [threshold, setThreshold] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const params = useMemo(() => ({
    page,
    limit: 20,
    search,
    stockStatus,
    sortBy: "stockQuantity",
    sortOrder,
  }), [page, search, stockStatus, sortOrder]);
  const { data, isLoading, isFetching, error, refetch } = useGetInventoryQuery(params);
  const [adjustInventory, { isLoading: isSaving }] = useAdjustInventoryMutation();
  const { data: movements, isLoading: isHistoryLoading, error: historyError } =
    useGetInventoryMovementsQuery({ id: historyId }, { skip: !historyId });
  const products = data?.products ?? [];
  const summary = data?.summary ?? { units: 0, value: 0, lowStock: 0, outOfStock: 0 };

  const openAdjustment = (product) => {
    setSelectedProduct(product);
    setChange("");
    setThreshold(String(product.lowStockThreshold ?? 5));
    setNote("");
    setFormError("");
  };

  const saveAdjustment = async (event) => {
    event.preventDefault();
    const parsedChange = change === "" ? 0 : Number(change);
    const parsedThreshold = threshold === "" ? undefined : Number(threshold);
    if ((!Number.isInteger(parsedChange) || parsedChange === 0) && parsedThreshold === undefined) {
      setFormError("Add or remove stock, or update the low-stock threshold.");
      return;
    }
    if (parsedThreshold !== undefined && (!Number.isInteger(parsedThreshold) || parsedThreshold < 0)) {
      setFormError("Enter a non-negative whole-number threshold.");
      return;
    }
    try {
      await adjustInventory({
        id: selectedProduct._id,
        change: parsedChange,
        lowStockThreshold: parsedThreshold,
        note,
      }).unwrap();
      setSelectedProduct(null);
    } catch (requestError) {
      setFormError(requestError?.data?.message || "Could not update inventory.");
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow">Store management</p>
            <h1>Inventory</h1>
            <p className="admin-subtitle">Live stock, low-stock thresholds and a recorded movement history.</p>
          </div>
          <Link className="panel-link" to="/admin/add/product"><PackagePlus size={16} /> Add product</Link>
        </div>

        <section className="inventory-summary-grid" aria-label="Inventory summary">
          <article><span>Units on hand</span><strong>{new Intl.NumberFormat("en-IN").format(summary.units)}</strong></article>
          <article><span>Stock value</span><strong>{money(summary.value)}</strong></article>
          <article><span>Low stock</span><strong>{summary.lowStock}</strong></article>
          <article><span>Out of stock</span><strong>{summary.outOfStock}</strong></article>
        </section>

        <section className="management-panel inventory-panel">
          <div className="management-heading-row">
            <div>
              <h2>Product stock</h2>
              <p>{data?.pagination?.total ?? 0} products · {isFetching ? "Refreshing…" : "Current inventory"}</p>
            </div>
            <Link className="panel-link" to="/admin/admin-product">Product catalog <span aria-hidden="true">→</span></Link>
          </div>
          <div className="inventory-toolbar">
            <label className="inventory-search"><Search size={16} /><span className="sr-only">Search inventory</span>
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search product, SKU or category" />
            </label>
            <select aria-label="Filter inventory by stock" value={stockStatus} onChange={(event) => { setStockStatus(event.target.value); setPage(1); }}>
              <option value="">All stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
              <option value="in_stock">Healthy stock</option>
            </select>
            <button type="button" className="management-secondary-button" onClick={() => setSortOrder((value) => value === "asc" ? "desc" : "asc")}>
              Stock {sortOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>
          {error && <div className="dashboard-error" role="alert"><span>{error?.data?.message || "Inventory could not be loaded."}</span><button type="button" onClick={() => refetch()}>Retry</button></div>}
          {isLoading ? <p className="loading-state" role="status">Loading inventory…</p> : products.length === 0 ? (
            <p className="empty-state">{search || stockStatus ? "No products match these filters." : "No products are available."}</p>
          ) : (
            <div className="dashboard-table-scroll">
              <table className="dashboard-table inventory-table">
                <thead><tr><th>Product</th><th>SKU / category</th><th>Available</th><th>Threshold</th><th>Stock value</th><th>Source</th><th>Manage</th></tr></thead>
                <tbody>
                  {products.map((product) => {
                    const quantity = product.stockQuantity ?? 0;
                    const low = quantity <= (product.lowStockThreshold ?? 5);
                    return (
                      <tr key={product._id}>
                        <td className="table-primary">{product.productName}<small>{product.productBrand || "—"}</small></td>
                        <td>{product.sku || product.productCategory || "—"}</td>
                        <td><span className={`stock-state ${quantity === 0 ? "empty" : low ? "low" : "healthy"}`}>{quantity} {quantity === 1 ? "unit" : "units"}</span></td>
                        <td>{product.lowStockThreshold ?? 5}</td>
                        <td>{money(quantity * product.productPrice)}</td>
                        <td><span className={`source-pill ${product.isDemo ? "source-demo" : "source-live"}`}>{product.isDemo ? "Demo" : "Live"}</span></td>
                        <td>
                          <div className="inventory-actions">
                            <button type="button" onClick={() => openAdjustment(product)}>Adjust</button>
                            <button type="button" aria-label={`View stock history for ${product.productName}`} onClick={() => setHistoryId(product._id)}><History size={15} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!!data?.pagination?.pages && data.pagination.pages > 1 && (
            <div className="management-pagination">
              <span>Page {page} of {data.pagination.pages}</span>
              <div>
                <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
                <button type="button" disabled={page >= data.pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button>
              </div>
            </div>
          )}
        </section>

        {selectedProduct && (
          <div className="management-modal-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) setSelectedProduct(null);
          }}>
            <section className="management-modal inventory-modal" role="dialog" aria-modal="true" aria-labelledby="inventory-adjust-title">
              <div className="management-heading-row">
                <div><h2 id="inventory-adjust-title">Adjust stock</h2><p>{selectedProduct.productName}</p></div>
                <button type="button" className="dashboard-icon-button" aria-label="Close" onClick={() => setSelectedProduct(null)}><X size={17} /></button>
              </div>
              <form className="management-form" onSubmit={saveAdjustment}>
                <label htmlFor="stock-change">Units to add or remove</label>
                <input id="stock-change" type="number" step="1" value={change} onChange={(event) => setChange(event.target.value)} placeholder="Positive to add, negative to remove" />
                <small>Current stock: {selectedProduct.stockQuantity ?? 0}. Removing more than available is rejected.</small>
                <label htmlFor="low-stock-threshold">Low-stock alert threshold</label>
                <input id="low-stock-threshold" type="number" min="0" step="1" value={threshold} onChange={(event) => setThreshold(event.target.value)} required />
                <label htmlFor="stock-note">Reason / note</label>
                <input id="stock-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={240} placeholder="Optional" />
                {formError && <p className="error-state" role="alert">{formError}</p>}
                <div className="management-modal-actions">
                  <button type="button" className="management-secondary-button" onClick={() => setSelectedProduct(null)} disabled={isSaving}>Cancel</button>
                  <button type="submit" className="button-primary" disabled={isSaving}>{isSaving ? "Saving…" : "Save stock"}</button>
                </div>
              </form>
            </section>
          </div>
        )}

        {historyId && (
          <div className="management-modal-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setHistoryId("");
          }}>
            <section className="management-modal inventory-modal" role="dialog" aria-modal="true" aria-labelledby="inventory-history-title">
              <div className="management-heading-row">
                <div><h2 id="inventory-history-title">Stock movement history</h2><p>{products.find((item) => item._id === historyId)?.productName || "Product"}</p></div>
                <button type="button" className="dashboard-icon-button" aria-label="Close history" onClick={() => setHistoryId("")}><X size={17} /></button>
              </div>
              {historyError && <p className="error-state" role="alert">{historyError?.data?.message || "History could not be loaded."}</p>}
              {isHistoryLoading ? <p className="loading-state" role="status">Loading movements…</p> : !movements?.length ? <p className="empty-state">No stock movements recorded yet.</p> : (
                <div className="inventory-history-list">
                  {movements.map((movement) => (
                    <article key={movement._id}>
                      <div><b>{movement.type}</b><small>{movement.note || movement.actorId?.name || "Inventory event"}</small></div>
                      <strong className={movement.quantityChange > 0 ? "positive" : "negative"}>{movement.quantityChange > 0 ? "+" : ""}{movement.quantityChange}</strong>
                      <time>{new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(movement.createdAt))}</time>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default InventoryManagement;
