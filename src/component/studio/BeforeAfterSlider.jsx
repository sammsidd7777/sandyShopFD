/* eslint-disable react/prop-types */
import { useCallback, useRef, useState } from "react";
import { Columns, MoveHorizontal } from "lucide-react";

/**
 * Interactive editorial Before / After comparison slider comparing the user's
 * Original Photograph against the AI-generated Virtual Try-On result.
 * Supports mouse drag, touch drag, click-to-jump, keyboard arrows, and split view.
 */
const BeforeAfterSlider = ({
  beforeSrc,
  afterSrc,
  beforeLabel = "ORIGINAL",
  afterLabel = "AI TRY-ON",
  alt = "Virtual try-on comparison",
}) => {
  const [position, setPosition] = useState(50);
  const [mode, setMode] = useState("slider"); // "slider" | "split"
  const containerRef = useRef(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  }, []);

  const onPointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const onPointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = () => {
    draggingRef.current = false;
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - 4));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + 4));
    } else if (e.key === "Home") {
      setPosition(0);
    } else if (e.key === "End") {
      setPosition(100);
    }
  };

  return (
    <div className="studio-compare-wrap">
      <div className="studio-compare-modes" role="group" aria-label="Comparison view mode">
        <button
          type="button"
          className={mode === "slider" ? "active" : ""}
          onClick={() => setMode("slider")}
        >
          <MoveHorizontal size={13} /> SLIDER
        </button>
        <button
          type="button"
          className={mode === "split" ? "active" : ""}
          onClick={() => setMode("split")}
        >
          <Columns size={13} /> SIDE BY SIDE
        </button>
      </div>

      {mode === "split" ? (
        <div className="studio-split-grid">
          <figure className="studio-split-pane">
            <img src={beforeSrc} alt={`${alt} — ${beforeLabel}`} />
            <figcaption>{beforeLabel}</figcaption>
          </figure>
          <figure className="studio-split-pane">
            <img src={afterSrc} alt={`${alt} — ${afterLabel}`} />
            <figcaption>{afterLabel}</figcaption>
          </figure>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="studio-slider-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* Base Layer: AI Result */}
          <img
            src={afterSrc}
            alt={`${alt} — ${afterLabel}`}
            className="studio-slider-img"
            draggable={false}
          />

          {/* Clipped Top Layer: Original Photo */}
          <div
            className="studio-slider-before"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <img
              src={beforeSrc}
              alt={`${alt} — ${beforeLabel}`}
              className="studio-slider-img"
              draggable={false}
            />
          </div>

          <span className="studio-slider-label left">{beforeLabel}</span>
          <span className="studio-slider-label right">{afterLabel}</span>

          <div
            className="studio-slider-divider"
            style={{ left: `${position}%` }}
          >
            <button
              type="button"
              role="slider"
              aria-label="Compare original and AI try-on result"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(position)}
              className="studio-slider-handle"
              onKeyDown={onKeyDown}
            >
              <MoveHorizontal size={16} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BeforeAfterSlider;
