import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import ProductCard from "../component/ProductCard";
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
      <main className="collection-page">
        <div className="content-wrap">
          <div className="page-heading">
            <p className="eyebrow">Saved for later</p>
            <h1>Your wishlist</h1>
            <p>All the pieces you love, together in one place.</p>
          </div>
          {error && <p className="error-state" role="alert">{error}</p>}
          {loading && <p className="loading-state" role="status">Loading your wishlist…</p>}
          {!loading && !error && products.length === 0 && (
            <div className="empty-state">
              <p>Your wishlist is waiting for a favourite.</p>
              <Link className="button-primary" to="/shop">Explore the collection</Link>
            </div>
          )}
          {!loading && !error && products.length > 0 && (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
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
