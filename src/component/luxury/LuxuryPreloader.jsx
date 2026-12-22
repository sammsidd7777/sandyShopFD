import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const SESSION_KEY = "sandy_atelier_preloader_v1";

const LuxuryPreloader = () => {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return !window.sessionStorage.getItem(SESSION_KEY);
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible || prefersReduced) {
      setVisible(false);
      return undefined;
    }

    let frame;
    const start = performance.now();
    const duration = 880;

    const step = (now) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        frame = requestAnimationFrame(step);
      } else {
        window.sessionStorage.setItem(SESSION_KEY, "1");
        setTimeout(() => setVisible(false), 180);
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [visible, prefersReduced]);

  const letters = ["S", "A", "N", "D", "Y", "."];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="lux-preloader"
          role="presentation"
          aria-hidden="true"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.82, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="lux-preloader-inner">
            <span className="lux-preloader-meta">COLLECTION 01 — ATELIER</span>
            <div className="lux-preloader-wordmark">
              {letters.map((char, idx) => (
                <span key={idx} className="lux-split-mask">
                  <motion.span
                    className="lux-split-unit"
                    initial={{ y: "115%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.04 * idx,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {char}
                  </motion.span>
                </span>
              ))}
            </div>
            <div className="lux-preloader-bar-wrap">
              <div className="lux-preloader-bar" style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
            <span className="lux-preloader-counter">{String(progress).padStart(2, "0")}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LuxuryPreloader;
