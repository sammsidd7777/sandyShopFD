/* eslint-disable react/prop-types */
import { useRef } from "react";
import { Link } from "react-router-dom";
import { imageUrl } from "../lib/api";

const Desktopbackgraund = ({ products = [], loading = false }) => {
  const railRef = useRef(null);
  const showControls = !loading && products.length > 4;
  const scrollRail = (direction) => {
    railRef.current?.scrollBy({ left: direction * railRef.current.clientWidth * 0.72, behavior: "smooth" });
  };

  return (
    <section className="hero-wrap">
      <div className="editorial-panel">
        <div className="editorial-top">
          <div className="editorial-heading">
            <p className="eyebrow">Sandy Store / considered essentials</p>
            <h1>Made for<br />everyday<span>.</span></h1>
          </div>
          <div className="editorial-note">
            <p className="eyebrow">A considered collection</p>
            <p>Everyday pieces.<br />A little more thought in every step.</p>
            <Link to="/shop">Explore the collection <i className="fa-solid fa-arrow-right" aria-hidden="true" /></Link>
            <small>{products.length.toString().padStart(2, "0")} selected styles / one easy rhythm</small>
          </div>
        </div>

        <div className="rail-rule" aria-hidden="true"><span /></div>
        {showControls && (
          <div className="rail-controls">
            <button type="button" aria-label="Previous products" onClick={() => scrollRail(-1)}>
              <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next products" onClick={() => scrollRail(1)}>
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="hero-product-rail" ref={railRef} aria-label="Featured products">
          {loading && Array.from({ length: 4 }, (_, index) => (
            <div className="hero-product-skeleton skeleton" key={index} />
          ))}
          {!loading && products.slice(0, 8).map((product, index) => (
            <Link className="hero-product-card" to={`/productDetail/${product._id}`} key={product._id}>
              <div className="hero-product-image">
                {product.productImg?.[0] && (
                  <img src={imageUrl(product.productImg[0])} alt={product.productName} />
                )}
              </div>
              {product.isDemo && <small className="hero-demo-label">Demo selection</small>}
              <span className="hero-product-number">{String(index + 1).padStart(2, "0")}</span>
              <strong>{product.productName}</strong>
              <small>{product.productBrand || product.productCategory}</small>
            </Link>
          ))}
          {!loading && products.length === 0 && (
            <p className="featured-empty">The collection is taking shape. Check back soon.</p>
          )}
        </div>
      </div>
      <div className="service-row" aria-label="Our point of view">
        <div className="service-item">
          <i className="fa-solid fa-feather" aria-hidden="true" />
          <div><strong>Thoughtful selection</strong><span>Considered pieces for the everyday</span></div>
        </div>
        <div className="service-item">
          <i className="fa-solid fa-person-walking" aria-hidden="true" />
          <div><strong>Made for movement</strong><span>Easy-to-wear essentials</span></div>
        </div>
        <div className="service-item">
          <i className="fa-solid fa-sparkles" aria-hidden="true" />
          <div><strong>Details that matter</strong><span>Find a new everyday favourite</span></div>
        </div>
      </div>
    </section>
  );
};

export default Desktopbackgraund;
