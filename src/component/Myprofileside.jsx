import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Heart,
  HelpCircle,
  LogOut,
  Package,
  Shield,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { useGetCurrentUserQuery } from "../store/adminApi";
import { isAdminUser } from "../lib/auth";

const Myprofileside = () => {
  const navigate = useNavigate();
  const { data: user } = useGetCurrentUserQuery();

  const logOutUseAccount = async () => {
    try {
      await apiRequest("/user/logout", { method: "POST" });
      toast.success("Signed out");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const deleteUserAccount = async () => {
    if (!window.confirm("Delete your account permanently? This action cannot be undone.")) return;
    try {
      await apiRequest("/user/current", { method: "DELETE" });
      toast.success("Account deleted");
      navigate("/signup", { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <aside className="lux-profile-sidebar" aria-label="Account navigation">
      <div className="lux-profile-greet">
        <span className="lux-eyebrow">PRIVATE CLIENT</span>
        <h2>{user?.name || "Welcome"}</h2>
        {user?.email && <small>{user.email}</small>}
      </div>

      <nav className="lux-profile-nav">
        <NavLink to="/userdetail" className={({ isActive }) => (isActive ? "active" : "")}>
          <User size={15} strokeWidth={1.5} /> Personal Details
        </NavLink>
        <NavLink to="/orders" className={({ isActive }) => (isActive ? "active" : "")}>
          <Package size={15} strokeWidth={1.5} /> Order History
        </NavLink>
        <NavLink to="/WishPage" className={({ isActive }) => (isActive ? "active" : "")}>
          <Heart size={15} strokeWidth={1.5} /> Saved Wishlist
        </NavLink>
        <NavLink to="/cart" className={({ isActive }) => (isActive ? "active" : "")}>
          <ShoppingBag size={15} strokeWidth={1.5} /> Shopping Bag
        </NavLink>
        <NavLink to="/try-on" className={({ isActive }) => (isActive ? "active" : "")}>
          <Sparkles size={15} strokeWidth={1.5} /> AI Virtual Try-On
        </NavLink>
        <NavLink to="/support" className={({ isActive }) => (isActive ? "active" : "")}>
          <HelpCircle size={15} strokeWidth={1.5} /> Client Concierge
        </NavLink>
        {isAdminUser(user) && (
          <Link to="/admin/panel" className="lux-profile-admin-link">
            <Shield size={15} strokeWidth={1.5} /> Admin Portal
          </Link>
        )}
      </nav>

      <div className="lux-profile-danger">
        <button type="button" className="lux-btn-outline full" onClick={logOutUseAccount}>
          <LogOut size={14} /> SIGN OUT
        </button>
        <button type="button" className="lux-profile-delete-btn" onClick={deleteUserAccount}>
          <Trash2 size={13} /> Delete Account
        </button>
      </div>
    </aside>
  );
};

export default Myprofileside;
