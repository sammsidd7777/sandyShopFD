import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "./AnimatedText";

gsap.registerPlugin(ScrollTrigger);

/**
 * Corners-Merge Dual Collection Composition (Women & Men)
 * Two editorial images glide from opposing corners and converge into a crisp architectural diptych.
 */
const CornersMergeCollections = () => {
  const sectionRef = useRef(null);
  const leftPanelRef = useRef(null);
  const rightPanelRef = useRef(null);
  const leftImgRef = useRef(null);
  const rightImgRef = useRef(null);
  const dividerRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 960px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          end: "center 42%",
          scrub: 0.9,
        },
      });

      // Left image glides from top-left corner into position
      tl.fromTo(
        leftPanelRef.current,
        { xPercent: -9, yPercent: -7, scale: 0.9, clipPath: "inset(8% 8% 0% 0%)" },
        { xPercent: 0, yPercent: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" },
        0
      );

      // Right image glides from bottom-right corner into unified composition
      tl.fromTo(
        rightPanelRef.current,
        { xPercent: 9, yPercent: 7, scale: 0.9, clipPath: "inset(0% 0% 8% 8%)" },
        { xPercent: 0, yPercent: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" },
        0
      );

      // Counter-speed inner image scale depth
      tl.fromTo(leftImgRef.current, { scale: 1.16 }, { scale: 1.03, ease: "none" }, 0);
      tl.fromTo(rightImgRef.current, { scale: 1.2 }, { scale: 1.03, ease: "none" }, 0);

      // Animated center border expansion
      if (dividerRef.current) {
        tl.fromTo(dividerRef.current, { scaleY: 0 }, { scaleY: 1, ease: "power2.out" }, 0.25);
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="collections-merge" className="lux-merge-section" aria-label="Women and Men Collections">
      <div className="lux-section-wrap">
        <div className="lux-section-header">
          <div>
            <span className="lux-eyebrow">CHAPTER 05 — DUAL SILHOUETTES</span>
            <SplitText text="Women & Men" as="h2" mode="words" className="lux-display-h2" />
          </div>
          <Link to="/shop" className="lux-link-arrow" data-cursor="SHOP">
            <span>ALL DEPARTMENTS</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="lux-merge-grid">
          <Link ref={leftPanelRef} to="/shop?category=Women" className="lux-merge-card" data-cursor="EXPLORE">
            <div className="lux-merge-media">
              <img ref={leftImgRef} src="/editorial/women.jpg" alt="Women's Collection — Cashmere and Tailored Wool" loading="lazy" />
              <div className="lux-merge-shade" aria-hidden="true" />
            </div>
            <div className="lux-merge-copy">
              <span className="lux-eyebrow light">01 — WOMENSWEAR</span>
              <h3>Women&apos;s<br />Collection</h3>
              <p>Fluid cashmere knits, architectural blazers &amp; draped matte silk.</p>
              <span className="lux-merge-cta">
                EXPLORE WOMEN <ArrowUpRight size={15} />
              </span>
            </div>
          </Link>

          <div ref={dividerRef} className="lux-merge-divider" aria-hidden="true" />

          <Link ref={rightPanelRef} to="/shop?category=Men" className="lux-merge-card" data-cursor="EXPLORE">
            <div className="lux-merge-media">
              <img ref={rightImgRef} src="/editorial/men.jpg" alt="Men's Collection — Double-Breasted Overcoat and Shirting" loading="lazy" />
              <div className="lux-merge-shade" aria-hidden="true" />
            </div>
            <div className="lux-merge-copy">
              <span className="lux-eyebrow light">02 — MENSWEAR</span>
              <h3>Men&apos;s<br />Collection</h3>
              <p>Double-breasted wool trenches, Japanese poplin &amp; pleated trousers.</p>
              <span className="lux-merge-cta">
                EXPLORE MEN <ArrowUpRight size={15} />
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CornersMergeCollections;
