import { useEffect, useRef, useState } from "react";

const LuxuryCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [cursorLabel, setCursorLabel] = useState("");
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorHidden, setCursorHidden] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return undefined;

    setEnabled(true);
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let rafId = 0;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      setCursorHidden(false);
      const target = e.target?.closest?.("[data-cursor], a, button");
      if (target) {
        const customLabel = target.getAttribute("data-cursor");
        setCursorLabel(customLabel || "");
        setCursorActive(true);
      } else {
        setCursorLabel("");
        setCursorActive(false);
      }
    };

    const onLeave = () => setCursorHidden(true);

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className={`lux-cursor-layer${cursorHidden ? " hidden" : ""}`} aria-hidden="true">
      <div ref={dotRef} className={`lux-cursor-dot${cursorActive ? " active" : ""}`} />
      <div
        ref={ringRef}
        className={`lux-cursor-ring${cursorActive ? " active" : ""}${cursorLabel ? " has-label" : ""}`}
      >
        {cursorLabel && <span>{cursorLabel}</span>}
      </div>
    </div>
  );
};

export default LuxuryCursor;
