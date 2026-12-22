import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  ChevronDown,
  Columns,
  Expand,
  Heart,
  MoveHorizontal,
  Ruler,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Header from "../component/Header";
import Footer from "../component/Footer";
import ProductCard from "../component/ProductCard";
import DemoModeNotice from "../component/DemoModeNotice";
import ScrollProgressHUD from "../component/luxury/ScrollProgressHUD";
import MagneticButton from "../component/luxury/MagneticButton";
import { SplitText } from "../component/luxury/AnimatedText";
import Product3DModal from "../component/studio/Product3DModal";
import { apiRequest, imageUrl } from "../lib/api";
import { handleAddToCart, handleAddToWish } from "./helperCart";
import { demoProducts, findDemoProduct } from "../lib/demoStorefront";
import { useLocale } from "../context/LocaleContext";
import { useRecordProductViewMutation, useSubmitProductReviewMutation } from "../store/adminApi";

const RECENT_KEY = "sandy_recently_viewed";

const hasDiscount = (product) =>
  Number.isFinite(product.discountedPrice) &&
  product.discountedPrice > 0 &&
  product.discountedPrice < product.productPrice;

const recommendSize = (heightCm, weightKg, preference) => {
  const h = Number(heightCm) || 172;
  const w = Number(weightKg) || 66;
  const bmiScore = w / Math.pow(h / 100, 2);
  let idx = 1; // S
  if (bmiScore < 19.5 && h < 170) idx = 0; // XS
  else if (bmiScore < 22.5) idx = 1; // S
  else if (bmiScore < 25.5) idx = 2; // M
  else if (bmiScore < 29) idx = 3; // L
  else idx = 4; // XL

  if (preference === "relaxed") idx = Math.min(4, idx + 1);
  if (preference === "tailored") idx = Math.max(0, idx - 1);
  return ["XS", "S", "M", "L", "XL"][idx];
};

const ProductDetail = () => {
  const { id } = useParams();
  const { formatPrice, toggleCompare, compareItems, playClick } = useLocale();

  const [detail, setDetail] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ count: 0, averageRating: 0 });
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [isZooming, setIsZooming] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [viewer3DOpen, setViewer3DOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [openAccordion, setOpenAccordion] = useState("details");
  const [sizeHelperOpen, setSizeHelperOpen] = useState(false);
  const [fitMetrics, setFitMetrics] = useState({ height: "174", weight: "68", pref: "regular" });
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", comment: "" });
  const [submitReview, { isLoading: submittingReview }] = useSubmitProductReviewMutation();
  const [recordView] = useRecordProductViewMutation();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const dragStartRef = useRef(null);

  const images = useMemo(() => detail?.productImg ?? [], [detail]);
  const selectedImage = images[selectedIdx] || images[0] || "";
  const isComparing = detail ? compareItems.some((c) => c._id === detail._id) : false;

  const suggestedSize = useMemo(
    () => recommendSize(fitMetrics.height, fitMetrics.weight, fitMetrics.pref),
    [fitMetrics]
  );

  // Inject structured Product JSON-LD for SEO
  useEffect(() => {
    if (!detail) return undefined;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "product-jsonld";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: detail.productName,
      description: detail.productDescription,
      brand: { "@type": "Brand", name: detail.productBrand || "SANDY." },
      image: images.map((img) => imageUrl(img)),
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: hasDiscount(detail) ? detail.discountedPrice : detail.productPrice,
        availability:
          (detail.stockQuantity ?? 1) > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
      },
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [detail, images]);

  useEffect(() => {
    let active = true;
    setError("");
    setDetail(null);
    setSelectedIdx(0);
    setLoading(true);

    const previewProduct = findDemoProduct(id);
    if (previewProduct) {
      setDetail(previewProduct);
      setRelated(
        demoProducts
          .filter((p) => p._id !== id)
          .sort((a, b) => (a.productCategory === previewProduct.productCategory ? -1 : b.productCategory === previewProduct.productCategory ? 1 : 0))
          .slice(0, 4)
      );
      setReviews([]);
      setReviewSummary({ count: 0, averageRating: 0 });
      setLoading(false);
      return () => {
        active = false;
      };
    }

    apiRequest(`/products/detail/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setDetail(data.product);
        setRelated((data.related ?? []).filter((item) => item._id !== data.product._id));
        setReviews(data.reviews ?? []);
        setReviewSummary(data.reviewSummary ?? { count: 0, averageRating: 0 });
        recordView(data.product._id);
        try {
          const prev = JSON.parse(window.localStorage.getItem(RECENT_KEY) || "[]");
          const next = [data.product, ...prev.filter((p) => p._id !== data.product._id)].slice(0, 8);
          window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, recordView]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await submitReview({ productId: detail._id, ...reviewForm }).unwrap();
      const newReview = data?.review || {
        _id: Date.now().toString(),
        ...reviewForm,
        customerId: { name: "You" },
      };
      const updated = [newReview, ...reviews];
      setReviews(updated);
      const avg = updated.reduce((acc, r) => acc + r.rating, 0) / updated.length;
      setReviewSummary({ count: updated.length, averageRating: avg });
      setReviewForm({ rating: 5, title: "", comment: "" });
      toast.success("Thank you for your review");
    } catch (err) {
      toast.error(err?.data?.message || "Please sign in to submit a review");
    }
  };

  // Interactive 360 / Multi-Angle Drag Scrubbing across product images
  const onStagePointerDown = (e) => {
    if (images.length <= 1) return;
    dragStartRef.current = e.clientX;
  };
  const onStagePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${xPct}% ${yPct}%`);
    setTilt({
      rx: ((yPct - 50) / 50) * -4,
      ry: ((xPct - 50) / 50) * 5,
    });

    if (dragStartRef.current !== null && images.length > 1) {
      const delta = e.clientX - dragStartRef.current;
      if (Math.abs(delta) > 55) {
        setSelectedIdx((prev) => (prev + (delta > 0 ? 1 : -1) + images.length) % images.length);
        dragStartRef.current = e.clientX;
      }
    }
  };
  const onStagePointerUp = () => {
    dragStartRef.current = null;
  };

  return (
    <>
      <Header />
      <ScrollProgressHUD />
      <main className="lux-pdp-page">
        <div className="lux-section-wrap">
          <div className="lux-breadcrumb">
            <Link to="/shop">
              <ArrowLeft size={13} /> BACK TO COLLECTION
            </Link>
            {detail?.productCategory && (
              <>
                <span>/</span>
                <Link to={`/shop?category=${encodeURIComponent(detail.productCategory)}`}>
                  {detail.productCategory.toUpperCase()}
                </Link>
              </>
            )}
          </div>

          {loading && <div className="lux-loading-state" role="status">PREPARING GARMENT SPECIFICATIONS…</div>}
          {!loading && error && (
            <div className="lux-empty-state" role="alert">
              <p>{error}</p>
              <Link className="lux-btn-dark" to="/shop">RETURN TO COLLECTION</Link>
            </div>
          )}

          {!loading && detail && (
            <div className="lux-pdp-layout">
              {/* Left: Interactive 3D / Multi-Angle Drag Gallery */}
              <div className="lux-pdp-gallery">
                {images.length > 1 && (
                  <div className="lux-pdp-thumbs" aria-label="Product angles">
                    {images.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        className={`lux-pdp-thumb${i === selectedIdx ? " active" : ""}`}
                        onClick={() => {
                          playClick();
                          setSelectedIdx(i);
                        }}
                        aria-label={`View angle ${i + 1}`}
                      >
                        <img src={imageUrl(img)} alt="" />
                      </button>
                    ))}
                  </div>
                )}

                <div
                  className={`lux-pdp-stage${isZooming ? " zooming" : ""}`}
                  data-cursor={images.length > 1 ? "DRAG / ZOOM" : "ZOOM"}
                  onMouseEnter={() => setIsZooming(true)}
                  onMouseLeave={() => {
                    setIsZooming(false);
                    setTilt({ rx: 0, ry: 0 });
                    dragStartRef.current = null;
                  }}
                  onPointerDown={onStagePointerDown}
                  onPointerMove={onStagePointerMove}
                  onPointerUp={onStagePointerUp}
                  style={{
                    transform: isZooming
                      ? `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                      : "none",
                  }}
                >
                  {selectedImage && (
                    <motion.img
                      key={selectedImage}
                      src={imageUrl(selectedImage)}
                      alt={detail.productName}
                      draggable={false}
                      initial={{ opacity: 0.35, scale: 1.03 }}
                      animate={{ opacity: 1, scale: isZooming ? 1.45 : 1 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: zoomOrigin }}
                    />
                  )}

                  <div className="lux-pdp-stage-tools">
                    {images.length > 1 && (
                      <span className="lux-stage-hint">
                        <MoveHorizontal size={13} /> DRAG TO INSPECT ({selectedIdx + 1}/{images.length})
                      </span>
                    )}
                    <button
                      type="button"
                      className="lux-stage-expand"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxOpen(true);
                      }}
                      aria-label="Open full-screen preview"
                    >
                      <Expand size={15} /> FULLSCREEN
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Sticky Editorial Specification Panel */}
              <section className="lux-pdp-info">
                {detail.demoPreview && <DemoModeNotice compact />}

                <div className="lux-pdp-meta-top">
                  <span className="lux-eyebrow">
                    {(detail.productBrand || detail.productCategory || "SANDY ATELIER").toUpperCase()}
                  </span>
                  {detail.sku && <span className="lux-pdp-sku">REF. {detail.sku}</span>}
                </div>

                <SplitText text={detail.productName} as="h1" trigger="mount" className="lux-pdp-title" />

                <div className="lux-pdp-price-row">
                  <span className="lux-pdp-price">
                    {formatPrice(hasDiscount(detail) ? detail.discountedPrice : detail.productPrice)}
                  </span>
                  {hasDiscount(detail) && (
                    <del className="lux-pdp-price-old">{formatPrice(detail.productPrice)}</del>
                  )}
                  <span className="lux-pdp-tax-note">INCL. ALL TAXES</span>
                </div>

                {detail.productDescription && (
                  <p className="lux-pdp-desc">{detail.productDescription}</p>
                )}

                <div className="lux-pdp-rating">
                  <span aria-hidden="true">
                    {Array.from({ length: 5 }, (_, index) => (
                      <i
                        className={
                          index < Math.round(reviewSummary.averageRating)
                            ? "fa-solid fa-star"
                            : "fa-regular fa-star"
                        }
                        key={index}
                      />
                    ))}
                  </span>
                  <span>
                    {reviewSummary.count > 0
                      ? `${reviewSummary.averageRating.toFixed(1)} · ${reviewSummary.count} REVIEWS`
                      : "NEW ARCHIVE RELEASE"}
                  </span>
                </div>

                {detail.variants?.length > 0 && (
                  <div className="lux-pdp-variants">
                    <div className="lux-variant-head">
                      <span>SELECT SIZE / COLOUR</span>
                      <button
                        type="button"
                        className="lux-size-guide-btn"
                        onClick={() => setSizeHelperOpen((o) => !o)}
                      >
                        <Ruler size={13} /> SIZE ASSISTANT
                      </button>
                    </div>
                    <div className="lux-variant-grid">
                      {detail.variants.map((variant, idx) => {
                        const key = `${variant.sku || idx}-${variant.size}-${variant.color}`;
                        const isSel = selectedVariant === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            className={`lux-variant-box${isSel ? " active" : ""}`}
                            onClick={() => {
                              playClick();
                              setSelectedVariant(key);
                            }}
                          >
                            <strong>{variant.size}</strong>
                            {variant.color && <span>{variant.color}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Interactive Size Recommendation Assistant */}
                <AnimatePresence>
                  {sizeHelperOpen && (
                    <motion.div
                      className="lux-size-assistant"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28 }}
                    >
                      <div className="lux-size-assistant-inner">
                        <div className="lux-size-assistant-head">
                          <strong>ATELIER SIZE ASSISTANT</strong>
                          <button type="button" onClick={() => setSizeHelperOpen(false)} aria-label="Close size assistant">
                            <X size={14} />
                          </button>
                        </div>
                        <div className="lux-size-inputs">
                          <label>
                            <span>HEIGHT (CM)</span>
                            <input
                              type="number"
                              min="140"
                              max="215"
                              value={fitMetrics.height}
                              onChange={(e) => setFitMetrics((m) => ({ ...m, height: e.target.value }))}
                            />
                          </label>
                          <label>
                            <span>WEIGHT (KG)</span>
                            <input
                              type="number"
                              min="38"
                              max="150"
                              value={fitMetrics.weight}
                              onChange={(e) => setFitMetrics((m) => ({ ...m, weight: e.target.value }))}
                            />
                          </label>
                          <label>
                            <span>FIT PREFERENCE</span>
                            <select
                              value={fitMetrics.pref}
                              onChange={(e) => setFitMetrics((m) => ({ ...m, pref: e.target.value }))}
                            >
                              <option value="tailored">Tailored / Close</option>
                              <option value="regular">Architectural Standard</option>
                              <option value="relaxed">Oversized / Relaxed</option>
                            </select>
                          </label>
                        </div>
                        <div className="lux-size-result">
                          <span>RECOMMENDED SILHOUETTE FIT</span>
                          <strong>SIZE {suggestedSize}</strong>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {Number.isFinite(detail.stockQuantity) && (
                  <p className="lux-pdp-stock">
                    {detail.stockQuantity > 0
                      ? `IN STOCK — ${detail.stockQuantity} AVAILABLE FOR IMMEDIATE DISPATCH`
                      : "CURRENTLY OUT OF STOCK"}
                  </p>
                )}

                <div className="lux-pdp-cta-stack">
                  <MagneticButton
                    type="button"
                    className="lux-btn-dark full"
                    disabled={detail.demoPreview}
                    onClick={() => handleAddToCart(detail._id)}
                  >
                    <ShoppingBag size={15} />
                    <span>{detail.demoPreview ? "LOOKBOOK PREVIEW ONLY" : "ADD TO SHOPPING BAG"}</span>
                    <ArrowRight size={14} />
                  </MagneticButton>

                  <Link className="lux-btn-outline full" to={`/try-on?productId=${detail._id}`}>
                    <Sparkles size={15} />
                    <span>OPEN AI VIRTUAL TRY-ON STUDIO</span>
                  </Link>

                  <button
                    type="button"
                    className="lux-btn-outline full"
                    onClick={() => setViewer3DOpen(true)}
                  >
                    <Box size={15} />
                    <span>{detail.model3dUrl ? "3D VIEW · INTERACTIVE 360°" : "STUDIO 360° / 3D VIEW"}</span>
                  </button>

                  <div className="lux-pdp-secondary-row">
                    <button
                      type="button"
                      className="lux-btn-outline"
                      disabled={detail.demoPreview}
                      onClick={() => handleAddToWish(detail._id)}
                    >
                      <Heart size={14} /> WISHLIST
                    </button>
                    <button
                      type="button"
                      className={`lux-btn-outline${isComparing ? " active" : ""}`}
                      onClick={() => toggleCompare(detail)}
                    >
                      <Columns size={14} /> {isComparing ? "IN COMPARE" : "COMPARE"}
                    </button>
                  </div>
                </div>

                {/* Architectural Specification Accordions */}
                <div className="lux-accordions">
                  {[
                    {
                      id: "details",
                      title: "COMPOSITION & CARE",
                      body: [
                        detail.fabric ? `Material: ${detail.fabric}.` : "",
                        detail.careInstructions ? `Care: ${detail.careInstructions}.` : "",
                        detail.fitNotes ? `Fit: ${detail.fitNotes}.` : "",
                        !detail.fabric && !detail.careInstructions
                          ? "Crafted with selected luxury fibers and reinforced architectural seams. Dry clean or gentle cold care recommended to preserve sculptural drape."
                          : "",
                      ].filter(Boolean).join(" "),
                    },
                    {
                      id: "shipping",
                      title: "DELIVERY & TAILORED RETURNS",
                      body: "Complimentary express dispatch on orders above ₹1,999. Delivered in signature monochrome garment packaging with 30-day complimentary returns.",
                    },
                    {
                      id: "atelier",
                      title: "ATELIER GUARANTEE",
                      body: "Each piece is inspected for stitch density, finish, and proportion before leaving our studio.",
                    },
                  ].map((acc) => {
                    const isOpen = openAccordion === acc.id;
                    return (
                      <div key={acc.id} className="lux-accordion-item">
                        <button
                          type="button"
                          onClick={() => setOpenAccordion(isOpen ? "" : acc.id)}
                          aria-expanded={isOpen}
                        >
                          <span>{acc.title}</span>
                          <ChevronDown size={14} className={isOpen ? "rotated" : ""} />
                        </button>
                        {isOpen && <p>{acc.body}</p>}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* Customer Reviews */}
          {!loading && !error && detail && !detail.demoPreview && (
            <section className="lux-section lux-border-top">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">CLIENT IMPRESSIONS</span>
                  <h2 className="lux-display-h2">Reviews</h2>
                </div>
                <span className="lux-result-count">
                  {reviewSummary.count > 0
                    ? `${reviewSummary.averageRating.toFixed(1)} / 5 · ${reviewSummary.count} REVIEWS`
                    : "BE THE FIRST TO REVIEW"}
                </span>
              </div>

              {reviews.length > 0 && (
                <div className="lux-review-grid">
                  {reviews.slice(0, 6).map((review) => (
                    <article className="lux-review-card" key={review._id}>
                      <p className="lux-review-stars" aria-label={`${review.rating} out of 5`}>
                        {Array.from({ length: 5 }, (_, index) => (
                          <i
                            className={index < review.rating ? "fa-solid fa-star" : "fa-regular fa-star"}
                            key={index}
                            aria-hidden="true"
                          />
                        ))}
                      </p>
                      <h3>{review.title}</h3>
                      <p>{review.comment}</p>
                      <small>
                        {review.customerId?.name ?? "Verified client"}
                        {review.isDemo ? " · Archive review" : ""}
                      </small>
                    </article>
                  ))}
                </div>
              )}

              <form className="lux-review-form" onSubmit={handleReviewSubmit}>
                <h3>WRITE A REVIEW</h3>
                <div className="lux-rating-picker" role="group" aria-label="Choose rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={star <= reviewForm.rating ? "active" : ""}
                      onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                      aria-label={`${star} stars`}
                    >
                      <Star size={17} fill={star <= reviewForm.rating ? "currentColor" : "none"} />
                    </button>
                  ))}
                  <span>{reviewForm.rating} / 5</span>
                </div>
                <div className="lux-review-inputs">
                  <input
                    placeholder="Headline"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                  <input
                    placeholder="Share your impression on fabric, cut, and proportion…"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                    required
                  />
                </div>
                <button type="submit" className="lux-btn-dark" disabled={submittingReview}>
                  {submittingReview ? "PUBLISHING…" : "PUBLISH REVIEW"}
                </button>
              </form>
            </section>
          )}

          {/* Related Pieces */}
          {!loading && !error && related.length > 0 && (
            <section className="lux-section lux-border-top">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">COMPLETE THE SILHOUETTE</span>
                  <h2 className="lux-display-h2">You May Also Like</h2>
                </div>
                <Link className="lux-link-arrow" to="/shop">
                  <span>VIEW ALL</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
              <div className="lux-product-grid">
                {related.slice(0, 4).map((product, i) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    index={i}
                    onAddToCart={handleAddToCart}
                    onAddToWish={handleAddToWish}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Fullscreen High-Res Editorial Lightbox */}
      <AnimatePresence>
        {lightboxOpen && selectedImage && (
          <motion.div
            className="lux-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen garment view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              className="lux-lightbox-close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen view"
            >
              <X size={24} strokeWidth={1.3} />
            </button>
            <motion.img
              src={imageUrl(selectedImage)}
              alt={detail?.productName || "Garment preview"}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            />
            {images.length > 1 && (
              <div className="lux-lightbox-nav" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((prev) => (prev - 1 + images.length) % images.length)}
                  aria-label="Previous angle"
                >
                  <ArrowLeft size={18} />
                </button>
                <span>
                  {selectedIdx + 1} / {images.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((prev) => (prev + 1) % images.length)}
                  aria-label="Next angle"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {viewer3DOpen && detail && (
        <Product3DModal product={detail} onClose={() => setViewer3DOpen(false)} />
      )}

      <Footer />
    </>
  );
};

export default ProductDetail;
