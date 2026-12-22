import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Copy, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../component/Header";
import Footer from "../component/Footer";
import MoodBar from "../component/MoodBar";
import ProductCard from "../component/ProductCard";
import DemoModeNotice from "../component/DemoModeNotice";
import HeroScaleFilm from "../component/luxury/HeroScaleFilm";
import CinematicStorySection from "../component/luxury/CinematicStorySection";
import TypographyScaleChapter from "../component/luxury/TypographyScaleChapter";
import CornersMergeCollections from "../component/luxury/CornersMergeCollections";
import EditorialLookbookRail from "../component/luxury/EditorialLookbookRail";
import ScrollProgressHUD from "../component/luxury/ScrollProgressHUD";
import MagneticButton from "../component/luxury/MagneticButton";
import { MaskReveal, ParallaxFrame, ScrollSyncBand, SplitText } from "../component/luxury/AnimatedText";
import { handleAddToCart, handleAddToWish } from "./helperCart";
import { apiRequest, imageUrl } from "../lib/api";
import { resolveStorefront } from "../lib/demoStorefront";
import { useMood } from "../context/MoodContext";
import { useNavbarLayout } from "../context/NavbarContext";
import { useLocale } from "../context/LocaleContext";

const RECENT_KEY = "sandy_recently_viewed";
const NEWSLETTER_KEY = "sandy_journal_subscribed";

const FEATURED_CAPSULES = [
  {
    id: "cap-outerwear",
    tag: "01 / CAPSULE",
    name: "Architectural Outerwear",
    caption: "Virgin wool overcoats & tailored trenches",
    image: "/editorial/prod-coat.jpg",
    href: "/shop?category=Women",
  },
  {
    id: "cap-knitwear",
    tag: "02 / CAPSULE",
    name: "Monochrome Knitwear",
    caption: "12-gauge cashmere & heavyweight merino",
    image: "/editorial/prod-knit.jpg",
    href: "/shop?category=Men",
  },
  {
    id: "cap-objects",
    tag: "03 / CAPSULE",
    name: "Objects & Leather",
    caption: "Matte Italian calfskin carry & sculptural forms",
    image: "/editorial/prod-bag.jpg",
    href: "/shop?category=Accessories",
  },
  {
    id: "cap-footwear",
    tag: "04 / CAPSULE",
    name: "Studio Footwear",
    caption: "Alabaster low-tops & brushed leather loafers",
    image: "/editorial/prod-footwear.jpg",
    href: "/shop?category=Footwear",
  },
];

const SkeletonProductGrid = () => (
  <div className="lux-product-grid">
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="lux-skeleton-card">
        <div className="skeleton lux-skeleton-media" />
        <div className="skeleton lux-skeleton-line" />
        <div className="skeleton lux-skeleton-line short" />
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
  const [trendingTab, setTrendingTab] = useState("ALL");
  const [copiedCode, setCopiedCode] = useState("");
  const [journalEmail, setJournalEmail] = useState("");
  const [subscribedEmail, setSubscribedEmail] = useState(() =>
    typeof window !== "undefined" ? window.localStorage.getItem(NEWSLETTER_KEY) || "" : ""
  );

  const { activeMood, matchesMood } = useMood();
  const { settings } = useNavbarLayout();
  const { t, formatPrice, playClick } = useLocale();

  const sections = settings?.homepageSections || {};
  const show = (key) => sections[key] !== false;

  const { bestSellers, bigDiscount, newArrivals, banners, coupons, products, demoMode } = storefront;

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(RECENT_KEY) || "[]");
      if (Array.isArray(saved)) setRecentlyViewed(saved.slice(0, 4));
    } catch {
      // ignore storage errors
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

  const trendingPool = useMemo(() => {
    const base = trending.length ? trending : products.length ? products : bestSellers;
    if (trendingTab === "ALL") return base.slice(0, 8);
    const filtered = base.filter(
      (p) => (p.productCategory || "").toLowerCase() === trendingTab.toLowerCase()
    );
    return (filtered.length ? filtered : base).slice(0, 4);
  }, [trending, products, bestSellers, trendingTab]);

  const trendingTabs = useMemo(() => {
    const cats = [...new Set(products.map((p) => p.productCategory).filter(Boolean))];
    return ["ALL", ...cats.slice(0, 4).map((c) => c.toUpperCase())];
  }, [products]);

  const effectiveFlash = flashSales.length ? flashSales : bigDiscount;

  const copyCoupon = (code) => {
    playClick();
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    toast.success(`Code ${code} copied`);
    window.setTimeout(() => setCopiedCode(""), 2200);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    const cleaned = journalEmail.trim();
    if (!cleaned || !cleaned.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    playClick();
    window.localStorage.setItem(NEWSLETTER_KEY, cleaned);
    setSubscribedEmail(cleaned);
    setJournalEmail("");
    toast.success("Subscribed to The Atelier Journal");
  };

  const renderGrid = (items) => (
    <div className="lux-product-grid">
      {items.map((product, index) => (
        <ProductCard
          key={product._id}
          product={product}
          index={index}
          onAddToCart={handleAddToCart}
          onAddToWish={handleAddToWish}
        />
      ))}
    </div>
  );

  return (
    <>
      <Header transparentHero />
      <ScrollProgressHUD showChapters />

      <main className="lux-main">
        {/* CHAPTER 01: Pinned 65% -> 100% Cinematic Hero Scale Film */}
        <HeroScaleFilm activeMood={activeMood} />

        {/* Architectural Pillars + Atelier Atmosphere Selector */}
        <section className="lux-pillars-strip" aria-label="House pillars">
          <div className="lux-section-wrap">
            <div className="lux-pillars-grid">
              <div>
                <span>01 / LOGISTICS</span>
                <strong>Complimentary Express Shipping</strong>
                <p>Orders above {formatPrice(1999)} dispatched worldwide.</p>
              </div>
              <div>
                <span>02 / TECHNOLOGY</span>
                <strong>AI Virtual Fitting Studio</strong>
                <p>Preview tailoring proportions on your own silhouette.</p>
              </div>
              <div>
                <span>03 / SERVICE</span>
                <strong>30-Day Tailored Returns</strong>
                <p>Complimentary pickup and private client concierge.</p>
              </div>
            </div>

            {show("showMoodBar") && <MoodBar />}
            {demoMode && <DemoModeNotice />}
          </div>
        </section>

        {/* Mood-curated products when an Atmosphere is active */}
        {activeMood && moodMatchedProducts.length > 0 && (
          <section className="lux-section">
            <div className="lux-section-wrap">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">CURATED FOR {activeMood.name.toUpperCase()}</span>
                  <SplitText text="Atmosphere Selection" as="h2" className="lux-display-h2" />
                </div>
                <Link className="lux-link-arrow" to={`/shop?mood=${activeMood.slug}`}>
                  <span>VIEW ALL {activeMood.name.toUpperCase()}</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>
              {renderGrid(moodMatchedProducts)}
            </div>
          </section>
        )}

        {/* CHAPTER 02: 6-Stage Pinned Cinematic Storytelling Section */}
        <CinematicStorySection />

        {/* CHAPTER 03: New Arrivals */}
        {show("showNewArrivals") && (loading || newArrivals.length > 0) && (
          <section className="lux-section" id="new-arrivals">
            <div className="lux-section-wrap">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">CHAPTER 03 — JUST ARRIVED</span>
                  <SplitText text={t("newArrivals")} as="h2" className="lux-display-h2" />
                </div>
                <Link className="lux-link-arrow" to="/shop?sort=newest" data-cursor="SHOP">
                  <span>DISCOVER ALL</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>
              {loading ? <SkeletonProductGrid /> : renderGrid(newArrivals.slice(0, 4))}
            </div>
          </section>
        )}

        {/* Scroll-Synchronized Oversized Editorial Typography Ticker */}
        <ScrollSyncBand
          items={[
            "ARCHITECTURAL SILHOUETTES — AUTUMN WINTER — QUIET LUXURY — ",
            "SANDY ATELIER — MONOCHROME PRECISION — EDITION 01 / 2026 — ",
          ]}
        />

        {/* CHAPTER 04: Monumental Typography Scaling Behind Layered 3D Fashion Photography */}
        <TypographyScaleChapter />

        {/* CHAPTER 05: Women's & Men's Corner-Merge Dual Collection Composition */}
        <CornersMergeCollections />

        {/* CHAPTER 06: Pinned Horizontal Scroll + Active Scale Editorial Runway */}
        <EditorialLookbookRail banners={banners} />

        {/* Featured Capsules & Live Dynamic Collections */}
        {show("showCollections") && (
          <section className="lux-section lux-surface-alabaster">
            <div className="lux-section-wrap">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">CURATED ARCHIVES</span>
                  <SplitText text="Featured Collections" as="h2" className="lux-display-h2" />
                </div>
                <Link className="lux-link-arrow" to="/shop" data-cursor="EXPLORE">
                  <span>FULL CATALOG</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="lux-capsules-grid">
                {(collections.length > 0
                  ? collections.slice(0, 4).map((col, idx) => ({
                      id: col._id,
                      tag: `${String(idx + 1).padStart(2, "0")} / COLLECTION`,
                      name: col.name,
                      caption: col.description || `${col.productIds?.length || 0} curated silhouettes`,
                      image: col.bannerImage
                        ? imageUrl(col.bannerImage)
                        : FEATURED_CAPSULES[idx % FEATURED_CAPSULES.length].image,
                      href: "/shop",
                    }))
                  : FEATURED_CAPSULES
                ).map((cap, idx) => (
                  <MaskReveal key={cap.id} delay={idx * 0.08} className="lux-capsule-card">
                    <Link to={cap.href} className="lux-capsule-link" data-cursor="EXPLORE">
                      <ParallaxFrame src={cap.image} alt={cap.name} className="lux-capsule-media" speed={9} />
                      <div className="lux-capsule-copy">
                        <span>{cap.tag}</span>
                        <h3>{cap.name}</h3>
                        <p>{cap.caption}</p>
                      </div>
                    </Link>
                  </MaskReveal>
                ))}
              </div>

              {show("showCategories") && categories.length > 0 && (
                <div className="lux-live-categories">
                  <span className="lux-eyebrow">DEPARTMENTS</span>
                  <div className="lux-category-links">
                    {categories.slice(0, 8).map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/shop?category=${encodeURIComponent(cat.name)}`}
                        className="lux-category-pill"
                      >
                        <span>{cat.name}</span>
                        <small>{cat.productCount || 0}</small>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Trending Products with Interactive Filter Tabs */}
        {show("showTrending") && !loading && trendingPool.length > 0 && (
          <section className="lux-section">
            <div className="lux-section-wrap">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">MOST COVETED</span>
                  <SplitText text="Trending Pieces" as="h2" className="lux-display-h2" />
                </div>
                <div className="lux-inline-tabs" role="tablist" aria-label="Filter trending collection">
                  {trendingTabs.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={trendingTab === tab}
                      className={trendingTab === tab ? "active" : ""}
                      onClick={() => {
                        playClick();
                        setTrendingTab(tab);
                      }}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              {renderGrid(trendingPool)}
            </div>
          </section>
        )}

        {/* Limited Editions / Flash Archive & Privilege Codes */}
        {show("showFlashSales") && !loading && effectiveFlash.length > 0 && (
          <section className="lux-section lux-border-top">
            <div className="lux-section-wrap">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">PRIVATE ARCHIVE</span>
                  <SplitText text="Limited Editions" as="h2" className="lux-display-h2" />
                </div>
                <Link className="lux-link-arrow" to="/shop">
                  <span>SHOP ARCHIVE</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              {coupons.length > 0 && (
                <div className="lux-privilege-strip" aria-label="Available privilege codes">
                  {coupons.slice(0, 3).map((coupon) => (
                    <button
                      key={coupon._id}
                      type="button"
                      className="lux-privilege-card"
                      onClick={() => copyCoupon(coupon.code)}
                    >
                      <div>
                        <span>ATELIER CODE</span>
                        <strong>{coupon.code}</strong>
                      </div>
                      <p>{coupon.description}</p>
                      <span className="lux-copy-state">
                        {copiedCode === coupon.code ? <Check size={14} /> : <Copy size={14} />}
                        {copiedCode === coupon.code ? "COPIED" : "COPY"}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {renderGrid(effectiveFlash.slice(0, 4))}
            </div>
          </section>
        )}

        {/* AI Virtual Try-On Interactive Atelier Spotlight */}
        {show("showTryOnSpotlight") && (
          <section className="lux-tryon-editorial">
            <div className="lux-section-wrap">
              <div className="lux-tryon-editorial-grid">
                <div className="lux-tryon-editorial-copy">
                  <span className="lux-eyebrow light">
                    <Sparkles size={12} /> INTERACTIVE STUDIO
                  </span>
                  <SplitText text={"Experience the\nSilhouette First."} as="h2" className="lux-display-h2 light" />
                  <p>
                    Upload a studio portrait, calibrate garment drape, scale, and lighting harmony in
                    real time, and archive looks directly in your private fitting room.
                  </p>
                  <MagneticButton as={Link} to="/try-on" className="lux-btn-light" data-cursor="TRY ON">
                    <span>LAUNCH VIRTUAL TRY-ON</span>
                    <ArrowRight size={14} />
                  </MagneticButton>
                </div>
                <MaskReveal className="lux-tryon-editorial-media">
                  <ParallaxFrame src="/editorial/evening.jpg" alt="Virtual Fitting Atelier Preview" speed={8} />
                </MaskReveal>
              </div>
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {show("showRecentlyViewed") && recentlyViewed.length > 0 && (
          <section className="lux-section">
            <div className="lux-section-wrap">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">YOUR HISTORY</span>
                  <SplitText text="Recently Viewed" as="h2" className="lux-display-h2" />
                </div>
              </div>
              {renderGrid(recentlyViewed)}
            </div>
          </section>
        )}

        {/* CHAPTER 07: Newsletter Subscription — The Atelier Journal */}
        <section id="atelier-journal" className="lux-newsletter-section" aria-label="Newsletter subscription">
          <div className="lux-section-wrap">
            <div className="lux-newsletter-inner">
              <span className="lux-eyebrow">THE ATELIER JOURNAL</span>
              <SplitText text={t("newsletterTitle")} as="h2" className="lux-newsletter-title" />
              <p className="lux-newsletter-sub">
                Early access to seasonal campaigns, private capsule releases, and studio invitations.
              </p>

              {subscribedEmail ? (
                <div className="lux-newsletter-confirmed" role="status">
                  <Check size={16} strokeWidth={1.6} />
                  <span>
                    Subscribed as <strong>{subscribedEmail}</strong>. Welcome to the House.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      window.localStorage.removeItem(NEWSLETTER_KEY);
                      setSubscribedEmail("");
                    }}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <form className="lux-newsletter-form" onSubmit={handleSubscribe}>
                  <input
                    type="email"
                    value={journalEmail}
                    onChange={(e) => setJournalEmail(e.target.value)}
                    placeholder="ENTER YOUR EMAIL ADDRESS"
                    aria-label="Email address for The Atelier Journal"
                    required
                  />
                  <MagneticButton type="submit" className="lux-btn-dark">
                    <span>{t("subscribe")}</span>
                    <ArrowRight size={14} />
                  </MagneticButton>
                </form>
              )}
              <small className="lux-newsletter-note">
                By subscribing you agree to receive editorial communications. Unsubscribe at any time.
              </small>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Homepage;
