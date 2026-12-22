/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { imageUrl } from "../lib/api";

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

export default function ProductCard({ product, onAddToCart, onAddToWish, onRemoveFromWish, index = 0 }) {
  const primaryImage = product.productImg?.[0];
  const secondaryImage = product.productImg?.[1];
  const discountPct = hasDiscount(product)
    ? Math.round(((product.productPrice - product.discountedPrice) / product.productPrice) * 100)
    : 0;

  return (
    <motion.article
      className="product-card apple-product-card"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.05, 0.25), ease: "easeOut" }}
    >
      <div className="product-card-media">
        <div className="product-card-badges">
          {product.isDemo && <span className="product-badge demo">Demo</span>}
          {product.isFlashSale && <span className="product-badge flash">Flash Sale</span>}
          {discountPct > 0 && <span className="product-badge discount">-{discountPct}%</span>}
          {product.isTrending && !product.isFlashSale && <span className="product-badge trending">Trending</span>}
          {product.isBestSeller && !product.isTrending && <span className="product-badge best">Best Seller</span>}
        </div>

        <Link to={`/productDetail/${product._id}`} className="product-card-img-link" aria-label={`View ${product.productName}`}>
          {primaryImage ? (
            <>
              <img className="product-img-primary" src={imageUrl(primaryImage)} alt={product.productName} loading="lazy" />
              {secondaryImage && (
                <img className="product-img-secondary" src={imageUrl(secondaryImage)} alt="" loading="lazy" aria-hidden="true" />
              )}
            </>
          ) : (
            <div className="empty-state">Image unavailable</div>
          )}
        </Link>

        {!product.demoPreview && (
          <div className="product-card-actions">
            {onRemoveFromWish ? (
              <motion.button
                whileTap={{ scale: 0.92 }}
                className="product-action"
                type="button"
                aria-label={`Remove ${product.productName} from wishlist`}
                onClick={() => onRemoveFromWish(product._id)}
              >
                <Trash2 size={15} />
              </motion.button>
            ) : (
              <motion.button
                whileTap={{ scale: 0.92 }}
                className="product-action"
                type="button"
                aria-label={`Add ${product.productName} to wishlist`}
                onClick={() => onAddToWish(product._id)}
              >
                <Heart size={15} />
              </motion.button>
            )}
            <Link
              className="product-action"
              to={`/try-on?productId=${product._id}`}
              aria-label={`Try on ${product.productName} virtually`}
              title="AI Virtual Try-On"
            >
              <Sparkles size={15} />
            </Link>
            <motion.button
              whileTap={{ scale: 0.92 }}
              className="product-action primary"
              type="button"
              aria-label={`Add ${product.productName} to cart`}
              onClick={() => onAddToCart(product._id)}
            >
              <ShoppingBag size={15} />
            </motion.button>
          </div>
        )}
      </div>

      <div className="product-card-info">
        <div className="product-card-meta">
          <span>{product.productBrand || product.productCategory}</span>
          <span>{product.productCategory}</span>
        </div>
        <Link className="product-card-title" to={`/productDetail/${product._id}`}>
          {product.productName}
        </Link>
        <div className="product-card-prices">
          <span className="product-card-price">
            {formatPrice(hasDiscount(product) ? product.discountedPrice : product.productPrice)}
          </span>
          {hasDiscount(product) && <del>{formatPrice(product.productPrice)}</del>}
        </div>
      </div>
    </motion.article>
  );
}
