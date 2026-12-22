import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Download,
  History,
  ShoppingBag,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import Header from "../component/Header";
import Footer from "../component/Footer";
import { imageUrl } from "../lib/api";
import { handleAddToCart } from "./helperCart";
import {
  useDeleteTryOnSessionMutation,
  useGenerateTryOnMutation,
  useGetCatalogProductsQuery,
  useGetCurrentUserQuery,
  useGetTryOnHistoryQuery,
} from "../store/adminApi";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price ?? 0);

const FIT_PRESETS = {
  tailored: { scale: 0.56, opacity: 0.94, label: "Tailored" },
  regular: { scale: 0.64, opacity: 0.92, label: "Regular" },
  relaxed: { scale: 0.74, opacity: 0.9, label: "Relaxed" },
};

const TryOnPage = () => {
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get("productId") || "";
  const { data: products = [], isLoading: loadingProducts } = useGetCatalogProductsQuery();
  const { data: user } = useGetCurrentUserQuery();
  const { data: history = [] } = useGetTryOnHistoryQuery(undefined, { skip: !user });
  const [generateTryOn, { isLoading: isGenerating }] = useGenerateTryOnMutation();
  const [deleteSession] = useDeleteTryOnSessionMutation();

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(preselectedId);
  const [productSearch, setProductSearch] = useState("");
  const [fitStyle, setFitStyle] = useState("regular");
  const [scale, setScale] = useState(0.64);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(40);
  const [opacity, setOpacity] = useState(0.92);
  const [lighting, setLighting] = useState(1);
  const [savedSession, setSavedSession] = useState(null);

  const canvasRef = useRef(null);

  useEffect(() => {
    if (!selectedProductId && products.length > 0) {
      setSelectedProductId(preselectedId || products[0]._id);
    }
  }, [products, preselectedId, selectedProductId]);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === selectedProductId) || products[0] || null,
    [products, selectedProductId]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.productName} ${p.productBrand || ""} ${p.productCategory || ""}`.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreviewUrl(url);
    setSavedSession(null);
  };

  const applyFitPreset = (style) => {
    setFitStyle(style);
    const preset = FIT_PRESETS[style];
    if (preset) {
      setScale(preset.scale);
      setOpacity(preset.opacity);
    }
  };

  // Render live composite onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !photoPreviewUrl) return;
    const ctx = canvas.getContext("2d");
    const width = 560;
    const height = 700;
    canvas.width = width;
    canvas.height = height;

    const personImg = new Image();
    personImg.crossOrigin = "anonymous";
    personImg.onload = () => {
      ctx.clearRect(0, 0, width, height);
      // Cover-fit person photo
      const imgRatio = personImg.width / personImg.height;
      const canvasRatio = width / height;
      let drawW = width;
      let drawH = height;
      let dx = 0;
      let dy = 0;
      if (imgRatio > canvasRatio) {
        drawW = height * imgRatio;
        dx = (width - drawW) / 2;
      } else {
        drawH = width / imgRatio;
        dy = (height - drawH) / 2;
      }
      ctx.filter = "none";
      ctx.drawImage(personImg, dx, dy, drawW, drawH);

      if (!selectedProduct?.productImg?.[0]) return;
      const garmentImg = new Image();
      garmentImg.crossOrigin = "anonymous";
      garmentImg.onload = () => {
        ctx.save();
        const gW = width * scale;
        const gH = (garmentImg.height / garmentImg.width) * gW;
        const gx = (width - gW) / 2 + offsetX;
        const gy = height * 0.38 - gH / 2 + offsetY;
        ctx.globalAlpha = opacity;
        ctx.filter = `brightness(${lighting}) contrast(${0.95 + (lighting - 1) * 0.3}) drop-shadow(0 18px 24px rgba(0,0,0,0.28))`;
        ctx.drawImage(garmentImg, gx, gy, gW, gH);
        ctx.restore();
      };
      garmentImg.src = imageUrl(selectedProduct.productImg[0]);
    };
    personImg.src = photoPreviewUrl;
  }, [photoPreviewUrl, selectedProduct, scale, offsetX, offsetY, opacity, lighting]);

  const handleGenerate = async () => {
    if (!photoFile) {
      toast.error("Please upload your photo first");
      return;
    }
    if (!selectedProduct) {
      toast.error("Select a product to try on");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("customerPhoto", photoFile);
      formData.append("productId", selectedProduct._id);
      formData.append("fitStyle", fitStyle);
      formData.append("scale", String(scale));
      formData.append("offsetX", String(offsetX));
      formData.append("offsetY", String(offsetY));
      formData.append("opacity", String(opacity));
      formData.append("lighting", String(lighting));

      const canvas = canvasRef.current;
      if (canvas) {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png", 0.92));
        if (blob) {
          formData.append("previewImage", blob, "tryon-preview.png");
        }
      }
      const session = await generateTryOn(formData).unwrap();
      setSavedSession(session);
      toast.success("Virtual Try-On preview generated & saved!");
    } catch (err) {
      toast.error(err?.data?.message || "Could not generate try-on preview");
    }
  };

  const downloadPreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `sandy-tryon-${selectedProduct?.productName?.replace(/\s+/g, "-").toLowerCase() || "outfit"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <>
      <Header />
      <main className="tryon-page">
        <div className="content-wrap">
          <div className="page-heading">
            <p className="eyebrow">
              <Sparkles size={13} aria-hidden="true" /> AI Virtual Try-On Studio
            </p>
            <h1>Preview outfits on your photo.</h1>
            <p>Upload a portrait or full-body photo, select any item from our catalog, calibrate the fit, and save your preview.</p>
          </div>

          <div className="tryon-grid">
            {/* Left: Studio Stage */}
            <section className="tryon-stage-card">
              <div className="tryon-canvas-wrap">
                {photoPreviewUrl ? (
                  <canvas ref={canvasRef} className="tryon-canvas" />
                ) : (
                  <label className="tryon-upload-dropzone" htmlFor="tryon-photo-input">
                    <Upload size={32} strokeWidth={1.5} />
                    <strong>Upload your photo</strong>
                    <span>JPEG, PNG, or WebP · Front-facing photo recommended</span>
                    <span className="button-primary">Choose photo</span>
                  </label>
                )}
                <input
                  id="tryon-photo-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </div>

              {photoPreviewUrl && (
                <div className="tryon-stage-actions">
                  <label className="management-secondary-button" htmlFor="tryon-photo-input">
                    <Upload size={15} /> Change photo
                  </label>
                  <button
                    type="button"
                    className="button-primary"
                    disabled={isGenerating}
                    onClick={handleGenerate}
                  >
                    <Sparkles size={15} /> {isGenerating ? "Generating…" : "Generate & Save Preview"}
                  </button>
                  <button type="button" className="management-secondary-button" onClick={downloadPreview}>
                    <Download size={15} /> Download PNG
                  </button>
                </div>
              )}

              {savedSession && (
                <motion.div
                  className="tryon-saved-banner"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div>
                    <strong>Preview saved to your studio</strong>
                    <span>Engine: {savedSession.engine} · Fit: {savedSession.fitSettings?.fitStyle}</span>
                  </div>
                  {selectedProduct && (
                    <button
                      type="button"
                      className="button-primary"
                      onClick={() => handleAddToCart(selectedProduct._id)}
                    >
                      <ShoppingBag size={15} /> Add item to bag
                    </button>
                  )}
                </motion.div>
              )}
            </section>

            {/* Right: Fit Controls & Garment Picker */}
            <aside className="tryon-controls-col">
              <section className="tryon-panel">
                <h2>
                  <Sliders size={16} /> Fit &amp; Lighting Calibration
                </h2>
                <div className="tryon-fit-pills">
                  {Object.entries(FIT_PRESETS).map(([key, info]) => (
                    <button
                      key={key}
                      type="button"
                      className={fitStyle === key ? "active" : ""}
                      onClick={() => applyFitPreset(key)}
                    >
                      {info.label}
                    </button>
                  ))}
                </div>
                <div className="tryon-sliders">
                  <label>
                    <span>Scale ({Math.round(scale * 100)}%)</span>
                    <input type="range" min="0.25" max="1.15" step="0.02" value={scale} onChange={(e) => setScale(Number(e.target.value))} />
                  </label>
                  <label>
                    <span>Vertical position ({offsetY}px)</span>
                    <input type="range" min="-220" max="240" step="4" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
                  </label>
                  <label>
                    <span>Horizontal position ({offsetX}px)</span>
                    <input type="range" min="-180" max="180" step="4" value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
                  </label>
                  <label>
                    <span>Blend opacity ({Math.round(opacity * 100)}%)</span>
                    <input type="range" min="0.4" max="1" step="0.02" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
                  </label>
                  <label>
                    <span>Lighting harmony ({Math.round(lighting * 100)}%)</span>
                    <input type="range" min="0.65" max="1.35" step="0.03" value={lighting} onChange={(e) => setLighting(Number(e.target.value))} />
                  </label>
                </div>
              </section>

              <section className="tryon-panel">
                <div className="tryon-panel-head">
                  <h2>Select product</h2>
                  <input
                    type="search"
                    placeholder="Search catalog…"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>
                {loadingProducts ? (
                  <p className="loading-state">Loading products…</p>
                ) : (
                  <div className="tryon-product-list">
                    {filteredProducts.slice(0, 24).map((product) => (
                      <button
                        key={product._id}
                        type="button"
                        className={`tryon-product-item${selectedProduct?._id === product._id ? " active" : ""}`}
                        onClick={() => setSelectedProductId(product._id)}
                      >
                        <img src={imageUrl(product.productImg?.[0])} alt={product.productName} />
                        <div>
                          <strong>{product.productName}</strong>
                          <span>{product.productBrand || product.productCategory}</span>
                          <b>{formatPrice(product.discountedPrice || product.productPrice)}</b>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </aside>
          </div>

          {user && history.length > 0 && (
            <section className="section-block tryon-history-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><History size={13} /> Saved Previews</p>
                  <h2>Your Try-On History</h2>
                </div>
              </div>
              <div className="tryon-history-grid">
                {history.map((item) => (
                  <article key={item._id} className="tryon-history-card">
                    <img src={imageUrl(item.previewImage)} alt={item.productId?.productName || "Try-on preview"} />
                    <div className="tryon-history-meta">
                      <div>
                        <strong>{item.productId?.productName || "Outfit preview"}</strong>
                        <span>{new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                      </div>
                      <div className="tryon-history-actions">
                        {item.productId?._id && (
                          <Link to={`/productDetail/${item.productId._id}`} className="text-link">View</Link>
                        )}
                        <button
                          type="button"
                          aria-label="Delete try-on preview"
                          onClick={() => deleteSession(item._id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default TryOnPage;
