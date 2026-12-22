import { Link } from "react-router-dom";
import SupportChatbot from "./SupportChatbot";

const Footer = () => (
  <>
    <footer className="site-footer">
      <div className="content-wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <h2>SANDY.</h2>
            <p>Everyday essentials, thoughtfully selected. Made for the way you move.</p>
          </div>
          <div className="footer-column">
            <h3>Explore</h3>
            <Link to="/shop">Shop all</Link>
            <Link to="/try-on">AI Virtual Try-On</Link>
            <Link to="/WishPage">Wishlist</Link>
          </div>
          <div className="footer-column">
            <h3>Your account</h3>
            <Link to="/orders">Track orders</Link>
            <Link to="/userdetail">Account details</Link>
            <Link to="/cart">Shopping bag</Link>
          </div>
          <div className="footer-column">
            <h3>Concierge &amp; help</h3>
            <Link to="/support">Customer support</Link>
            <Link to="/login">Sign in</Link>
            <Link to="/signup">Create account</Link>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} Sandy Store. Crafted with care.</div>
      </div>
    </footer>
    <SupportChatbot />
  </>
);

export default Footer;
