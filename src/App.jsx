import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { NavbarProvider } from "./context/NavbarContext";
import { MoodProvider } from "./context/MoodContext";
import { LocaleProvider } from "./context/LocaleContext";
import StorefrontLayout from "./component/luxury/StorefrontLayout";

import Homepage from "./pages/Homepage";
import ShopPage from "./pages/ShopPage";
import ProductDetail from "./pages/ProductDetail";
import LoginPage from "./pages/LoginPage";
import SingupPage from "./pages/SingupPage";
import TryOnPage from "./pages/TryOnPage";
import SupportPage from "./pages/SupportPage";
import Cart from "./component/Cart";
import UserDetailpage from "./component/UserDetailpage";
import Wishpage from "./pages/Wishpage";
import MyOrders from "./pages/MyOrders";
import OrderInvoice from "./pages/OrderInvoice";
import PasswordRecovery from "./pages/PasswordRecovery";
import Protect from "./pages/Protect";

// Code-split admin suite so storefront initial JS bundle stays lean and fast
const Addproduct = lazy(() => import("./component/AdminPages/Addproduct"));
const CheckProduct = lazy(() => import("./component/AdminPages/CheckProduct"));
const Makeadmin = lazy(() => import("./component/AdminPages/Makeadmin"));
const Removeadmin = lazy(() => import("./component/AdminPages/Removeadmin"));
const AdminDashboard = lazy(() => import("./component/AdminPages/AdminDashboard"));
const AdminManagement = lazy(() => import("./component/AdminPages/AdminManagement"));
const CustomerManagement = lazy(() => import("./component/AdminPages/CustomerManagement"));
const InventoryManagement = lazy(() => import("./component/AdminPages/InventoryManagement"));
const OrderManagement = lazy(() => import("./component/AdminPages/OrderManagement"));
const CategoryManagement = lazy(() => import("./component/AdminPages/CategoryManagement"));
const MoodManagement = lazy(() => import("./component/AdminPages/MoodManagement"));
const CouponManagement = lazy(() => import("./component/AdminPages/CouponManagement"));
const BannerManagement = lazy(() => import("./component/AdminPages/BannerManagement"));
const ReviewManagement = lazy(() => import("./component/AdminPages/ReviewManagement"));
const SupportManagement = lazy(() => import("./component/AdminPages/SupportManagement"));
const AnalyticsReports = lazy(() => import("./component/AdminPages/AnalyticsReports"));
const StoreSettingsPage = lazy(() => import("./component/AdminPages/StoreSettingsPage"));
const NavbarCustomizer = lazy(() => import("./component/AdminPages/NavbarCustomizer"));
const ChatbotManagement = lazy(() => import("./component/AdminPages/ChatbotManagement"));

const withSuspense = (node) => (
  <Suspense fallback={<div className="lux-loading-state" role="status">LOADING WORKSPACE…</div>}>
    {node}
  </Suspense>
);

const App = () => {
  const router = createBrowserRouter([
    {
      element: <StorefrontLayout />,
      children: [
        { path: "/", element: <Homepage /> },
        { path: "/shop", element: <ShopPage /> },
        { path: "/try-on", element: <TryOnPage /> },
        { path: "/support", element: <SupportPage /> },
        { path: "/signup", element: <SingupPage /> },
        { path: "/login", element: <LoginPage /> },
        { path: "/forgot-password", element: <PasswordRecovery /> },
        { path: "/reset-password", element: <PasswordRecovery reset /> },
        { path: "/productDetail/:id", element: <ProductDetail /> },
        { path: "/userdetail", element: <UserDetailpage /> },
        { path: "/cart", element: <Cart /> },
        { path: "/orders", element: <MyOrders /> },
        { path: "/orders/:id/invoice", element: <OrderInvoice /> },
        { path: "/WishPage", element: <Wishpage /> },
      ],
    },
    {
      path: "/admin",
      element: <Protect />,
      children: [
        { path: "panel", element: withSuspense(<AdminDashboard />) },
        { path: "analytics", element: withSuspense(<AnalyticsReports />) },
        { path: "orders", element: withSuspense(<OrderManagement />) },
        { path: "inventory", element: withSuspense(<InventoryManagement />) },
        { path: "add/product", element: withSuspense(<Addproduct />) },
        { path: "admin-product", element: withSuspense(<CheckProduct />) },
        { path: "categories", element: withSuspense(<CategoryManagement />) },
        { path: "moods", element: withSuspense(<MoodManagement />) },
        { path: "coupons", element: withSuspense(<CouponManagement />) },
        { path: "banners", element: withSuspense(<BannerManagement />) },
        { path: "reviews", element: withSuspense(<ReviewManagement />) },
        { path: "support", element: withSuspense(<SupportManagement />) },
        { path: "navbar", element: withSuspense(<NavbarCustomizer />) },
        { path: "chatbot", element: withSuspense(<ChatbotManagement />) },
        { path: "settings", element: withSuspense(<StoreSettingsPage />) },
        { path: "admins", element: withSuspense(<AdminManagement />) },
        { path: "users", element: withSuspense(<CustomerManagement />) },
        { path: "checkuser", element: withSuspense(<CustomerManagement />) },
        { path: "makeadmin", element: withSuspense(<Makeadmin />) },
        { path: "removeadmin", element: withSuspense(<Removeadmin />) },
      ],
    },
  ]);

  return (
    <LocaleProvider>
      <NavbarProvider>
        <MoodProvider>
          <Toaster
            position="bottom-center"
            toastOptions={{
              duration: 2800,
              style: {
                background: "#0a0a0a",
                color: "#ffffff",
                borderRadius: "0px",
                fontSize: "11px",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                padding: "14px 22px",
                border: "1px solid rgba(255,255,255,0.14)",
              },
            }}
          />
          <RouterProvider router={router} />
        </MoodProvider>
      </NavbarProvider>
    </LocaleProvider>
  );
};

export default App;
