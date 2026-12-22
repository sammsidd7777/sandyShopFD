import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "../component/Header";
import Footer from "../component/Footer";
import ProductCard from "../component/ProductCard";
import ScrollProgressHUD from "../component/luxury/ScrollProgressHUD";
import { SplitText } from "../component/luxury/AnimatedText";
import { apiRequest } from "../lib/api";
import { handleAddToCart } from "./helperCart";
import toast from "react-hot-toast";

const Wishpage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWishlist = useCallback(async () => {
    try {
      const { data } = await apiRequest("/wish");
      setProducts(data.products ?? []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const removeFromWishlist = async (productId) => {
    try {
      const { data } = await apiRequest(`/wish/items/${productId}`, { method: "DELETE" });
      setProducts(data.products ?? []);
      toast.success("Removed from your wishlist");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Header />
      <ScrollProgressHUD />
      <main className="lux-inner-page">
        <div className="lux-section-wrap">
          <div className="lux-inner-heading">
            <span className="lux-eyebrow">CURATED ARCHIVE</span>
            <SplitText text="Saved Wishlist" as="h1" trigger="mount" className="lux-shop-title" />
            <p className="lux-shop-lead">All pieces you have set aside for your wardrobe, kept in one place.</p>
          </div>

          {error && <p className="lux-alert error" role="alert">{error}</p>}
          {loading && <p className="lux-loading-state" role="status">LOADING WISHLIST…</p>}

          {!loading && !error && products.length === 0 && (
            <div className="lux-empty-state">
              <p>Your saved archive is currently empty.</p>
              <Link className="lux-btn-dark" to="/shop">
                <span>EXPLORE THE COLLECTION</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="lux-product-grid">
              {products.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  index={index}
                  onAddToCart={handleAddToCart}
                  onRemoveFromWish={removeFromWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Wishpage;
