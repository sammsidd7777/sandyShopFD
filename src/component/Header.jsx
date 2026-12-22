import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  ChevronDown,
  Heart,
  HelpCircle,
  Home,
  LayoutPanelLeft,
  LayoutPanelTop,
  Menu,
  Music2,
  Package,
  PanelBottom,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  User,
  VolumeX,
  X,
} from "lucide-react";
import { useNavbarLayout } from "../context/NavbarContext";
import { useMood } from "../context/MoodContext";
import {
  useGetCurrentUserQuery,
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "../store/adminApi";
import { isAdminUser } from "../lib/auth";

const ICON_MAP = {
  Home,
  Store,
  Sparkles,
  Package,
  Heart,
  HelpCircle,
  Tag,
  ShoppingBag,
};

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const { position, setPosition, navbarConfig } = useNavbarLayout();
  const { activeMood, isMusicPlaying, toggleMusic } = useMood();
  const { data: user } = useGetCurrentUserQuery();
  const { data: notifData } = useGetNotificationsQuery(undefined, { skip: !user });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const notifications = notifData?.notifications ?? [];
  const unreadCount = notifData?.unreadCount ?? 0;
  const closeMenu = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
  };

  const visibleItems = [...(navbarConfig.items || [])]
    .filter((item) => item.isVisible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const cycleLayout = () => {
    const order = ["top", "left", "bottom"];
    const next = order[(order.indexOf(position) + 1) % order.length];
    setPosition(next);
  };

  const navStyle = {
    "--nav-bg": navbarConfig.backgroundColor || "#ffffff",
    "--nav-ink": navbarConfig.textColor || "#171817",
    "--nav-accent": navbarConfig.accentColor || "var(--accent)",
    "--nav-height": `${navbarConfig.heightPx || 70}px`,
  };

  return (
    <header
      className={`site-header navbar-mode-${position} navbar-spacing-${navbarConfig.spacing || "comfortable"} navbar-align-${navbarConfig.alignment || "between"}${navbarConfig.blurGlass !== false ? " navbar-glass" : ""}`}
      style={navStyle}
    >
      {position === "top" && navbarConfig.showAnnouncement !== false && (
        <div className="announcement">
          <span>
            {activeMood
              ? `${activeMood.name} Mood Active · ${activeMood.tagline || "Curated atmosphere & pieces"}`
              : "A considered collection for the everyday · Free shipping over ₹1,999"}
          </span>
        </div>
      )}

      <div className="nav-shell">
        <button
          className="nav-icon menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>

        <Link
          className="brand-mark"
          to="/"
          onClick={closeMenu}
          style={{ fontSize: `${navbarConfig.logoSize || 20}px` }}
          aria-label="Store home"
        >
          {navbarConfig.logoText || "SANDY."}
        </Link>

        <nav className={`primary-nav${menuOpen ? " menu-open" : ""}`} aria-label="Main navigation">
          {visibleItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || Store;
            const hasChildren = Array.isArray(item.children) && item.children.length > 0;
            const isEnd = item.href === "/";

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
                    className="nav-dropdown-trigger"
                    onClick={() => setOpenDropdown(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                  >
                    <Icon size={16} strokeWidth={1.7} className="nav-item-icon" aria-hidden="true" />
                    <span>{item.label}</span>
                    <ChevronDown size={13} className={isOpen ? "rotated" : ""} aria-hidden="true" />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        className="nav-dropdown-menu"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.16 }}
                      >
                        <Link to={item.href} onClick={closeMenu} className="nav-dropdown-parent-link">
                          All {item.label}
                        </Link>
                        {item.children.map((child, idx) => (
                          <Link key={`${child.href}-${idx}`} to={child.href} onClick={closeMenu}>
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
                <a key={item.id} href={item.href} target="_blank" rel="noreferrer" onClick={closeMenu}>
                  <Icon size={16} strokeWidth={1.7} className="nav-item-icon" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            }

            return (
              <NavLink key={item.id} to={item.href} end={isEnd} onClick={closeMenu}>
                <Icon size={16} strokeWidth={1.7} className="nav-item-icon" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {isAdminUser(user) && (
            <NavLink to="/admin/panel" onClick={closeMenu} className="nav-admin-pill">
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <div className="navbar-position-switcher" role="group" aria-label="Navbar layout position">
            <button
              type="button"
              className={position === "top" ? "active" : ""}
              onClick={() => setPosition("top")}
              title="Top Navbar"
              aria-label="Top Navbar"
            >
              <LayoutPanelTop size={15} />
            </button>
            <button
              type="button"
              className={position === "left" ? "active" : ""}
              onClick={() => setPosition("left")}
              title="Left Sidebar Navbar"
              aria-label="Left Sidebar Navbar"
            >
              <LayoutPanelLeft size={15} />
            </button>
            <button
              type="button"
              className={position === "bottom" ? "active" : ""}
              onClick={() => setPosition("bottom")}
              title="Bottom Dock Navbar"
              aria-label="Bottom Dock Navbar"
            >
              <PanelBottom size={15} />
            </button>
          </div>

          <button
            type="button"
            className="nav-icon mobile-layout-cycle"
            onClick={cycleLayout}
            title={`Navbar: ${position}`}
            aria-label="Switch navbar layout"
          >
            {position === "left" ? (
              <LayoutPanelLeft size={17} />
            ) : position === "bottom" ? (
              <PanelBottom size={17} />
            ) : (
              <LayoutPanelTop size={17} />
            )}
          </button>

          <button
            type="button"
            className={`nav-icon mood-audio-btn${isMusicPlaying ? " playing" : ""}`}
            onClick={toggleMusic}
            title={isMusicPlaying ? `Playing ${activeMood?.musicTitle || "Mood Audio"}` : "Play mood soundtrack"}
            aria-label={isMusicPlaying ? "Pause mood soundtrack" : "Play mood soundtrack"}
          >
            {isMusicPlaying ? <Music2 size={17} /> : <VolumeX size={17} />}
          </button>

          {user && (
            <div className="nav-notif-wrap">
              <button
                type="button"
                className="nav-icon"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && <span className="nav-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    className="nav-notif-dropdown"
                    role="dialog"
                    aria-label="Notifications"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="nav-notif-head">
                      <strong>Notifications</strong>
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

          {!user ? (
            <Link className="login-link" to="/login" aria-label="Sign in">
              Sign in
            </Link>
          ) : (
            <Link className="nav-icon" to="/userdetail" aria-label="Your account" title={user.name}>
              <User size={17} />
            </Link>
          )}

          <Link className="nav-icon" to="/cart" aria-label="Shopping bag">
            <ShoppingBag size={17} />
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
