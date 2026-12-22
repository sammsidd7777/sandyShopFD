import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SmoothScrollProvider, useSmoothScroll } from "./SmoothScrollProvider";
import LuxuryPreloader from "./LuxuryPreloader";
import LuxuryCursor from "./LuxuryCursor";
import QuickViewModal from "./QuickViewModal";
import CompareDrawer from "./CompareDrawer";

const RouteTransitionFrame = () => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const { lenis } = useSmoothScroll();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          if (lenis) lenis.scrollTo(el, { duration: 1.1 });
          else el.scrollIntoView({ behavior: "smooth" });
        }
        ScrollTrigger.refresh();
      }, 240);
      return () => window.clearTimeout(timer);
    }

    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search, location.hash, lenis]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        className="lux-page-transition"
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      >
        <Outlet />
      </motion.div>
    </AnimatePresence>
  );
};

const StorefrontLayout = () => (
  <SmoothScrollProvider>
    <LuxuryPreloader />
    <LuxuryCursor />
    <div className="lux-grain-overlay" aria-hidden="true" />
    <RouteTransitionFrame />
    <QuickViewModal />
    <CompareDrawer />
  </SmoothScrollProvider>
);

export default StorefrontLayout;
