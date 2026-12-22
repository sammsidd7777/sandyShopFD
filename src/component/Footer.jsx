import { Link } from "react-router-dom";
import { ArrowUp, Volume2, VolumeX } from "lucide-react";
import { useSmoothScroll } from "./luxury/SmoothScrollProvider";
import { useLocale } from "../context/LocaleContext";
import SupportChatbot from "./SupportChatbot";

const Footer = () => {
  const { scrollTo } = useSmoothScroll();
  const {
    currency,
    setCurrency,
    language,
    setLanguage,
    currencies,
    languages,
    soundEnabled,
    toggleSound,
    playClick,
  } = useLocale();

  return (
    <>
      <footer className="lux-footer">
        <div className="lux-footer-inner">
          <div className="lux-footer-top">
            <div className="lux-footer-brand">
              <span className="lux-eyebrow light">ARCHITECTURAL READY-TO-WEAR</span>
              <h2 className="lux-footer-wordmark">SANDY.</h2>
              <p>
                Minimalist luxury silhouettes crafted with restrained proportion, monochrome precision,
                and timeless utility for international modern dressing.
              </p>
              <div className="lux-footer-locale-bar" aria-label="Region, currency and sound preferences">
                <div className="lux-locale-group" role="group" aria-label="Language">
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      className={language === lang ? "active" : ""}
                      onClick={() => {
                        playClick();
                        setLanguage(lang);
                      }}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
                <div className="lux-locale-group" role="group" aria-label="Currency">
                  {Object.keys(currencies).map((code) => (
                    <button
                      key={code}
                      type="button"
                      className={currency === code ? "active" : ""}
                      onClick={() => {
                        playClick();
                        setCurrency(code);
                      }}
                    >
                      {code}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={`lux-footer-sound-btn${soundEnabled ? " active" : ""}`}
                  onClick={toggleSound}
                  aria-label={soundEnabled ? "Mute interaction sound" : "Enable interaction sound"}
                >
                  {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
                  <span>{soundEnabled ? "SOUND ON" : "MUTED"}</span>
                </button>
              </div>
            </div>

            <div className="lux-footer-columns">
              <div className="lux-footer-col">
                <h3>COLLECTIONS</h3>
                <Link to="/shop?sort=newest">New Arrivals</Link>
                <Link to="/shop?category=Women">Women&apos;s Collection</Link>
                <Link to="/shop?category=Men">Men&apos;s Collection</Link>
                <Link to="/shop?category=Footwear">Studio Footwear</Link>
                <Link to="/shop?category=Accessories">Objects &amp; Leather</Link>
                <Link to="/shop">Shop All</Link>
              </div>

              <div className="lux-footer-col">
                <h3>CLIENT SERVICES</h3>
                <Link to="/try-on">AI Virtual Try-On</Link>
                <Link to="/orders">Track Orders</Link>
                <Link to="/WishPage">Saved Wishlist</Link>
                <Link to="/cart">Shopping Bag</Link>
                <Link to="/support">Client Concierge</Link>
              </div>

              <div className="lux-footer-col">
                <h3>THE HOUSE</h3>
                <Link to="/#editorial-campaign">Editorial Film</Link>
                <Link to="/userdetail">Personal Account</Link>
                <Link to="/login">Sign In</Link>
                <Link to="/signup">Create Account</Link>
                <Link to="/forgot-password">Account Recovery</Link>
              </div>
            </div>
          </div>

          <div className="lux-footer-bottom">
            <div className="lux-footer-legal">
              <span>© {new Date().getFullYear()} SANDY ATELIER. ALL RIGHTS RESERVED.</span>
              <span>{currencies[currency]?.label || "INDIA · INR ₹"} · {language}</span>
            </div>
            <button
              type="button"
              className="lux-back-to-top"
              onClick={() => {
                playClick();
                scrollTo(0);
              }}
              aria-label="Scroll back to top"
            >
              <span>BACK TO TOP</span>
              <ArrowUp size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </footer>
      <SupportChatbot />
    </>
  );
};

export default Footer;
