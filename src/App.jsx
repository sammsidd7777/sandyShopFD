import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { NavbarProvider } from "./context/NavbarContext";
import { MoodProvider } from "./context/MoodContext";

import ProductDetail from "./pages/ProductDetail";
import LoginPage from "./pages/LoginPage";
import SingupPage from "./pages/SingupPage";
import ShopPage from "./pages/ShopPage";
import Homepage from "./pages/Homepage";
import TryOnPage from "./pages/TryOnPage";
import SupportPage from "./pages/SupportPage";
import Cart from "./component/Cart";
import UserDetailpage from "./component/UserDetailpage";
import Wishpage from "./pages/Wishpage";
import MyOrders from "./pages/MyOrders";
import OrderInvoice from "./pages/OrderInvoice";
import PasswordRecovery from "./pages/PasswordRecovery";
import Protect from "./pages/Protect";

import Addproduct from "./component/AdminPages/Addproduct";
import CheckProduct from "./component/AdminPages/CheckProduct";
import Makeadmin from "./component/AdminPages/Makeadmin";
import Removeadmin from "./component/AdminPages/Removeadmin";
import AdminDashboard from "./component/AdminPages/AdminDashboard";
import AdminManagement from "./component/AdminPages/AdminManagement";
import CustomerManagement from "./component/AdminPages/CustomerManagement";
import InventoryManagement from "./component/AdminPages/InventoryManagement";
import OrderManagement from "./component/AdminPages/OrderManagement";
import CategoryManagement from "./component/AdminPages/CategoryManagement";
import MoodManagement from "./component/AdminPages/MoodManagement";
import CouponManagement from "./component/AdminPages/CouponManagement";
import BannerManagement from "./component/AdminPages/BannerManagement";
import ReviewManagement from "./component/AdminPages/ReviewManagement";
import SupportManagement from "./component/AdminPages/SupportManagement";
import AnalyticsReports from "./component/AdminPages/AnalyticsReports";
import StoreSettingsPage from "./component/AdminPages/StoreSettingsPage";
import NavbarCustomizer from "./component/AdminPages/NavbarCustomizer";
import ChatbotManagement from "./component/AdminPages/ChatbotManagement";

const App = () => {
  const router = createBrowserRouter([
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

    {
      path: "/admin",
      element: <Protect />,
      children: [
        { path: "panel", element: <AdminDashboard /> },
        { path: "analytics", element: <AnalyticsReports /> },
        { path: "orders", element: <OrderManagement /> },
        { path: "inventory", element: <InventoryManagement /> },
        { path: "add/product", element: <Addproduct /> },
        { path: "admin-product", element: <CheckProduct /> },
        { path: "categories", element: <CategoryManagement /> },
        { path: "moods", element: <MoodManagement /> },
        { path: "coupons", element: <CouponManagement /> },
        { path: "banners", element: <BannerManagement /> },
        { path: "reviews", element: <ReviewManagement /> },
        { path: "support", element: <SupportManagement /> },
        { path: "navbar", element: <NavbarCustomizer /> },
        { path: "chatbot", element: <ChatbotManagement /> },
        { path: "settings", element: <StoreSettingsPage /> },
        { path: "admins", element: <AdminManagement /> },
        { path: "users", element: <CustomerManagement /> },
        { path: "checkuser", element: <CustomerManagement /> },
        { path: "makeadmin", element: <Makeadmin /> },
        { path: "removeadmin", element: <Removeadmin /> },
      ],
    },
  ]);

  return (
    <NavbarProvider>
      <MoodProvider>
        <Toaster position="top-center" toastOptions={{ duration: 2600 }} />
        <RouterProvider router={router} />
      </MoodProvider>
    </NavbarProvider>
  );
};

export default App;
