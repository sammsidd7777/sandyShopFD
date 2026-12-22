import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Columns, ShoppingBag, X } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { imageUrl } from "../../lib/api";
import { handleAddToCart } from "../../pages/helperCart";

const CompareDrawer = () => {
  const { compareItems, toggleCompare, clearCompare, formatPrice } = useLocale();
  const [expanded, setExpanded] = useState(false);

  if (compareItems.length === 0) return null;

  return (
    <>
      <div className="lux-compare-tray" role="region" aria-label="Product comparison tray">
        <div className="lux-compare-tray-items">
          <span className="lux-compare-label">
            <Columns size={14} /> COMPARE ({compareItems.length}/3)
          </span>
          <div className="lux-compare-chips">
            {compareItems.map((item) => (
              <div key={item._id} className="lux-compare-chip">
                {item.productImg?.[0] && <img src={imageUrl(item.productImg[0])} alt={item.productName} />}
                <span>{item.productName}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(item)}
                  aria-label={`Remove ${item.productName} from comparison`}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="lux-compare-tray-actions">
          <button type="button" className="lux-compare-open" onClick={() => setExpanded(true)}>
            COMPARE NOW <ArrowRight size={13} />
          </button>
          <button type="button" className="lux-compare-clear" onClick={clearCompare}>
            CLEAR
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className="lux-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Compare selected pieces"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setExpanded(false);
            }}
          >
            <motion.div
              className="lux-compare-modal"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            >
              <header className="lux-compare-modal-head">
                <div>
                  <span className="lux-eyebrow">SIDE-BY-SIDE ARCHIVE COMPARISON</span>
                  <h2>Selected Silhouettes</h2>
                </div>
                <button
                  type="button"
                  className="lux-overlay-close"
                  onClick={() => setExpanded(false)}
                  aria-label="Close comparison"
                >
                  <X size={20} strokeWidth={1.4} />
                </button>
              </header>

              <div className="lux-compare-grid" style={{ gridTemplateColumns: `repeat(${compareItems.length}, minmax(220px, 1fr))` }}>
                {compareItems.map((p) => {
                  const effective =
                    Number.isFinite(p.discountedPrice) && p.discountedPrice > 0 && p.discountedPrice < p.productPrice
                      ? p.discountedPrice
                      : p.productPrice;
                  return (
                    <article key={p._id} className="lux-compare-col">
                      <div className="lux-compare-img">
                        {p.productImg?.[0] && <img src={imageUrl(p.productImg[0])} alt={p.productName} />}
                        <button
                          type="button"
                          onClick={() => toggleCompare(p)}
                          aria-label={`Remove ${p.productName}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <span className="lux-eyebrow">{(p.productBrand || p.productCategory || "").toUpperCase()}</span>
                      <h3>{p.productName}</h3>
                      <strong className="lux-compare-price">{formatPrice(effective)}</strong>
                      <dl className="lux-compare-specs">
                        <div>
                          <dt>Category</dt>
                          <dd>{p.productCategory || "Atelier"}</dd>
                        </div>
                        <div>
                          <dt>Type</dt>
                          <dd>{p.productType || "Ready-to-Wear"}</dd>
                        </div>
                        <div>
                          <dt>Sizes</dt>
                          <dd>
                            {p.variants?.length
                              ? [...new Set(p.variants.map((v) => v.size))].join(", ")
                              : "Standard"}
                          </dd>
                        </div>
                      </dl>
                      <p className="lux-compare-desc">{p.productDescription}</p>
                      <div className="lux-compare-actions">
                        <Link to={`/productDetail/${p._id}`} className="lux-btn-outline" onClick={() => setExpanded(false)}>
                          VIEW PIECE
                        </Link>
                        {!p.demoPreview && (
                          <button
                            type="button"
                            className="lux-btn-dark"
                            onClick={() => handleAddToCart(p._id)}
                          >
                            <ShoppingBag size={14} /> ADD
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CompareDrawer;
