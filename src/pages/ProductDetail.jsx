import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, Star } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../component/Header";
import Footer from "../component/Footer";
import ProductCard from "../component/ProductCard";
import { apiRequest, imageUrl } from "../lib/api";
import { handleAddToCart, handleAddToWish } from "./helperCart";
import DemoModeNotice from "../component/DemoModeNotice";
import { demoProducts, findDemoProduct } from "../lib/demoStorefront";
import { useRecordProductViewMutation, useSubmitProductReviewMutation } from "../store/adminApi";

const RECENT_KEY = "sandy_recently_viewed";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const hasDiscount = (product) =>
  Number.isFinite(product.discountedPrice) &&
  product.discountedPrice > 0 &&
  product.discountedPrice < product.productPrice;

const ProductDetail = () => {
  const [detail, setDetail] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ count: 0, averageRating: 0 });
  const [selectedImage, setSelectedImage] = useState("");
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [isZooming, setIsZooming] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", comment: "" });
  const [submitReview, { isLoading: submittingReview }] = useSubmitProductReviewMutation();
  const [recordView] = useRecordProductViewMutation();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const { id } = useParams();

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
      toast.success("Thank you for your review!");
    } catch (err) {
      toast.error(err?.data?.message || "Please sign in to submit a review");
    }
  };

  useEffect(() => {
    let active = true;
    setError("");
    setDetail(null);
    setLoading(true);
    const previewProduct = findDemoProduct(id);
    if (previewProduct) {
      setDetail(previewProduct);
      setSelectedImage(previewProduct.productImg[0]);
      setRelated(demoProducts.filter((product) => product.productCategory === previewProduct.productCategory && product._id !== id).slice(0, 4));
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
        setSelectedImage(data.product.productImg?.[0] ?? "");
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
  }, [id]);

  return (
    <>
      <Header />
      <main className="content-wrap">
        {loading && <div className="loading-state" role="status">Finding the details…</div>}
        {!loading && error && (
          <div className="error-state" role="alert">
            <p>{error}</p>
            <Link className="text-link" to="/shop">Return to the collection</Link>
          </div>
        )}
        {!loading && detail && (
          <div className="product-detail-layout">
            <div className="gallery-layout">
              <div className="gallery-thumbnails" aria-label="Product images">
                {(detail.productImg ?? []).map((image) => (
                  <button
                    className={`gallery-thumbnail${selectedImage === image ? " selected" : ""}`}
                    key={image}
                    type="button"
                    aria-label={`View ${detail.productName} image`}
                    aria-pressed={selectedImage === image}
                    onClick={() => setSelectedImage(image)}
                  >
                    <img src={imageUrl(image)} alt="" />
                  </button>
                ))}
              </div>
              <div
                className={`gallery-main gallery-zoomable${isZooming ? " zooming" : ""}`}
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomOrigin(`${x}% ${y}%`);
                }}
              >
                {selectedImage && (
                  <motion.img
                    key={selectedImage}
                    src={imageUrl(selectedImage)}
                    alt={detail.productName}
                    initial={{ opacity: 0.4, scale: 0.98 }}
                    animate={{ opacity: 1, scale: isZooming ? 1.55 : 1 }}
                    transition={{ duration: 0.28 }}
                    style={{ transformOrigin: zoomOrigin }}
                  />
                )}
              </div>
            </div>

            <section className="product-information">
              {detail.demoPreview && <DemoModeNotice compact />}
              <p className="eyebrow">{detail.productBrand || detail.productCategory}</p>
              <h1 className="product-title">{detail.productName}</h1>
              <p className="product-detail-price">
                {formatPrice(hasDiscount(detail) ? detail.discountedPrice : detail.productPrice)}
                {hasDiscount(detail) && <del>{formatPrice(detail.productPrice)}</del>}
              </p>
              {detail.productDescription && <p className="product-description">{detail.productDescription}</p>}
              <p className="product-rating" aria-label={`${reviewSummary.averageRating.toFixed(1)} out of 5 from ${reviewSummary.count} reviews`}>
                <span aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <i
                      className={index < Math.round(reviewSummary.averageRating) ? "fa-solid fa-star" : "fa-regular fa-star"}
                      key={index}
                    />
                  ))}
                </span>
                {reviewSummary.count > 0
                  ? `${reviewSummary.averageRating.toFixed(1)} · ${reviewSummary.count} reviews`
                  : "No reviews yet"}
              </p>
              {detail.variants?.length > 0 && (
                <div className="variant-list" aria-label="Available variants">
                  <p className="product-description">Select size / colour</p>
                  <div className="variant-pills">
                    {detail.variants.map((variant, idx) => {
                      const key = `${variant.sku || idx}-${variant.size}-${variant.color}`;
                      const isSel = selectedVariant === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          className={`variant-pill${isSel ? " active" : ""}`}
                          onClick={() => setSelectedVariant(key)}
                        >
                          {variant.size}{variant.color ? ` / ${variant.color}` : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {Number.isFinite(detail.stockQuantity) && (
                <p className="product-description">
                  {detail.stockQuantity > 0 ? `${detail.stockQuantity} available` : "Currently out of stock"}
                </p>
              )}
              <p className="product-description">Thoughtfully selected for comfort, durability and everyday wear.</p>
              <button className="button-primary" type="button" disabled={detail.demoPreview} onClick={() => handleAddToCart(detail._id)}>
                {detail.demoPreview ? "Preview only" : "Add to bag"} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </button>
              <Link
                className="button-secondary tryon-product-cta"
                to={`/try-on?productId=${detail._id}`}
              >
                <Sparkles size={16} aria-hidden="true" /> Virtual Try-On Studio
              </Link>
              <button
                className="button-secondary"
                type="button"
                disabled={detail.demoPreview}
                onClick={() => handleAddToWish(detail._id)}
                style={{ width: "100%", marginTop: 10, background: "white", color: "var(--ink)" }}
              >
                Add to wishlist <i className="fa-regular fa-heart" aria-hidden="true" />
              </button>
            </section>
          </div>
        )}

        {!loading && !error && detail && !detail.demoPreview && (
          <section className="section-block">
            <div className="section-heading">
              <div>
                <p className="eyebrow">From the community</p>
                <h2>Customer reviews</h2>
              </div>
              <span className="text-link">
                {reviewSummary.count > 0
                  ? `${reviewSummary.averageRating.toFixed(1)} / 5 · ${reviewSummary.count} reviews`
                  : "Be the first to review"}
              </span>
            </div>

            {reviews.length > 0 && (
              <div className="review-grid">
                {reviews.slice(0, 6).map((review) => (
                  <article className="review-card" key={review._id}>
                    <p className="review-stars" aria-label={`${review.rating} out of 5`}>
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
                    <small>{review.customerId?.name ?? "Verified customer"}{review.isDemo ? " · Demo review" : ""}</small>
                  </article>
                ))}
              </div>
            )}

            <form className="review-submit-card" onSubmit={handleReviewSubmit}>
              <h3>Write a review</h3>
              <div className="review-rating-picker" role="group" aria-label="Choose rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={star <= reviewForm.rating ? "active" : ""}
                    onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                    aria-label={`${star} stars`}
                  >
                    <Star size={18} fill={star <= reviewForm.rating ? "currentColor" : "none"} />
                  </button>
                ))}
                <span>{reviewForm.rating} / 5</span>
              </div>
              <div className="management-form-grid">
                <input
                  placeholder="Review headline"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
                <input
                  placeholder="Share your thoughts on fit, finish, and quality…"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="button-primary" disabled={submittingReview}>
                {submittingReview ? "Posting…" : "Post review"}
              </button>
            </form>
          </section>
        )}

        {!loading && !error && related.length > 0 && (
          <section className="section-block">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Keep exploring</p>
                <h2>You may also like</h2>
              </div>
              <Link className="text-link" to="/shop">View all <i className="fa-solid fa-arrow-right" /></Link>
            </div>
            <div className="product-grid">
              {related.slice(0, 4).map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onAddToWish={handleAddToWish}
                />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
};

export default ProductDetail;
