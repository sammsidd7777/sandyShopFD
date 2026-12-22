import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import MoodBar from "../component/MoodBar";
import ProductCard from "../component/ProductCard";
import DemoModeNotice from "../component/DemoModeNotice";
import { apiRequest } from "../lib/api";
import { handleAddToCart, handleAddToWish } from "./helperCart";
import { resolveStorefront } from "../lib/demoStorefront";
import { useMood } from "../context/MoodContext";

const PAGE_SIZE = 12;

const ShopPage = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialMood = searchParams.get("mood") || "";
  const { activeMood, selectMood, matchesMood } = useMood();

  const [products, setProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [filterByMood, setFilterByMood] = useState(Boolean(initialMood));
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    if (initialMood) selectMood(initialMood);
  }, [initialMood, selectMood]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/products/all").catch(() => ({ data: null })),
      apiRequest("/categories").catch(() => ({ data: { categories: [] } })),
    ])
      .then(([prodRes, catRes]) => {
        if (!active) return;
        const storefront = resolveStorefront(prodRes.data);
        setProducts(storefront.products);
        setDemoMode(storefront.demoMode);
        setDbCategories(catRes.data?.categories || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const names = new Set([
      ...dbCategories.map((c) => c.name),
      ...products.map((p) => p.productCategory).filter(Boolean),
    ]);
    return [...names].sort();
  }, [dbCategories, products]);

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.productBrand).filter(Boolean))].sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : null;
    const filtered = products.filter((product) => {
      const effectivePrice = product.discountedPrice || product.productPrice;
      const matchesCat =
        category === "all" ||
        (product.productCategory || "").toLowerCase() === category.toLowerCase();
      const matchesBrand =
        brand === "all" || (product.productBrand || "").toLowerCase() === brand.toLowerCase();
      const matchesMaxPrice = !maxP || effectivePrice <= maxP;
      const matchesStock = !inStockOnly || (product.stockQuantity ?? 1) > 0;
      const matchesMoodFilter = !filterByMood || !activeMood || matchesMood(product, activeMood);
      const searchable = `${product.productName} ${product.productBrand ?? ""} ${product.productCategory ?? ""} ${product.productType ?? ""}`.toLowerCase();
      return (
        matchesCat &&
        matchesBrand &&
        matchesMaxPrice &&
        matchesStock &&
        matchesMoodFilter &&
        (!query || searchable.includes(query))
      );
    });

    if (sort === "price-low") filtered.sort((a, b) => (a.discountedPrice || a.productPrice) - (b.discountedPrice || b.productPrice));
    if (sort === "price-high") filtered.sort((a, b) => (b.discountedPrice || b.productPrice) - (a.discountedPrice || a.productPrice));
    if (sort === "newest") filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    if (sort === "name") filtered.sort((a, b) => a.productName.localeCompare(b.productName));
    return filtered;
  }, [products, search, category, brand, maxPrice, inStockOnly, filterByMood, activeMood, matchesMood, sort]);

  const pageCount = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const visibleProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const updateFilter = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  return (
    <>
      <Header />
      <main className="collection-page">
        <div className="content-wrap">
          <MoodBar compact />

          <div className="page-heading">
            <p className="eyebrow">{activeMood ? `${activeMood.name} Collection` : "The collection"}</p>
            <h1>{activeMood ? activeMood.tagline || `${activeMood.name} Edit` : "Made for every day."}</h1>
            <p>Filter by category, brand, price, availability, or your active mood.</p>
          </div>

          {demoMode && <DemoModeNotice />}

          <div className="catalog-toolbar">
            <div className="catalog-controls catalog-controls-wrap">
              <input
                className="search-control"
                type="search"
                aria-label="Search products"
                placeholder="Search by name, brand or style"
                value={search}
                onChange={updateFilter(setSearch)}
              />
              <select className="select-control" aria-label="Filter by category" value={category} onChange={updateFilter(setCategory)}>
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              <select className="select-control" aria-label="Filter by brand" value={brand} onChange={updateFilter(setBrand)}>
                <option value="all">All brands</option>
                {brands.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              <input
                className="select-control"
                type="number"
                min="0"
                placeholder="Max price (₹)"
                aria-label="Maximum price"
                value={maxPrice}
                onChange={updateFilter(setMaxPrice)}
                style={{ width: 145 }}
              />
              <select className="select-control" aria-label="Sort products" value={sort} onChange={updateFilter(setSort)}>
                <option value="featured">Featured</option>
                <option value="newest">Newest first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
              <label className="filter-check">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => { setInStockOnly(e.target.checked); setPage(1); }}
                />
                <span>In stock</span>
              </label>
              {activeMood && (
                <label className="filter-check">
                  <input
                    type="checkbox"
                    checked={filterByMood}
                    onChange={(e) => { setFilterByMood(e.target.checked); setPage(1); }}
                  />
                  <span>Match {activeMood.name}</span>
                </label>
              )}
            </div>
            <p className="result-count" aria-live="polite">
              {loading ? "Loading collection…" : `${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"}`}
            </p>
          </div>

          {!loading && visibleProducts.length === 0 ? (
            <div className="empty-state">
              <p>No products match your current filters.</p>
              <button
                type="button"
                className="button-primary"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setBrand("all");
                  setMaxPrice("");
                  setInStockOnly(false);
                  setFilterByMood(false);
                  setPage(1);
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onAddToWish={handleAddToWish}
                />
              ))}
            </div>
          )}

          {pageCount > 1 && (
            <nav className="pagination" aria-label="Collection pages">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span>Page {page} of {pageCount}</span>
              <button type="button" disabled={page >= pageCount} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ShopPage;
