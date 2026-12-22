import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bot,
  Boxes,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  FolderTree,
  Headphones,
  Image,
  LayoutDashboard,
  LayoutPanelTop,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  Settings2,
  Shield,
  ShoppingBag,
  Sparkles,
  Store,
  Tags,
  Users,
  X,
} from "lucide-react";
import { apiRequest } from "../../lib/api";
import { useGetCurrentUserQuery } from "../../store/adminApi";
import { isSuperadmin } from "../../lib/auth";

const AdminPlane = () => {
  const navigate = useNavigate();
  const { data: user } = useGetCurrentUserQuery();
  const [logoutError, setLogoutError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const permissions = user?.effectivePermissions ?? [];
  const superadmin = isSuperadmin(user);
  const canManageAdmins = superadmin || permissions.includes("admins.read");
  const canManageProducts = superadmin || permissions.includes("products.manage");
  const canViewCustomers = superadmin || permissions.includes("users.read");
  const canManageOrders = superadmin || permissions.includes("orders.manage");

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const logout = async () => {
    setLogoutError("");
    try {
      await apiRequest("/user/logout", { method: "POST" });
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  };

  const sidebarLink = (to, label, Icon, end = false) => (
    <NavLink
      to={to}
      end={end}
      onClick={() => setMobileOpen(false)}
      className={({ isActive }) => `admin-sidebar-link${isActive ? " active" : ""}`}
    >
      <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
      <span>{label}</span>
      <ChevronRight className="sidebar-chevron" size={14} aria-hidden="true" />
    </NavLink>
  );

  return (
    <>
      <div className="admin-mobile-bar">
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle admin menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <Link className="admin-brand" to="/admin/panel">
          <span className="admin-brand-mark">S</span>
          <span className="admin-brand-copy"><b>SANDY.</b><small>ATELIER CRM</small></span>
        </Link>
        <Link className="admin-storefront-link" to="/" title="View storefront">
          <Store size={16} />
        </Link>
      </div>

      {mobileOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`admin-sidebar${mobileOpen ? " mobile-open" : ""}`}>
        <div className="admin-sidebar-toprow">
          <Link className="admin-brand" to="/admin/panel" aria-label="SANDY Atelier CRM home">
            <span className="admin-brand-mark">S</span>
            <span className="admin-brand-copy"><b>SANDY.</b><small>ATELIER CRM</small></span>
          </Link>
          <Link className="admin-storefront-chip" to="/" title="Open Storefront">
            <Store size={12} /> Store
          </Link>
        </div>

        <div className="admin-sidebar-context">
          <span className="sidebar-context-dot" />
          <span>Workspace</span>
          <b>{superadmin ? "Super Admin" : "Admin portal"}</b>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Admin navigation">
          <div className="sidebar-group">
            <span className="sidebar-group-label">Workspace</span>
            {sidebarLink("/admin/panel", "Overview", LayoutDashboard, true)}
            {sidebarLink("/admin/analytics", "Analytics & reports", BarChart3)}
          </div>

          <div className="sidebar-group">
            <span className="sidebar-group-label">Commerce</span>
            {canManageOrders && sidebarLink("/admin/orders", "Orders & refunds", ShoppingBag)}
            {canManageProducts && sidebarLink("/admin/admin-product", "Products", Package)}
            {canManageProducts && sidebarLink("/admin/inventory", "Inventory & stock", Boxes)}
            {canManageProducts && sidebarLink("/admin/categories", "Categories & brands", FolderTree)}
          </div>

          <div className="sidebar-group">
            <span className="sidebar-group-label">Experience & growth</span>
            {canManageProducts && sidebarLink("/admin/moods", "Shop by Mood", Sparkles)}
            {canManageAdmins && sidebarLink("/admin/navbar", "Global navbar", LayoutPanelTop)}
            {canManageProducts && sidebarLink("/admin/banners", "Homepage banners", Image)}
            {canManageProducts && sidebarLink("/admin/coupons", "Coupons & offers", Tags)}
            {canManageProducts && sidebarLink("/admin/reviews", "Reviews & ratings", MessageSquareText)}
          </div>

          <div className="sidebar-group">
            <span className="sidebar-group-label">CRM & People</span>
            {canViewCustomers && sidebarLink("/admin/users", "Customers", Users)}
            {canViewCustomers && sidebarLink("/admin/support", "Support & alerts", Headphones)}
            {canManageAdmins && sidebarLink("/admin/chatbot", "AI Chatbot & FAQs", Bot)}
            {canManageAdmins && sidebarLink("/admin/admins", "Admin & roles", Shield)}
          </div>

          <div className="sidebar-group">
            <span className="sidebar-group-label">System</span>
            {sidebarLink("/admin/settings", "Store settings", Settings2)}
            <Link className="admin-sidebar-link" to="/try-on" onClick={() => setMobileOpen(false)}>
              <Sparkles size={17} strokeWidth={1.7} aria-hidden="true" />
              <span>AI Try-On Studio</span>
              <ChevronRight className="sidebar-chevron" size={14} aria-hidden="true" />
            </Link>
            <Link className="admin-sidebar-link" to="/userdetail">
              <CircleUserRound size={17} strokeWidth={1.7} aria-hidden="true" />
              <span>Account &amp; password</span>
              <ChevronRight className="sidebar-chevron" size={14} aria-hidden="true" />
            </Link>
          </div>

          {superadmin && (
            <div className="sidebar-group sidebar-legacy-group">
              <span className="sidebar-group-label">Quick role tools</span>
              {sidebarLink("/admin/makeadmin", "Grant admin role", Shield)}
              {sidebarLink("/admin/removeadmin", "Remove admin role", ClipboardList)}
            </div>
          )}
        </nav>

        <div className="admin-sidebar-footer">
          {logoutError && <p className="sidebar-error" role="alert">{logoutError}</p>}
          <div className="sidebar-user">
            <span className="sidebar-user-avatar">{user?.name?.slice(0, 1).toUpperCase() || "A"}</span>
            <span className="sidebar-user-copy">
              <b>{user?.name || "Administrator"}</b>
              <small>{user?.email || "Signed in"}</small>
            </span>
          </div>
          <button className="admin-signout" type="button" onClick={logout}>
            <LogOut size={16} aria-hidden="true" /><span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminPlane;
