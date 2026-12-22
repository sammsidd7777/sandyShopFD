import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, ShoppingBag, Sparkles, X } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { imageUrl } from "../../lib/api";
import { handleAddToCart, handleAddToWish } from "../../pages/helperCart";

const QuickViewModal = () => {
  const { quickViewProduct, closeQuickView, formatPrice, t } = useLocale();
  const { stopScroll, startScroll } = useSmoothScroll();
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedImg(0);
      setSelectedSize(quickViewProduct.variants?.[0]?.size || "");
      stopScroll();
    } else {
      startScroll();
    }
    return () => startScroll();
  }, [quickViewProduct, stopScroll, startScroll]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeQuickView]);

  const product = quickViewProduct;
  const images = product?.productImg?.length ? product.productImg : [];
  const hasDiscount =
    product &&
    Number.isFinite(product.discountedPrice) &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.productPrice;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="lux-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.productName}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeQuickView();
          }}
        >
          <motion.div
            className="lux-quickview-modal"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              type="button"
              className="lux-quickview-close"
              onClick={closeQuickView}
              aria-label="Close quick view"
            >
              <X size={20} strokeWidth={1.4} />
            </button>

            <div className="lux-quickview-gallery">
              <div className="lux-quickview-stage">
                {images[selectedImg] && (
                  <motion.img
                    key={images[selectedImg]}
                    src={imageUrl(images[selectedImg])}
                    alt={product.productName}
                    initial={{ opacity: 0.2, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </div>
              {images.length > 1 && (
                <div className="lux-quickview-thumbs">
                  {images.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      className={i === selectedImg ? "active" : ""}
                      onClick={() => setSelectedImg(i)}
                      aria-label={`View angle ${i + 1}`}
                    >
                      <img src={imageUrl(img)} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lux-quickview-info">
              <span className="lux-eyebrow">
                {(product.productBrand || product.productCategory || "ATELIER").toUpperCase()}
              </span>
              <h2>{product.productName}</h2>
              <div className="lux-quickview-price">
                <span>{formatPrice(hasDiscount ? product.discountedPrice : product.productPrice)}</span>
                {hasDiscount && <del>{formatPrice(product.productPrice)}</del>}
              </div>
              {product.productDescription && (
                <p className="lux-quickview-desc">{product.productDescription}</p>
              )}

              {product.variants?.length > 0 && (
                <div className="lux-quickview-sizes">
                  <span>SELECT SIZE</span>
                  <div>
                    {[...new Set(product.variants.map((v) => v.size))].map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={selectedSize === size ? "active" : ""}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="lux-quickview-actions">
                {!product.demoPreview ? (
                  <>
                    <button
                      type="button"
                      className="lux-btn-dark"
                      onClick={async () => {
                        await handleAddToCart(product._id);
                        closeQuickView();
                      }}
                    >
                      <ShoppingBag size={15} /> {t("addToBag")}
                    </button>
                    <button
                      type="button"
                      className="lux-btn-outline"
                      onClick={() => handleAddToWish(product._id)}
                    >
                      <Heart size={15} /> WISHLIST
                    </button>
                  </>
                ) : (
                  <Link to={`/productDetail/${product._id}`} className="lux-btn-dark" onClick={closeQuickView}>
                    {t("viewPiece")} <ArrowRight size={15} />
                  </Link>
                )}
              </div>

              <div className="lux-quickview-links">
                <Link to={`/productDetail/${product._id}`} onClick={closeQuickView}>
                  Full Specifications &amp; Reviews <ArrowRight size={13} />
                </Link>
                <Link to={`/try-on?productId=${product._id}`} onClick={closeQuickView}>
                  <Sparkles size={13} /> Launch AI Virtual Try-On
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuickViewModal;
