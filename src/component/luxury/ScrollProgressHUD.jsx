/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";

const DEFAULT_CHAPTERS = [
  { id: "hero-film", num: "01", label: "OPENING" },
  { id: "cinematic-story", num: "02", label: "FILM" },
  { id: "new-arrivals", num: "03", label: "ARRIVALS" },
  { id: "typography-scale", num: "04", label: "FORM" },
  { id: "collections-merge", num: "05", label: "WOMEN / MEN" },
  { id: "editorial-campaign", num: "06", label: "LOOKBOOK" },
  { id: "atelier-journal", num: "07", label: "JOURNAL" },
];

const ScrollProgressHUD = ({ showChapters = false, chapters = DEFAULT_CHAPTERS }) => {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState(chapters[0]?.id || "");
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(pct);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!showChapters) return undefined;
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.05, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [showChapters, chapters]);

  return (
    <>
      <div className="lux-scroll-progress-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      {showChapters && (
        <nav className="lux-chapter-hud" aria-label="Page chapters">
          <span className="lux-chapter-pct">{String(Math.round(progress * 100)).padStart(2, "0")}%</span>
          <ul>
            {chapters.map((chapter) => {
              const isActive = activeId === chapter.id;
              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    className={isActive ? "active" : ""}
                    onClick={() => scrollTo(`#${chapter.id}`)}
                    aria-label={`Jump to ${chapter.label}`}
                  >
                    <span className="lux-chapter-dot" />
                    <span className="lux-chapter-text">
                      {chapter.num} {chapter.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
};

export default ScrollProgressHUD;
