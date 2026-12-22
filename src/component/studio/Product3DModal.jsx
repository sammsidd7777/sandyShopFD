/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Product3DViewer from "./Product3DViewer";

const Product3DModal = ({ product, onClose }) => {
  useEffect(() => {
    if (!product) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="lux-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`3D view for ${product.productName}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.div
            className="studio-3d-modal"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="studio-3d-modal-head">
              <div>
                <span className="lux-eyebrow">
                  {(product.productBrand || product.productCategory || "ATELIER").toUpperCase()}
                </span>
                <h2>{product.productName}</h2>
              </div>
              <button
                type="button"
                className="lux-overlay-close"
                onClick={onClose}
                aria-label="Close 3D viewer"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </header>

            <Product3DViewer
              modelUrl={product.model3dUrl || ""}
              images={product.productImg || []}
              productName={product.productName}
              className="modal-embedded"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Product3DModal;
