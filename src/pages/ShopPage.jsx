import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid, SlidersHorizontal, X } from "lucide-react";
import Header from "../component/Header";
import Footer from "../component/Footer";
import MoodBar from "../component/MoodBar";
import ProductCard from "../component/ProductCard";
import DemoModeNotice from "../component/DemoModeNotice";
import ScrollProgressHUD from "../component/luxury/ScrollProgressHUD";
import { SplitText } from "../component/luxury/AnimatedText";
import { apiRequest } from "../lib/api";
import { handleAddToCart, handleAddToWish } from "./helperCart";
import { resolveStorefront } from "../lib/demoStorefront";
import { useMood } from "../context/MoodContext";

const PAGE_SIZE = 12;

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialMood = searchParams.get("mood") || "";
  const initialQuery = searchParams.get("q") || "";
  const initialSort = searchParams.get("sort") || "featured";
  const { activeMood, selectMood, matchesMood } = useMood();

  const [products, setProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [filterByMood, setFilterByMood] = useState(Boolean(initialMood));
  const [sort, setSort] = useState(initialSort);
  const [columns, setColumns] = useState(4);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
    setSearch(searchParams.get("q") || "");
    setSort(searchParams.get("sort") || "featured");
    const moodParam = searchParams.get("mood");
    if (moodParam) {
      selectMood(moodParam);
      setFilterByMood(true);
    }
    setPage(1);
  }, [searchParams, selectMood]);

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
      const searchable = `${product.productName} ${product.productBrand ?? ""} ${product.productCategory ?? ""} ${product.productType ?? ""} ${product.productDescription ?? ""}`.toLowerCase();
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

  const selectCategoryTab = (cat) => {
    setCategory(cat);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (cat === "all") next.delete("category");
    else next.set("category", cat);
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSearch("");
    setCategory("all");
    setBrand("all");
    setMaxPrice("");
    setInStockOnly(false);
    setFilterByMood(false);
    setSort("featured");
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(search) || category !== "all" || brand !== "all" || Boolean(maxPrice) || inStockOnly || filterByMood;

  return (
    <>
      <Header />
      <ScrollProgressHUD />
      <main className="lux-shop-page">
        <section className="lux-shop-hero">
          <div className="lux-section-wrap">
            <span className="lux-eyebrow">
              {activeMood ? `${activeMood.name.toUpperCase()} EDITION` : "COLLECTION 01 — 2026"}
            </span>
            <SplitText
              text={category !== "all" ? `${category} Archive` : activeMood ? activeMood.tagline || `${activeMood.name} Edit` : "The Complete Collection"}
              as="h1"
              trigger="mount"
              className="lux-shop-title"
            />
            <p className="lux-shop-lead">
              Sculpted silhouettes, monochrome essentials, and tactile leather objects curated across seasons.
            </p>
          </div>
        </section>

        <div className="lux-section-wrap">
          <MoodBar compact />
          {demoMode && <DemoModeNotice />}

          {/* Architectural Category Navigation */}
          <div className="lux-shop-catbar" role="tablist" aria-label="Filter by department">
            <button
              type="button"
              role="tab"
              aria-selected={category === "all"}
              className={category === "all" ? "active" : ""}
              onClick={() => selectCategoryTab("all")}
            >
              ALL PIECES
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category.toLowerCase() === cat.toLowerCase()}
                className={category.toLowerCase() === cat.toLowerCase() ? "active" : ""}
                onClick={() => selectCategoryTab(cat)}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Minimal Utility Toolbar */}
          <div className="lux-shop-toolbar">
            <div className="lux-shop-toolbar-left">
              <button
                type="button"
                className={`lux-filter-toggle${filtersExpanded ? " active" : ""}`}
                onClick={() => setFiltersExpanded((f) => !f)}
              >
                <SlidersHorizontal size={14} strokeWidth={1.5} />
                <span>FILTERS</span>
              </button>

              <input
                className="lux-shop-search"
                type="search"
                aria-label="Search products"
                placeholder="Search silhouette, fabric, brand…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />

              {hasActiveFilters && (
                <button type="button" className="lux-clear-inline" onClick={resetAllFilters}>
                  <X size={13} /> CLEAR
                </button>
              )}
            </div>

            <div className="lux-shop-toolbar-right">
              <span className="lux-result-count" aria-live="polite">
                {loading
                  ? "CURATING…"
                  : `${filteredProducts.length} ${filteredProducts.length === 1 ? "PIECE" : "PIECES"}`}
              </span>

              <select
                className="lux-shop-sort"
                aria-label="Sort products"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="featured">SORT: FEATURED</option>
                <option value="newest">SORT: NEWEST</option>
                <option value="price-low">PRICE: LOW TO HIGH</option>
                <option value="price-high">PRICE: HIGH TO LOW</option>
                <option value="name">ALPHABETICAL: A — Z</option>
              </select>

              <div className="lux-grid-switch" role="group" aria-label="Grid density">
                <button
                  type="button"
                  className={columns === 3 ? "active" : ""}
                  onClick={() => setColumns(3)}
                  aria-label="3 column grid"
                >
                  <LayoutGrid size={14} /> 3
                </button>
                <button
                  type="button"
                  className={columns === 4 ? "active" : ""}
                  onClick={() => setColumns(4)}
                  aria-label="4 column grid"
                >
                  <LayoutGrid size={14} /> 4
                </button>
              </div>
            </div>
          </div>

          {/* Expandable Precision Filter Drawer */}
          {filtersExpanded && (
            <div className="lux-filter-panel">
              <div>
                <label htmlFor="lux-filter-brand">HOUSE / BRAND</label>
                <select
                  id="lux-filter-brand"
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Houses</option>
                  {brands.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="lux-filter-price">MAX PRICE (BASE INR)</label>
                <input
                  id="lux-filter-price"
                  type="number"
                  min="0"
                  placeholder="e.g. 10000"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <label className="lux-filter-checkbox">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => {
                    setInStockOnly(e.target.checked);
                    setPage(1);
                  }}
                />
                <span>IN STOCK ONLY</span>
              </label>
              {activeMood && (
                <label className="lux-filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filterByMood}
                    onChange={(e) => {
                      setFilterByMood(e.target.checked);
                      setPage(1);
                    }}
                  />
                  <span>MATCH {activeMood.name.toUpperCase()} ATMOSPHERE</span>
                </label>
              )}
            </div>
          )}

          {!loading && visibleProducts.length === 0 ? (
            <div className="lux-empty-state">
              <p>No pieces match your current selection.</p>
              <button type="button" className="lux-btn-dark" onClick={resetAllFilters}>
                RESET FILTERS
              </button>
            </div>
          ) : (
            <div className={`lux-product-grid cols-${columns}`}>
              {visibleProducts.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  index={index}
                  onAddToCart={handleAddToCart}
                  onAddToWish={handleAddToWish}
                />
              ))}
            </div>
          )}

          {pageCount > 1 && (
            <nav className="lux-pagination" aria-label="Collection pages">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                PREVIOUS
              </button>
              <span>
                PAGE {String(page).padStart(2, "0")} / {String(pageCount).padStart(2, "0")}
              </span>
              <button type="button" disabled={page >= pageCount} onClick={() => setPage((p) => p + 1)}>
                NEXT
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
