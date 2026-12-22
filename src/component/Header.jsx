/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronDown,
  Heart,
  LayoutPanelLeft,
  LayoutPanelTop,
  Music2,
  PanelBottom,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  VolumeX,
  X,
} from "lucide-react";
import { useNavbarLayout } from "../context/NavbarContext";
import { useMood } from "../context/MoodContext";
import { useLocale } from "../context/LocaleContext";
import { useSmoothScroll } from "./luxury/SmoothScrollProvider";
import {
  useGetCurrentUserQuery,
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "../store/adminApi";
import { isAdminUser } from "../lib/auth";

const MENU_EDITORIAL_LINKS = [
  {
    label: "New Arrivals",
    tag: "01",
    href: "/shop?sort=newest",
    image: "/editorial/hero.jpg",
    caption: "Autumn / Winter 2026 — Latest Studio Releases",
  },
  {
    label: "Women",
    tag: "02",
    href: "/shop?category=Women",
    image: "/editorial/women.jpg",
    caption: "Sculpted Knitwear, Tailored Wool & Fluid Silk",
  },
  {
    label: "Men",
    tag: "03",
    href: "/shop?category=Men",
    image: "/editorial/men.jpg",
    caption: "Architectural Overcoats & Monochrome Tailoring",
  },
  {
    label: "Accessories & Footwear",
    tag: "04",
    href: "/shop?category=Accessories",
    image: "/editorial/accessories.jpg",
    caption: "Matte Calfskin Carry & Minimalist Leather Forms",
  },
  {
    label: "Editorial Campaign",
    tag: "05",
    href: "/#editorial-campaign",
    image: "/editorial/campaign.jpg",
    caption: "The Quiet Monolith — Visual Lookbook",
  },
  {
    label: "AI Virtual Try-On",
    tag: "06",
    href: "/try-on",
    image: "/editorial/evening.jpg",
    caption: "Interactive Atelier Fitting Studio",
  },
];

const QUICK_SEARCH_TERMS = ["Overcoat", "Cashmere", "Blazer", "Silk", "Tote", "Loafer", "Sneaker"];

const Header = ({ transparentHero = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredPreview, setHoveredPreview] = useState(MENU_EDITORIAL_LINKS[0]);
  const searchInputRef = useRef(null);

  const { position, setPosition, navbarConfig } = useNavbarLayout();
  const { activeMood, isMusicPlaying, toggleMusic } = useMood();
  const {
    currency,
    setCurrency,
    language,
    setLanguage,
    currencies,
    languages,
    formatPrice,
    t,
    soundEnabled,
    toggleSound,
    playClick,
  } = useLocale();
  const { stopScroll, startScroll } = useSmoothScroll();

  const { data: user } = useGetCurrentUserQuery();
  const { data: notifData } = useGetNotificationsQuery(undefined, { skip: !user });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const notifications = notifData?.notifications ?? [];
  const unreadCount = notifData?.unreadCount ?? 0;

  const isOverlayHero = transparentHero && position === "top" && !scrolled && !menuOpen && !searchOpen;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 44);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen || searchOpen) {
      stopScroll();
    } else {
      startScroll();
    }
    return () => startScroll();
  }, [menuOpen, searchOpen, stopScroll, startScroll]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [searchOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setNotifOpen(false);
    setOpenDropdown(null);
  }, [location.pathname, location.search]);

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setNotifOpen(false);
    setOpenDropdown(null);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const visibleItems = [...(navbarConfig.items || [])]
    .filter((item) => item.isVisible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const navStyle = {
    "--nav-height": `${navbarConfig.heightPx || 72}px`,
  };

  return (
    <>
      <header
        className={`site-header lux-header navbar-mode-${position}${scrolled ? " is-scrolled" : ""}${isOverlayHero ? " is-hero-overlay" : ""}${menuOpen ? " is-menu-active" : ""}`}
        style={navStyle}
      >
        {position === "top" && navbarConfig.showAnnouncement !== false && !isOverlayHero && (
          <div className="lux-announcement">
            <span>
              {activeMood
                ? `${activeMood.name.toUpperCase()} ATMOSPHERE · ${activeMood.tagline || "CURATED PIECES"}`
                : `${t("announcement")} ${formatPrice(1999)}`}
            </span>
          </div>
        )}

        <div className="lux-nav-shell">
          <div className="lux-nav-left">
            <button
              type="button"
              className={`lux-hamburger${menuOpen ? " open" : ""}`}
              aria-label={menuOpen ? "Close menu" : "Open full menu"}
              aria-expanded={menuOpen}
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen((prev) => !prev);
              }}
            >
              <span className="lux-hamburger-lines" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="lux-hamburger-label">{menuOpen ? t("close") : t("menu")}</span>
            </button>

            <nav className="lux-desktop-nav" aria-label="Primary navigation">
              {visibleItems.slice(0, 5).map((item) => {
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                if (hasChildren) {
                  const isOpen = openDropdown === item.id;
                  return (
                    <div
                      key={item.id}
                      className="nav-dropdown-wrap"
                      onMouseEnter={() => setOpenDropdown(item.id)}
                      onMouseLeave={() => setOpenDropdown(null)}
                    >
                      <button
                        type="button"
                        className="lux-nav-link nav-dropdown-trigger"
                        onClick={() => setOpenDropdown(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                      >
                        <span>{item.label}</span>
                        <ChevronDown size={12} className={isOpen ? "rotated" : ""} aria-hidden="true" />
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            className="lux-dropdown-menu"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <Link to={item.href} onClick={closeAll} className="lux-dropdown-parent">
                              All {item.label}
                            </Link>
                            {item.children.map((child, idx) => (
                              <Link key={`${child.href}-${idx}`} to={child.href} onClick={closeAll}>
                                {child.label}
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }
                if (item.isExternal) {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="lux-nav-link"
                      onClick={closeAll}
                    >
                      {item.label}
                    </a>
                  );
                }
                return (
                  <NavLink
                    key={item.id}
                    to={item.href}
                    end={item.href === "/"}
                    className={({ isActive }) => `lux-nav-link${isActive ? " active" : ""}`}
                    onClick={closeAll}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <Link className="lux-brand-mark" to="/" onClick={closeAll} aria-label="SANDY. Home">
            {navbarConfig.logoText || "SANDY."}
          </Link>

          <div className="lux-nav-actions">
            <button
              type="button"
              className="lux-icon-btn lux-search-trigger"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen((prev) => !prev);
              }}
              aria-label="Search collection"
            >
              <Search size={17} strokeWidth={1.5} />
              <span className="lux-action-text">{t("search")}</span>
            </button>

            <button
              type="button"
              className={`lux-icon-btn lux-audio-btn${isMusicPlaying ? " playing" : ""}`}
              onClick={toggleMusic}
              title={isMusicPlaying ? `Playing ${activeMood?.musicTitle || "Atelier Audio"}` : "Ambient studio audio"}
              aria-label={isMusicPlaying ? "Pause ambient audio" : "Play ambient audio"}
            >
              {isMusicPlaying ? <Music2 size={16} strokeWidth={1.5} /> : <VolumeX size={16} strokeWidth={1.5} />}
            </button>

            {isAdminUser(user) && (
              <Link to="/admin/panel" className="lux-admin-tag" onClick={closeAll}>
                ADMIN
              </Link>
            )}

            {user && (
              <div className="nav-notif-wrap">
                <button
                  type="button"
                  className="lux-icon-btn"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label="Notifications"
                >
                  <Bell size={17} strokeWidth={1.5} />
                  {unreadCount > 0 && <span className="lux-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      className="nav-notif-dropdown lux-notif-dropdown"
                      role="dialog"
                      aria-label="Notifications"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="nav-notif-head">
                        <strong>NOTIFICATIONS</strong>
                        {unreadCount > 0 && (
                          <button type="button" onClick={() => markAllRead()}>
                            Mark all read
                          </button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <p className="nav-notif-empty">No notifications yet.</p>
                      ) : (
                        <ul>
                          {notifications.slice(0, 8).map((n) => (
                            <li key={n._id} className={n.isRead ? "read" : "unread"}>
                              <Link
                                to={n.link || "/orders"}
                                onClick={() => {
                                  if (!n.isRead) markRead(n._id);
                                  setNotifOpen(false);
                                }}
                              >
                                <b>{n.title}</b>
                                <span>{n.message}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <Link
              className="lux-icon-btn lux-hide-xs"
              to="/WishPage"
              onClick={closeAll}
              aria-label="Saved wishlist"
            >
              <Heart size={17} strokeWidth={1.5} />
            </Link>

            <Link
              className="lux-icon-btn"
              to={user ? "/userdetail" : "/login"}
              onClick={closeAll}
              aria-label={user ? "Your account" : "Sign in"}
              title={user ? user.name : "Sign in"}
            >
              <User size={17} strokeWidth={1.5} />
              <span className="lux-action-text">{user ? t("account") : t("login")}</span>
            </Link>

            <Link className="lux-icon-btn" to="/cart" onClick={closeAll} aria-label="Shopping bag">
              <ShoppingBag size={17} strokeWidth={1.5} />
              <span className="lux-action-text">{t("bag")}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Search Drawer */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="lux-search-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Search catalog"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="lux-search-inner">
              <div className="lux-search-top">
                <span className="lux-eyebrow">SEARCH THE ARCHIVE</span>
                <button
                  type="button"
                  className="lux-overlay-close"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                >
                  <X size={20} strokeWidth={1.4} />
                </button>
              </div>
              <form className="lux-search-form" onSubmit={handleSearchSubmit}>
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search coats, cashmere, tailoring, footwear…"
                  aria-label="Search products"
                />
                <button type="submit" aria-label="Submit search">
                  <span>SEARCH</span>
                  <ArrowRight size={16} strokeWidth={1.5} />
                </button>
              </form>
              <div className="lux-search-suggestions">
                <span>POPULAR SEARCHES</span>
                <div className="lux-search-tags">
                  {QUICK_SEARCH_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/shop?q=${encodeURIComponent(term)}`);
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen ZARA-Style Editorial Navigation Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="lux-fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Full navigation menu"
            initial={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.96 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.96 }}
            transition={{ duration: 0.56, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="lux-menu-grid">
              <div className="lux-menu-primary">
                <span className="lux-eyebrow light">COLLECTIONS &amp; ATELIER</span>
                <ul className="lux-menu-list">
                  {MENU_EDITORIAL_LINKS.map((item, idx) => (
                    <motion.li
                      key={item.label}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.1 + idx * 0.045,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onMouseEnter={() => setHoveredPreview(item)}
                    >
                      <Link
                        to={item.href}
                        onClick={closeAll}
                        className="lux-menu-big-link"
                      >
                        <span className="lux-menu-num">{item.tag}</span>
                        <span className="lux-menu-label">{item.label}</span>
                        <ArrowUpRight size={20} strokeWidth={1.3} className="lux-menu-arrow" aria-hidden="true" />
                      </Link>
                    </motion.li>
                  ))}
                </ul>

                <div className="lux-menu-secondary-links">
                  <Link to="/shop" onClick={closeAll}>Shop All</Link>
                  <Link to="/orders" onClick={closeAll}>My Orders</Link>
                  <Link to="/WishPage" onClick={closeAll}>Wishlist</Link>
                  <Link to="/cart" onClick={closeAll}>Shopping Bag</Link>
                  <Link to="/support" onClick={closeAll}>Client Concierge</Link>
                  <Link to={user ? "/userdetail" : "/login"} onClick={closeAll}>
                    {user ? "Account Details" : "Sign In / Register"}
                  </Link>
                  {isAdminUser(user) && (
                    <Link to="/admin/panel" onClick={closeAll}>Admin Portal</Link>
                  )}
                </div>

                <div className="lux-menu-preferences">
                  <div className="lux-menu-layout-switch" role="group" aria-label="Navbar position preference">
                    <span>NAVIGATION BAR</span>
                    <div>
                      <button
                        type="button"
                        className={position === "top" ? "active" : ""}
                        onClick={() => setPosition("top")}
                      >
                        <LayoutPanelTop size={13} /> Top
                      </button>
                      <button
                        type="button"
                        className={position === "left" ? "active" : ""}
                        onClick={() => setPosition("left")}
                      >
                        <LayoutPanelLeft size={13} /> Side
                      </button>
                      <button
                        type="button"
                        className={position === "bottom" ? "active" : ""}
                        onClick={() => setPosition("bottom")}
                      >
                        <PanelBottom size={13} /> Dock
                      </button>
                    </div>
                  </div>
                  <div className="lux-menu-layout-switch" role="group" aria-label="Language and currency">
                    <span>LOCALE / CURRENCY</span>
                    <div>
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
                  </div>
                  <button type="button" className="lux-menu-audio-toggle" onClick={toggleSound}>
                    <span>{soundEnabled ? "UI Sound: ON" : "UI Sound: MUTED"}</span>
                  </button>
                  <button type="button" className="lux-menu-audio-toggle" onClick={toggleMusic}>
                    <Sparkles size={13} />
                    <span>{isMusicPlaying ? "Pause Atelier Sound" : "Play Atelier Sound"}</span>
                  </button>
                </div>
              </div>

              <div className="lux-menu-preview" aria-hidden="true">
                <div className="lux-menu-preview-frame">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={hoveredPreview.image}
                      src={hoveredPreview.image}
                      alt=""
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </AnimatePresence>
                </div>
                <div className="lux-menu-preview-caption">
                  <span>{hoveredPreview.tag} — PREVIEW</span>
                  <p>{hoveredPreview.caption}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
