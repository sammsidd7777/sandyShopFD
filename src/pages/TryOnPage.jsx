import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Box,
  CheckCircle2,
  Download,
  History,
  ImagePlus,
  Loader2,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Header from "../component/Header";
import Footer from "../component/Footer";
import ScrollProgressHUD from "../component/luxury/ScrollProgressHUD";
import { SplitText } from "../component/luxury/AnimatedText";
import BeforeAfterSlider from "../component/studio/BeforeAfterSlider";
import Product3DModal from "../component/studio/Product3DModal";
import { API_BASE_URL, imageUrl } from "../lib/api";
import { demoProducts } from "../lib/demoStorefront";
import { formatBytes, optimizePersonPhoto } from "../lib/imageOptimize";
import { useLocale } from "../context/LocaleContext";
import { handleAddToCart } from "./helperCart";
import {
  useDeleteTryOnSessionMutation,
  useGenerateTryOnMutation,
  useGetCatalogProductsQuery,
  useGetCurrentUserQuery,
  useGetTryOnHistoryQuery,
  useGetTryOnStatusQuery,
  useToggleSaveTryOnSessionMutation,
  useUploadTryOnPhotoMutation,
} from "../store/adminApi";

const GARMENT_CATS = [
  { value: "auto", label: "AUTO" },
  { value: "tops", label: "TOP / COAT" },
  { value: "bottoms", label: "BOTTOMS" },
  { value: "one-pieces", label: "DRESS / FULL" },
];

const GENERATION_STAGES = [
  "Validating portrait & garment details…",
  "Estimating body pose, lighting & drape…",
  "Synthesizing realistic fabric folds & fit…",
  "Refining skin tone, face identity & shadows…",
  "Finalizing high-resolution studio output…",
];

const resolveTryOnMediaUrl = (relativeOrAbsolute) => {
  if (!relativeOrAbsolute) return "";
  if (/^(https?:|blob:|data:)/i.test(relativeOrAbsolute)) return relativeOrAbsolute;
  return `${API_BASE_URL}${relativeOrAbsolute}`;
};

const TryOnPage = () => {
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get("productId") || "";
  const { formatPrice } = useLocale();

  const { data: liveProducts = [], isLoading: loadingProducts } = useGetCatalogProductsQuery();
  const { data: statusData, isLoading: loadingStatus } = useGetTryOnStatusQuery();
  const { data: user } = useGetCurrentUserQuery();
  const { data: history = [] } = useGetTryOnHistoryQuery(undefined, { skip: !user });

  const [uploadPhoto, { isLoading: isUploadingPhoto }] = useUploadTryOnPhotoMutation();
  const [generateTryOn, { isLoading: isGenerating }] = useGenerateTryOnMutation();
  const [toggleSaveSession] = useToggleSaveTryOnSessionMutation();
  const [deleteSession] = useDeleteTryOnSessionMutation();

  const usingDemoCatalog = liveProducts.length === 0;
  const products = usingDemoCatalog ? demoProducts : liveProducts;
  const aiConfigured = Boolean(statusData?.configured);
  const maxImageMb = statusData?.maxImageMb || 10;

  // Customer photograph state (retained across product swaps so user NEVER re-uploads!)
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [photoMeta, setPhotoMeta] = useState(null); // { width, height, originalSize, optimizedSize }
  const [uploadedPhotoId, setUploadedPhotoId] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Catalog selection & filters
  const [selectedProductId, setSelectedProductId] = useState(preselectedId);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [collectionTab, setCollectionTab] = useState("all"); // "all" | "new" | "featured" | "3d"
  const [garmentCategory, setGarmentCategory] = useState("auto");

  // AI generation lifecycle
  const [activeSession, setActiveSession] = useState(null); // completed TryOnSession from real AI API
  const [errorBanner, setErrorBanner] = useState(null); // { title, message, code }
  const [stageIdx, setStageIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [historyFilter, setHistoryFilter] = useState("all"); // "all" | "saved"
  const [viewer3DProduct, setViewer3DProduct] = useState(null);

  const fileInputRef = useRef(null);
  const stageTimerRef = useRef(null);
  const activeUrlRef = useRef("");

  useEffect(() => {
    if (!selectedProductId && products.length > 0) {
      setSelectedProductId(preselectedId || products[0]._id);
    }
  }, [products, preselectedId, selectedProductId]);

  useEffect(() => {
    return () => {
      if (activeUrlRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(activeUrlRef.current);
      }
      if (stageTimerRef.current) clearInterval(stageTimerRef.current);
    };
  }, []);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === selectedProductId) || products[0] || null,
    [products, selectedProductId]
  );

  // Sync garment category hint when changing product
  const selectedGarmentCategory = selectedProduct?.garmentCategory || "auto";
  useEffect(() => {
    setGarmentCategory(selectedGarmentCategory);
  }, [selectedProductId, selectedGarmentCategory]);

  const categories = useMemo(() => {
    return ["all", ...new Set(products.map((p) => p.productCategory).filter(Boolean))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = categoryFilter === "all" || (p.productCategory || "").toLowerCase() === categoryFilter.toLowerCase();
      const tabOk =
        collectionTab === "all" ||
        (collectionTab === "new" && products.slice(0, 6).some((x) => x._id === p._id)) ||
        (collectionTab === "featured" && (p.isFeatured || p.isBestSeller || p.isTrending)) ||
        (collectionTab === "3d" && Boolean(p.model3dUrl));
      const text = `${p.productName} ${p.productBrand || ""} ${p.productCategory || ""} ${p.fabric || ""} ${p.productType || ""}`.toLowerCase();
      return catOk && tabOk && (!q || text.includes(q));
    });
  }, [products, search, categoryFilter, collectionTab]);

  // Animate generation progress messages & elapsed timer
  useEffect(() => {
    if (!isGenerating) {
      if (stageTimerRef.current) {
        clearInterval(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      return undefined;
    }
    setStageIdx(0);
    setElapsedSec(0);
    stageTimerRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
      setStageIdx((i) => Math.min(GENERATION_STAGES.length - 1, i + 1));
    }, 3200);
    return () => {
      if (stageTimerRef.current) clearInterval(stageTimerRef.current);
    };
  }, [isGenerating]);

  const ingestPhoto = useCallback(
    async (rawFile) => {
      if (!rawFile) return;
      setErrorBanner(null);
      try {
        const optimized = await optimizePersonPhoto(rawFile, maxImageMb);
        if (activeUrlRef.current?.startsWith("blob:")) {
          URL.revokeObjectURL(activeUrlRef.current);
        }
        activeUrlRef.current = optimized.previewUrl;
        setPhotoFile(optimized.file);
        setPhotoPreviewUrl(optimized.previewUrl);
        setPhotoMeta({
          width: optimized.width,
          height: optimized.height,
          originalSize: optimized.originalSize,
          optimizedSize: optimized.optimizedSize,
        });
        setUploadedPhotoId("");
        setActiveSession(null);

        // If backend is reachable, pre-upload once so switching products is instant
        if (statusData) {
          try {
            const fd = new FormData();
            fd.append("customerPhoto", optimized.file);
            const res = await uploadPhoto(fd).unwrap();
            if (res?.photoId) setUploadedPhotoId(res.photoId);
          } catch {
            // Silent pre-upload fallback: photoFile will be sent directly on Generate
          }
        }
      } catch (err) {
        toast.error(err.message);
        setErrorBanner({ title: "Photograph Error", message: err.message });
      }
    },
    [maxImageMb, statusData, uploadPhoto]
  );

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) ingestPhoto(file);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) ingestPhoto(file);
  };

  const handleGenerate = async () => {
    setErrorBanner(null);

    if (!photoFile && !uploadedPhotoId) {
      toast.error("Upload your full-body photograph first");
      return;
    }
    if (!selectedProduct) {
      toast.error("Select a garment from the catalog");
      return;
    }
    if (selectedProduct.demoPreview || usingDemoCatalog) {
      setErrorBanner({
        title: "Live Product Required",
        code: "DEMO_PRODUCT",
        message:
          "AI Virtual Try-On requires a live garment from the MongoDB catalog so the backend AI provider can read its verified image. Add products in Admin or seed the database, and configure FASHN_API_KEY, FAL_KEY, or REPLICATE_API_TOKEN in sandyStoreBD/.env.",
      });
      return;
    }
    if (!aiConfigured) {
      setErrorBanner({
        title: "AI Provider Not Configured",
        code: "TRYON_NOT_CONFIGURED",
        message:
          "No AI virtual try-on provider key is active on the backend. Add FASHN_API_KEY, FAL_KEY, or REPLICATE_API_TOKEN to sandyStoreBD/.env and restart the backend to generate real photorealistic try-on previews.",
      });
      return;
    }

    try {
      const fd = new FormData();
      if (uploadedPhotoId) {
        fd.append("sourcePhotoId", uploadedPhotoId);
      } else if (photoFile) {
        fd.append("customerPhoto", photoFile);
      }
      fd.append("productId", selectedProduct._id);
      fd.append("garmentCategory", garmentCategory);

      const res = await generateTryOn(fd).unwrap();
      if (!res?.session?.previewImageUrl) {
        throw new Error("The AI provider did not return a generated preview image.");
      }
      setActiveSession(res.session);
      if (res.session.sourcePhotoId) setUploadedPhotoId(res.session.sourcePhotoId);
      toast.success(`Try-on generated via ${res.provider}/${res.model}`);
    } catch (err) {
      const msg = err?.data?.message || err?.message || "AI try-on generation failed. Please retry.";
      setErrorBanner({
        title: "Generation Failed",
        code: err?.status === 503 ? "TRYON_NOT_CONFIGURED" : "GEN_ERROR",
        message: msg,
      });
      toast.error(msg);
    }
  };

  const handleDownloadResult = async () => {
    const resultUrl = activeSession?.previewImageUrl ? resolveTryOnMediaUrl(activeSession.previewImageUrl) : "";
    if (!resultUrl) return;
    try {
      const downloadHref = resultUrl.includes("?") ? `${resultUrl}&download=1` : `${resultUrl}?download=1`;
      const response = await fetch(downloadHref, { credentials: "include" });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = `sandy-ai-tryon-${selectedProduct?.productName?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "look"}.png`;
      a.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(resultUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleToggleSave = async (session) => {
    if (!user) {
      toast("Sign in to save AI try-on looks to your wardrobe");
      return;
    }
    try {
      const updated = await toggleSaveSession({
        id: session._id,
        saved: !session.savedToWardrobe,
      }).unwrap();
      if (activeSession?._id === updated._id) setActiveSession(updated);
      toast.success(updated.savedToWardrobe ? "Saved to your wardrobe" : "Removed from saved looks");
    } catch (err) {
      toast.error(err?.data?.message || "Could not update saved status");
    }
  };

  const handleSelectSessionFromHistory = (session) => {
    setActiveSession(session);
    if (session.sourcePhotoId) setUploadedPhotoId(session.sourcePhotoId);
    if (session.customerPhotoUrl) setPhotoPreviewUrl(resolveTryOnMediaUrl(session.customerPhotoUrl));
    if (session.productId?._id) setSelectedProductId(session.productId._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const visibleHistory = useMemo(
    () => (historyFilter === "saved" ? history.filter((s) => s.savedToWardrobe) : history),
    [history, historyFilter]
  );

  const generatedUrl = activeSession?.previewImageUrl
    ? resolveTryOnMediaUrl(activeSession.previewImageUrl)
    : "";

  const effectiveBeforeUrl = activeSession?.customerPhotoUrl
    ? resolveTryOnMediaUrl(activeSession.customerPhotoUrl)
    : photoPreviewUrl;

  return (
    <>
      <Header />
      <ScrollProgressHUD />
      <main className="studio-page">
        <div className="lux-section-wrap">
          {/* Editorial Header */}
          <header className="studio-header">
            <div>
              <span className="lux-eyebrow">
                <Sparkles size={12} aria-hidden="true" /> ATELIER FITTING STUDIO
              </span>
              <SplitText text="AI Virtual Try-On" as="h1" trigger="mount" className="lux-shop-title" />
              <p className="studio-lead">
                Upload a full-body photograph once, switch effortlessly across the collection, and inspect garments in photorealistic AI fitting or interactive 3D.
              </p>
            </div>

            {/* Honest Live Provider Status Pill */}
            <div className={`studio-engine-pill${aiConfigured ? " connected" : " unconfigured"}`} role="status">
              {loadingStatus ? (
                <>
                  <Loader2 size={13} className="studio-spin" />
                  <span>CHECKING AI ENGINE…</span>
                </>
              ) : aiConfigured ? (
                <>
                  <CheckCircle2 size={14} />
                  <span>AI ENGINE ACTIVE · {statusData.provider.toUpperCase()} ({statusData.model})</span>
                </>
              ) : (
                <>
                  <AlertCircle size={14} />
                  <span>AI PROVIDER KEY REQUIRED</span>
                </>
              )}
            </div>
          </header>

          {/* Honest Configuration Notice (when no AI key is present) */}
          {!loadingStatus && !aiConfigured && (
            <aside className="studio-config-notice" role="region" aria-label="AI Try-On configuration guide">
              <div className="studio-config-notice-head">
                <AlertCircle size={16} strokeWidth={1.6} />
                <div>
                  <strong>REAL AI TRY-ON BACKEND READY — PROVIDER KEY NOT YET CONNECTED</strong>
                  <p>
                    To keep results authentic, this studio never fakes try-on photos with flat image overlays.
                    Add one provider key to <code>sandyStoreBD/.env</code> and restart the backend server to activate realistic neural garment rendering:
                  </p>
                </div>
              </div>
              <div className="studio-config-providers">
                <div>
                  <span>OPTION 1 · RECOMMENDED</span>
                  <code>FASHN_API_KEY</code>
                  <small>FASHN AI Try-On v1.6</small>
                </div>
                <div>
                  <span>OPTION 2 · QUEUE API</span>
                  <code>FAL_KEY</code>
                  <small>fal.ai FASHN v1.6 / IDM-VTON</small>
                </div>
                <div>
                  <span>OPTION 3 · OPEN WEIGHTS</span>
                  <code>REPLICATE_API_TOKEN</code>
                  <small>Replicate IDM-VTON</small>
                </div>
              </div>
            </aside>
          )}

          {/* Main Studio Workspace */}
          <div className="studio-workspace">
            {/* LEFT: Primary AI Stage & Before/After Comparison */}
            <section className="studio-stage-column">
              <div
                className={`studio-stage-card${isDragging ? " dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  id="studio-photo-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />

                {generatedUrl && effectiveBeforeUrl ? (
                  <BeforeAfterSlider
                    beforeSrc={effectiveBeforeUrl}
                    afterSrc={generatedUrl}
                    beforeLabel="ORIGINAL PHOTO"
                    afterLabel={`AI TRY-ON · ${activeSession.provider?.toUpperCase() || "AI"}`}
                    alt={selectedProduct?.productName || "Virtual try-on"}
                  />
                ) : photoPreviewUrl ? (
                  <div className="studio-photo-preview">
                    <img src={photoPreviewUrl} alt="Your uploaded full-body photograph" />
                    <div className="studio-photo-overlay-top">
                      <span className="studio-chip-dark">
                        {isUploadingPhoto ? "VERIFYING…" : uploadedPhotoId ? "READY · REUSABLE PHOTO" : "PHOTO LOADED"}
                      </span>
                      <button
                        type="button"
                        className="studio-icon-circle"
                        onClick={() => {
                          setPhotoFile(null);
                          setPhotoPreviewUrl("");
                          setPhotoMeta(null);
                          setUploadedPhotoId("");
                          setActiveSession(null);
                        }}
                        aria-label="Remove uploaded photograph"
                      >
                        <X size={15} />
                      </button>
                    </div>
                    {photoMeta && (
                      <div className="studio-photo-meta">
                        <span>{photoMeta.width}×{photoMeta.height}px</span>
                        <span>
                          {photoMeta.optimizedSize < photoMeta.originalSize
                            ? `Optimized ${formatBytes(photoMeta.originalSize)} → ${formatBytes(photoMeta.optimizedSize)}`
                            : formatBytes(photoMeta.originalSize)}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <label className="studio-dropzone" htmlFor="studio-photo-input">
                    <ImagePlus size={30} strokeWidth={1.25} />
                    <h2>Upload Your Photograph</h2>
                    <p>Drag &amp; drop or choose a full-body JPEG, PNG, or WebP (up to {maxImageMb} MB).</p>
                    <span className="lux-btn-dark">
                      <Upload size={14} /> SELECT PHOTO
                    </span>
                    <ul className="studio-guidelines">
                      <li>Full-body or ¾ portrait</li>
                      <li>Even, clear studio lighting</li>
                      <li>Neutral relaxed posture</li>
                    </ul>
                  </label>
                )}

                {/* Animated AI Generation Overlay */}
                <AnimatePresence>
                  {isGenerating && (
                    <motion.div
                      className="studio-gen-overlay"
                      role="status"
                      aria-live="polite"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="studio-gen-card">
                        <div className="studio-gen-rings" aria-hidden="true">
                          <span />
                          <span />
                          <Sparkles size={20} strokeWidth={1.4} />
                        </div>
                        <strong>GENERATING REALISTIC FIT</strong>
                        <p>{GENERATION_STAGES[stageIdx]}</p>
                        <div className="studio-gen-progress">
                          <span
                            style={{
                              transform: `scaleX(${Math.min(0.95, (stageIdx + 1) / GENERATION_STAGES.length)})`,
                            }}
                          />
                        </div>
                        <small>{elapsedSec}s elapsed · Preserving identity, pose &amp; garment texture</small>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Error / Retry Banner */}
              {errorBanner && (
                <div className="studio-error-banner" role="alert">
                  <AlertCircle size={16} strokeWidth={1.6} />
                  <div>
                    <strong>{errorBanner.title}</strong>
                    <p>{errorBanner.message}</p>
                  </div>
                  {errorBanner.code === "GEN_ERROR" && (
                    <button type="button" className="lux-btn-outline" onClick={handleGenerate}>
                      <RefreshCw size={13} /> RETRY
                    </button>
                  )}
                </div>
              )}

              {/* Primary Generation & Action Toolbar */}
              <div className="studio-action-bar">
                <div className="studio-action-primary">
                  <button
                    type="button"
                    className="lux-btn-dark studio-generate-btn"
                    disabled={isGenerating || !photoPreviewUrl || !selectedProduct}
                    onClick={handleGenerate}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 size={15} className="studio-spin" />
                        <span>GENERATING…</span>
                      </>
                    ) : generatedUrl ? (
                      <>
                        <RefreshCw size={15} />
                        <span>REGENERATE TRY-ON</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        <span>GENERATE AI TRY-ON</span>
                      </>
                    )}
                  </button>

                  {photoPreviewUrl && (
                    <label className="lux-btn-outline" htmlFor="studio-photo-input">
                      <Upload size={14} /> CHANGE PHOTO
                    </label>
                  )}
                </div>

                {generatedUrl && activeSession && (
                  <div className="studio-result-actions">
                    <button type="button" className="lux-btn-outline" onClick={handleDownloadResult}>
                      <Download size={14} /> DOWNLOAD
                    </button>
                    <button
                      type="button"
                      className={`lux-btn-outline${activeSession.savedToWardrobe ? " active" : ""}`}
                      onClick={() => handleToggleSave(activeSession)}
                    >
                      {activeSession.savedToWardrobe ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                      {activeSession.savedToWardrobe ? "SAVED" : "SAVE LOOK"}
                    </button>
                    {selectedProduct && !selectedProduct.demoPreview && (
                      <button
                        type="button"
                        className="lux-btn-dark"
                        onClick={() => handleAddToCart(selectedProduct._id)}
                      >
                        <ShoppingBag size={14} /> ADD TO BAG
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Active Session Telemetry */}
              {activeSession && (
                <div className="studio-session-meta">
                  <span>ENGINE: <strong>{activeSession.engine}</strong></span>
                  <span>CATEGORY: <strong>{(activeSession.garmentCategory || "auto").toUpperCase()}</strong></span>
                  {activeSession.generationTimeMs > 0 && (
                    <span>RENDER: <strong>{(activeSession.generationTimeMs / 1000).toFixed(1)}s</strong></span>
                  )}
                </div>
              )}

              {/* Selected Product Atelier Summary Card */}
              {selectedProduct && (
                <article className="studio-selected-summary">
                  <div className="studio-selected-thumb">
                    {selectedProduct.productImg?.[0] && (
                      <img src={imageUrl(selectedProduct.productImg[0])} alt={selectedProduct.productName} />
                    )}
                  </div>
                  <div className="studio-selected-copy">
                    <div className="studio-selected-topline">
                      <span className="lux-eyebrow">
                        {(selectedProduct.productBrand || selectedProduct.productCategory || "ATELIER").toUpperCase()}
                      </span>
                      <span className={`studio-3d-tag${selectedProduct.model3dUrl ? " ready" : ""}`}>
                        <Box size={11} />
                        {selectedProduct.model3dUrl ? "3D READY" : "STUDIO 360°"}
                      </span>
                    </div>
                    <h3>{selectedProduct.productName}</h3>
                    <div className="studio-selected-price">
                      {formatPrice(selectedProduct.discountedPrice || selectedProduct.productPrice)}
                    </div>
                    {selectedProduct.fabric && (
                      <p className="studio-selected-fabric">
                        <strong>FABRIC:</strong> {selectedProduct.fabric}
                      </p>
                    )}
                    {selectedProduct.fitNotes && (
                      <p className="studio-selected-fabric">
                        <strong>FIT:</strong> {selectedProduct.fitNotes}
                      </p>
                    )}

                    <div className="studio-garment-cat">
                      <span>AI GARMENT TYPE</span>
                      <div>
                        {GARMENT_CATS.map((cat) => (
                          <button
                            key={cat.value}
                            type="button"
                            className={garmentCategory === cat.value ? "active" : ""}
                            onClick={() => setGarmentCategory(cat.value)}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="studio-selected-links">
                      <button
                        type="button"
                        className="lux-btn-outline"
                        onClick={() => setViewer3DProduct(selectedProduct)}
                      >
                        <Box size={14} /> {selectedProduct.model3dUrl ? "3D VIEW" : "INSPECT 360°"}
                      </button>
                      <Link className="lux-btn-outline" to={`/productDetail/${selectedProduct._id}`}>
                        DETAILS
                      </Link>
                    </div>
                  </div>
                </article>
              )}
            </section>

            {/* RIGHT: Luxury Product Catalogue Picker */}
            <aside className="studio-catalog-column" aria-label="Select garment">
              <div className="studio-catalog-head">
                <div>
                  <span className="lux-eyebrow">STEP 02 — SELECT GARMENT</span>
                  <h2>The Archive ({filteredProducts.length})</h2>
                </div>
                {usingDemoCatalog && <span className="studio-chip-muted">LOOKBOOK</span>}
              </div>

              <div className="studio-catalog-search">
                <Search size={14} strokeWidth={1.5} />
                <input
                  type="search"
                  placeholder="Search garment, brand, fabric…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search garments"
                />
              </div>

              <div className="studio-collection-tabs" role="tablist" aria-label="Collection filter">
                {[
                  { id: "all", label: "ALL" },
                  { id: "new", label: "NEW" },
                  { id: "featured", label: "FEATURED" },
                  { id: "3d", label: "3D MODELS" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={collectionTab === tab.id}
                    className={collectionTab === tab.id ? "active" : ""}
                    onClick={() => setCollectionTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="studio-cat-pills">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={categoryFilter === cat ? "active" : ""}
                    onClick={() => setCategoryFilter(cat)}
                  >
                    {cat === "all" ? "All" : cat}
                  </button>
                ))}
              </div>

              {loadingProducts && products.length === 0 ? (
                <div className="studio-catalog-skeletons">
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="skeleton studio-skeleton-row" />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="studio-catalog-empty">
                  <p>No garments match your current filter.</p>
                  <button
                    type="button"
                    className="lux-btn-outline"
                    onClick={() => {
                      setSearch("");
                      setCategoryFilter("all");
                      setCollectionTab("all");
                    }}
                  >
                    RESET
                  </button>
                </div>
              ) : (
                <div className="studio-catalog-list">
                  {filteredProducts.map((product) => {
                    const isSelected = selectedProduct?._id === product._id;
                    return (
                      <button
                        key={product._id}
                        type="button"
                        className={`studio-catalog-item${isSelected ? " active" : ""}`}
                        onClick={() => {
                          setSelectedProductId(product._id);
                          if (generatedUrl && activeSession?.productId?._id !== product._id) {
                            setActiveSession(null);
                          }
                        }}
                      >
                        <div className="studio-item-thumb">
                          {product.productImg?.[0] ? (
                            <img src={imageUrl(product.productImg[0])} alt={product.productName} loading="lazy" />
                          ) : (
                            <div className="lux-img-placeholder">S</div>
                          )}
                          {product.model3dUrl && (
                            <span className="studio-item-3d-dot" title="3D GLB/GLTF model available">3D</span>
                          )}
                        </div>
                        <div className="studio-item-info">
                          <span className="studio-item-brand">
                            {(product.productBrand || product.productCategory || "").toUpperCase()}
                          </span>
                          <strong>{product.productName}</strong>
                          <small>{product.fabric || product.productType}</small>
                          <div className="studio-item-bottom">
                            <b>{formatPrice(product.discountedPrice || product.productPrice)}</b>
                            {product.model3dUrl && <span className="studio-3d-mini"><Box size={10} /> 3D</span>}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>
          </div>

          {/* Authenticated Try-On History & Saved Wardrobe */}
          {user && history.length > 0 && (
            <section className="lux-section lux-border-top">
              <div className="lux-section-header">
                <div>
                  <span className="lux-eyebrow">
                    <History size={12} /> YOUR ARCHIVE
                  </span>
                  <h2 className="lux-display-h2">Try-On Wardrobe</h2>
                </div>
                <div className="lux-inline-tabs">
                  <button
                    type="button"
                    className={historyFilter === "all" ? "active" : ""}
                    onClick={() => setHistoryFilter("all")}
                  >
                    ALL ({history.length})
                  </button>
                  <button
                    type="button"
                    className={historyFilter === "saved" ? "active" : ""}
                    onClick={() => setHistoryFilter("saved")}
                  >
                    SAVED ({history.filter((s) => s.savedToWardrobe).length})
                  </button>
                </div>
              </div>

              <div className="studio-history-grid">
                {visibleHistory.map((item) => (
                  <article key={item._id} className="studio-history-card">
                    <button
                      type="button"
                      className="studio-history-img"
                      onClick={() => handleSelectSessionFromHistory(item)}
                    >
                      <img
                        src={resolveTryOnMediaUrl(item.previewImageUrl)}
                        alt={item.productId?.productName || "AI try-on result"}
                        loading="lazy"
                      />
                    </button>
                    <div className="studio-history-body">
                      <div>
                        <strong>{item.productId?.productName || "Saved fitting"}</strong>
                        <small>
                          {item.engine || "AI"} ·{" "}
                          {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </small>
                      </div>
                      <div className="studio-history-btns">
                        <button
                          type="button"
                          onClick={() => handleToggleSave(item)}
                          aria-label={item.savedToWardrobe ? "Remove bookmark" : "Save look"}
                        >
                          {item.savedToWardrobe ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSession(item._id)}
                          aria-label="Delete try-on session"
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

      <Product3DModal product={viewer3DProduct} onClose={() => setViewer3DProduct(null)} />
      <Footer />
    </>
  );
};

export default TryOnPage;
