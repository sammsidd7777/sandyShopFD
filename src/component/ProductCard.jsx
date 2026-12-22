/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Box, Columns, Eye, Heart, Plus, Sparkles, Trash2 } from "lucide-react";
import { imageUrl } from "../lib/api";
import { useLocale } from "../context/LocaleContext";
import Product3DModal from "./studio/Product3DModal";

const hasDiscount = (product) =>
  Number.isFinite(product.discountedPrice) &&
  product.discountedPrice > 0 &&
  product.discountedPrice < product.productPrice;

export default function ProductCard({
  product,
  onAddToCart,
  onAddToWish,
  onRemoveFromWish,
  index = 0,
}) {
  const prefersReduced = useReducedMotion();
  const { formatPrice, t, openQuickView, toggleCompare, compareItems, playClick } = useLocale();
  const [viewerOpen, setViewerOpen] = useState(false);

  const primaryImage = product.productImg?.[0];
  const secondaryImage = product.productImg?.[1];
  const discountPct = hasDiscount(product)
    ? Math.round(((product.productPrice - product.discountedPrice) / product.productPrice) * 100)
    : 0;
  const isComparing = compareItems.some((c) => c._id === product._id);
  const has3D = Boolean(product.model3dUrl);

  return (
    <>
      <motion.article
        className="lux-product-card"
        initial={prefersReduced ? false : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{
          duration: 0.72,
          delay: Math.min((index % 4) * 0.08, 0.28),
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <div className="lux-product-media" data-cursor="VIEW">
          <div className="lux-product-tags">
            {has3D && <span className="lux-tag dark">3D VIEW</span>}
            {product.isFlashSale && <span className="lux-tag dark">LIMITED</span>}
            {discountPct > 0 && <span className="lux-tag dark">−{discountPct}%</span>}
            {product.isTrending && !product.isFlashSale && <span className="lux-tag">TRENDING</span>}
            {product.isBestSeller && !product.isTrending && <span className="lux-tag">ESSENTIAL</span>}
            {product.isDemo && !discountPct && <span className="lux-tag muted">LOOKBOOK</span>}
          </div>

          <Link
            to={`/productDetail/${product._id}`}
            className="lux-product-img-link"
            aria-label={`View ${product.productName}`}
            onClick={playClick}
          >
            {primaryImage ? (
              <>
                <img
                  className="lux-img-primary"
                  src={imageUrl(primaryImage)}
                  alt={product.productName}
                  loading="lazy"
                  decoding="async"
                />
                {secondaryImage && (
                  <img
                    className="lux-img-secondary"
                    src={imageUrl(secondaryImage)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    aria-hidden="true"
                  />
                )}
              </>
            ) : (
              <div className="lux-img-placeholder">SANDY.</div>
            )}
          </Link>

          <div className="lux-product-overlay-actions">
            {!product.demoPreview ? (
              <button
                type="button"
                className="lux-quick-add"
                onClick={() => {
                  playClick();
                  onAddToCart?.(product._id);
                }}
                aria-label={`Add ${product.productName} to shopping bag`}
              >
                <Plus size={14} strokeWidth={1.6} />
                <span>{t("quickAdd")}</span>
              </button>
            ) : (
              <button
                type="button"
                className="lux-quick-add"
                onClick={() => {
                  playClick();
                  openQuickView(product);
                }}
                aria-label={`Quick view ${product.productName}`}
              >
                <Eye size={14} strokeWidth={1.6} />
                <span>{t("quickView")}</span>
              </button>
            )}

            <div className="lux-quick-icons">
              {has3D && (
                <button
                  type="button"
                  className="lux-quick-icon"
                  aria-label={`Open 3D view for ${product.productName}`}
                  title="3D View"
                  onClick={() => {
                    playClick();
                    setViewerOpen(true);
                  }}
                >
                  <Box size={14} strokeWidth={1.5} />
                </button>
              )}
              {!product.demoPreview && (
                <button
                  type="button"
                  className="lux-quick-icon"
                  aria-label={`Quick view ${product.productName}`}
                  title="Quick View"
                  onClick={() => {
                    playClick();
                    openQuickView(product);
                  }}
                >
                  <Eye size={14} strokeWidth={1.5} />
                </button>
              )}
              <button
                type="button"
                className={`lux-quick-icon${isComparing ? " active" : ""}`}
                aria-label={`Compare ${product.productName}`}
                title={isComparing ? "Remove from compare" : "Compare piece"}
                onClick={() => {
                  playClick();
                  toggleCompare(product);
                }}
              >
                <Columns size={14} strokeWidth={1.5} />
              </button>
              {!product.demoPreview &&
                (onRemoveFromWish ? (
                  <button
                    type="button"
                    className="lux-quick-icon"
                    aria-label={`Remove ${product.productName} from wishlist`}
                    onClick={() => onRemoveFromWish(product._id)}
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="lux-quick-icon"
                    aria-label={`Save ${product.productName} to wishlist`}
                    onClick={() => onAddToWish?.(product._id)}
                  >
                    <Heart size={14} strokeWidth={1.5} />
                  </button>
                ))}
              <Link
                className="lux-quick-icon"
                to={`/try-on?productId=${product._id}`}
                aria-label={`AI Virtual Try-On for ${product.productName}`}
                title="AI Virtual Try-On"
              >
                <Sparkles size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>

        <div className="lux-product-info">
          <div className="lux-product-meta">
            <span>{(product.productCategory || "ATELIER").toUpperCase()}</span>
            {product.productBrand && <span>{product.productBrand.toUpperCase()}</span>}
          </div>
          <div className="lux-product-row">
            <Link className="lux-product-title" to={`/productDetail/${product._id}`}>
              {product.productName}
            </Link>
            <div className="lux-product-prices">
              <span className="lux-price-current">
                {formatPrice(hasDiscount(product) ? product.discountedPrice : product.productPrice)}
              </span>
              {hasDiscount(product) && (
                <del className="lux-price-original">{formatPrice(product.productPrice)}</del>
              )}
            </div>
          </div>
        </div>
      </motion.article>

      {viewerOpen && (
        <Product3DModal product={product} onClose={() => setViewerOpen(false)} />
      )}
    </>
  );
}
