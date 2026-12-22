/* eslint-disable react/prop-types */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useGetPublicSettingsQuery } from "../store/adminApi";

const STORAGE_KEY = "sandy_navbar_position";
const VALID_POSITIONS = ["top", "left", "bottom"];

export const DEFAULT_NAVBAR_CONFIG = {
  desktopPosition: "top",
  mobilePosition: "top",
  logoText: "SANDY.",
  logoSize: 22,
  heightPx: 72,
  alignment: "between",
  spacing: "comfortable",
  backgroundColor: "#ffffff",
  textColor: "#0a0a0a",
  accentColor: "#0a0a0a",
  blurGlass: true,
  showAnnouncement: true,
  items: [
    { id: "new", label: "New Arrivals", href: "/shop?sort=newest", icon: "Sparkles", isVisible: true, order: 1, children: [] },
    { id: "women", label: "Women", href: "/shop?category=Women", icon: "Store", isVisible: true, order: 2, children: [] },
    { id: "men", label: "Men", href: "/shop?category=Men", icon: "Store", isVisible: true, order: 3, children: [] },
    { id: "shop", label: "Collection", href: "/shop", icon: "Tag", isVisible: true, order: 4, children: [] },
    { id: "try-on", label: "Atelier Try-On", href: "/try-on", icon: "Sparkles", isVisible: true, order: 5, children: [] },
    { id: "orders", label: "Orders", href: "/orders", icon: "Package", isVisible: true, order: 6, children: [] },
  ],
};

const NavbarContext = createContext({
  position: "top",
  setPosition: () => {},
  navbarConfig: DEFAULT_NAVBAR_CONFIG,
  settings: null,
});

export const NavbarProvider = ({ children }) => {
  const { data: settings } = useGetPublicSettingsQuery();
  const [userOverride, setUserOverride] = useState(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    return VALID_POSITIONS.includes(saved) ? saved : "";
  });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 960 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 960);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const navbarConfig = useMemo(() => {
    const serverNav = settings?.navbar;
    if (!serverNav) return DEFAULT_NAVBAR_CONFIG;
    return {
      ...DEFAULT_NAVBAR_CONFIG,
      ...serverNav,
      items: serverNav.items?.length ? serverNav.items : DEFAULT_NAVBAR_CONFIG.items,
    };
  }, [settings]);

  const position = useMemo(() => {
    if (isMobile) {
      return navbarConfig.mobilePosition === "bottom" ? "bottom" : "top";
    }
    if (userOverride && VALID_POSITIONS.includes(userOverride)) return userOverride;
    return VALID_POSITIONS.includes(navbarConfig.desktopPosition)
      ? navbarConfig.desktopPosition
      : "top";
  }, [isMobile, userOverride, navbarConfig]);

  const setPosition = (next) => {
    if (!VALID_POSITIONS.includes(next)) return;
    setUserOverride(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-navbar-position", position);
  }, [position]);

  return (
    <NavbarContext.Provider value={{ position, setPosition, navbarConfig, settings }}>
      {children}
    </NavbarContext.Provider>
  );
};

export const useNavbarLayout = () => useContext(NavbarContext);
