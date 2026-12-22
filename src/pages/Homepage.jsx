import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Flame, Layers, Sparkles, TrendingUp } from "lucide-react";
import Header from "../component/Header";
import Footer from "../component/Footer";
import Desktopbackgraund from "../component/Desktopbackgraund";
import MoodBar from "../component/MoodBar";
import ProductCard from "../component/ProductCard";
import DemoModeNotice from "../component/DemoModeNotice";
import { handleAddToCart, handleAddToWish } from "./helperCart";
import { apiRequest, imageUrl } from "../lib/api";
import { resolveStorefront } from "../lib/demoStorefront";
import { useMood } from "../context/MoodContext";
import { useNavbarLayout } from "../context/NavbarContext";

const RECENT_KEY = "sandy_recently_viewed";

const SkeletonProductGrid = () => (
  <div className="product-grid">
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="product-skeleton-card">
        <div className="skeleton product-skeleton-media" />
        <div className="skeleton product-skeleton-line" />
        <div className="skeleton product-skeleton-line short" />
      </div>
    ))}
  </div>
);

const Homepage = () => {
  const [storefront, setStorefront] = useState(() => resolveStorefront());
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [trending, setTrending] = useState([]);
  const [flashSales, setFlashSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const { activeMood, matchesMood } = useMood();
  const { settings } = useNavbarLayout();

  const sections = settings?.homepageSections || {};
  const show = (key) => sections[key] !== false;

  const { bestSellers, bigDiscount, newArrivals, banners, coupons, products, demoMode } = storefront;

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(RECENT_KEY) || "[]");
      if (Array.isArray(saved)) setRecentlyViewed(saved.slice(0, 4));
    } catch {
      // ignore invalid storage
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/products/all").catch(() => ({ data: null })),
      apiRequest("/categories").catch(() => ({ data: { categories: [] } })),
    ])
      .then(([prodRes, catRes]) => {
        if (!active) return;
        const raw = prodRes.data;
        setStorefront(resolveStorefront(raw));
        setCategories(catRes.data?.categories || raw?.categories || []);
        setCollections(raw?.collections || []);
        setTrending(raw?.trending || []);
        setFlashSales(raw?.flashSales || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const moodMatchedProducts = useMemo(() => {
    if (!activeMood) return [];
    const list = products?.length ? products : [...bestSellers, ...bigDiscount, ...newArrivals];
    const matched = list.filter((p) => matchesMood(p, activeMood));
    return (matched.length ? matched : list).slice(0, 4);
  }, [activeMood, products, bestSellers, bigDiscount, newArrivals, matchesMood]);

  const renderProducts = (items) =>
    items.map((product, index) => (
      <ProductCard
        key={product._id}
        product={product}
        index={index}
        onAddToCart={handleAddToCart}
        onAddToWish={handleAddToWish}
      />
    ));

  const effectiveFlash = flashSales.length ? flashSales : bigDiscount;
  const effectiveTrending = trending.length ? trending : bestSellers;

  return (
    <>
      <Header />
      <main className="apple-main">
        {show("showMoodBar") && (
          <div className="content-wrap">
            <MoodBar />
          </div>
        )}

        {activeMood ? (
          <motion.section
            key={activeMood.slug}
            className="mood-hero-banner"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            style={{
              backgroundImage: activeMood.bannerImage
                ? `linear-gradient(110deg, rgba(16, 18, 18, 0.72), rgba(16, 18, 18, 0.25)), url("${imageUrl(activeMood.bannerImage)}")`
                : activeMood.theme?.heroGradient || "linear-gradient(135deg, #1b2a24, #2d4e40)",
            }}
          >
            <div className="content-wrap mood-hero-inner">
              <p className="eyebrow"><Sparkles size={13} /> {activeMood.name} Atmosphere</p>
              <h1>{activeMood.tagline || `${activeMood.name} Edit`}</h1>
              <p>{activeMood.description}</p>
              <div className="mood-hero-actions">
                <Link className="button-primary" to={`/shop?mood=${activeMood.slug}`}>
                  Explore {activeMood.name} Picks <ArrowRight size={15} />
                </Link>
                <Link className="mood-secondary-cta" to="/try-on">
                  <Sparkles size={15} /> Launch AI Try-On
                </Link>
              </div>
            </div>
          </motion.section>
        ) : (
          <Desktopbackgraund products={bestSellers} loading={loading} />
        )}

        <div className="content-wrap">
          {demoMode && <DemoModeNotice />}

          {/* Mood-curated products */}
          {activeMood && moodMatchedProducts.length > 0 && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Curated for {activeMood.name}</p>
                  <h2>Matching pieces</h2>
                </div>
                <Link className="text-link" to={`/shop?mood=${activeMood.slug}`}>
                  View all {activeMood.name} <ArrowRight size={14} />
                </Link>
              </div>
              <div className="product-grid">{renderProducts(moodMatchedProducts)}</div>
            </section>
          )}

          {/* Dynamic Categories & Subcategories */}
          {show("showCategories") && categories.length > 0 && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Browse by department</p>
                  <h2>Shop by category</h2>
                </div>
                <Link className="text-link" to="/shop">
                  All categories <ArrowRight size={14} />
                </Link>
              </div>
              <div className="category-showcase-grid">
                {categories.slice(0, 6).map((cat) => (
                  <Link key={cat._id} to={`/shop?category=${encodeURIComponent(cat.name)}`} className="category-showcase-card">
                    {cat.image ? (
                      <img src={imageUrl(cat.image)} alt={cat.name} loading="lazy" />
                    ) : (
                      <div className="category-placeholder">{cat.name.slice(0, 2).toUpperCase()}</div>
                    )}
                    <div className="category-showcase-copy">
                      <strong>{cat.name}</strong>
                      <span>{cat.productCount || 0} pieces</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Flash Sales & Offers */}
          {show("showFlashSales") && (loading || effectiveFlash.length > 0) && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><Flame size={13} /> Limited-time savings</p>
                  <h2>Flash sales &amp; special picks</h2>
                </div>
                <Link className="text-link" to="/shop">
                  Shop offers <ArrowRight size={14} />
                </Link>
              </div>
              {loading ? <SkeletonProductGrid /> : <div className="product-grid">{renderProducts(effectiveFlash.slice(0, 4))}</div>}
            </section>
          )}

          {/* Promo Banners & Coupons */}
          {banners.length > 0 && (
            <section className="promo-banner-grid" aria-label="Featured promotions">
              {banners.slice(0, 3).map((banner) => (
                <Link
                  className="promo-banner"
                  key={banner._id}
                  to={banner.href || "/shop"}
                  style={{
                    backgroundImage: `linear-gradient(90deg, rgba(20, 22, 21, .62), rgba(20, 22, 21, .08)), url("${imageUrl(banner.imageUrl)}")`,
                  }}
                >
                  <span className={banner.isDemo ? "demo-badge" : "live-badge"}>
                    {banner.isDemo ? "Demo promotion" : "Featured"}
                  </span>
                  <span>{banner.subtitle}</span>
                  <strong>{banner.title}</strong>
                  <span>{banner.ctaText} <ArrowRight size={13} /></span>
                </Link>
              ))}
            </section>
          )}

          {coupons.length > 0 && (
            <section className="coupon-strip" aria-label="Available offers">
              <span>Available offers</span>
              {coupons.slice(0, 4).map((coupon) => (
                <article key={coupon._id}>
                  <strong>{coupon.code}</strong>
                  <span>{coupon.description}</span>
                </article>
              ))}
            </section>
          )}

          {/* New Arrivals (Automatic Latest Products) */}
          {show("showNewArrivals") && (loading || newArrivals.length > 0) && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Just landed</p>
                  <h2>New arrivals</h2>
                </div>
                <Link className="text-link" to="/shop">
                  Discover more <ArrowRight size={14} />
                </Link>
              </div>
              {loading ? <SkeletonProductGrid /> : <div className="product-grid">{renderProducts(newArrivals.slice(0, 4))}</div>}
            </section>
          )}

          {/* Trending & Best Sellers */}
          {show("showTrending") && !loading && effectiveTrending.length > 0 && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><TrendingUp size={13} /> Most coveted</p>
                  <h2>Best sellers &amp; trending</h2>
                </div>
                <Link className="text-link" to="/shop">
                  Explore trending <ArrowRight size={14} />
                </Link>
              </div>
              <div className="product-grid">{renderProducts(effectiveTrending.slice(0, 4))}</div>
            </section>
          )}

          {/* Featured Collections */}
          {show("showCollections") && collections.length > 0 && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><Layers size={13} /> Curated capsules</p>
                  <h2>Featured collections</h2>
                </div>
              </div>
              <div className="category-showcase-grid">
                {collections.slice(0, 4).map((col) => (
                  <Link key={col._id} to="/shop" className="category-showcase-card">
                    {col.bannerImage ? (
                      <img src={imageUrl(col.bannerImage)} alt={col.name} loading="lazy" />
                    ) : (
                      <div className="category-placeholder">{col.name.slice(0, 2).toUpperCase()}</div>
                    )}
                    <div className="category-showcase-copy">
                      <strong>{col.name}</strong>
                      <span>{col.description || `${col.productIds?.length || 0} curated items`}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* AI Virtual Try-On Spotlight */}
          {show("showTryOnSpotlight") && (
            <section className="tryon-spotlight">
              <div>
                <p className="eyebrow"><Sparkles size={13} /> Interactive Studio</p>
                <h2>Try it on before it arrives.</h2>
                <p>Upload your photo, preview any piece from our collection, calibrate the fit &amp; lighting, and save your look.</p>
              </div>
              <Link className="button-primary" to="/try-on">
                Open AI Virtual Try-On <ArrowRight size={15} />
              </Link>
            </section>
          )}

          {/* Recently Viewed */}
          {show("showRecentlyViewed") && recentlyViewed.length > 0 && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Pick up where you left off</p>
                  <h2>Recently viewed</h2>
                </div>
              </div>
              <div className="product-grid">{renderProducts(recentlyViewed)}</div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Homepage;
