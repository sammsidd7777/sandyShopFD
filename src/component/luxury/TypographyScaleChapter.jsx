import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AtelierWebGLCanvas from "./AtelierWebGLCanvas";

gsap.registerPlugin(ScrollTrigger);

/**
 * Typography Scaling Experience + Multi-Layer 3D Depth Parallax
 * Oversized headline scales continuously from 0.34 -> 1.42 behind floating architectural photography.
 */
const TypographyScaleChapter = () => {
  const sectionRef = useRef(null);
  const giantTextRef = useRef(null);
  const subTextRef = useRef(null);
  const leftCardRef = useRef(null);
  const rightCardRef = useRef(null);
  const bgImgRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=190%",
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // Background subtle slow zoom
      if (bgImgRef.current) {
        tl.fromTo(bgImgRef.current, { scale: 1.0, opacity: 0.22 }, { scale: 1.16, opacity: 0.36, ease: "none" }, 0);
      }

      // Monumental typography scaling from 0.34 -> 1.42 BEHIND the foreground photography
      if (giantTextRef.current) {
        tl.fromTo(
          giantTextRef.current,
          { scale: 0.34, letterSpacing: "0.35em", opacity: 0.35 },
          { scale: 1.18, letterSpacing: "0.02em", opacity: 1, duration: 0.72, ease: "power1.inOut" },
          0
        ).to(
          giantTextRef.current,
          { scale: 1.48, opacity: 0.08, clipPath: "inset(18% 0% 18% 0%)", duration: 0.28, ease: "power2.in" },
          0.72
        );
      }

      // Opposing foreground architectural fashion cards with subtle 3D perspective depth
      if (leftCardRef.current) {
        tl.fromTo(
          leftCardRef.current,
          { yPercent: 48, xPercent: -8, rotateY: 7, scale: 0.86 },
          { yPercent: -26, xPercent: 2, rotateY: -3, scale: 1.04, ease: "none" },
          0
        );
      }

      if (rightCardRef.current) {
        tl.fromTo(
          rightCardRef.current,
          { yPercent: -34, xPercent: 10, rotateY: -7, scale: 0.9 },
          { yPercent: 32, xPercent: -3, rotateY: 4, scale: 1.06, ease: "none" },
          0
        );
      }

      if (subTextRef.current) {
        tl.fromTo(
          subTextRef.current,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
          0.32
        );
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="typography-scale"
      className="lux-typo-stage"
      aria-label="Sculpted Silhouette Typography Chapter"
    >
      <AtelierWebGLCanvas className="lux-typo-webgl" />
      <img
        ref={bgImgRef}
        src="/editorial/hero.jpg"
        alt=""
        className="lux-typo-bg-photo"
        aria-hidden="true"
        loading="lazy"
      />

      {/* Layer 2: Scaling Display Typography BEHIND foreground fashion photography */}
      <div className="lux-typo-center-word" aria-hidden="true">
        <span ref={giantTextRef}>SILHOUETTE</span>
      </div>

      {/* Layer 3: Floating Foreground Multi-Depth Photography */}
      <div className="lux-typo-depth-grid">
        <Link ref={leftCardRef} to="/shop?category=Women" className="lux-typo-float-card left" data-cursor="VIEW">
          <img src="/editorial/evening.jpg" alt="Evening matte silk column silhouette" loading="lazy" />
          <div className="lux-typo-float-meta">
            <span>NOCTURNE — 01</span>
            <strong>Matte Silk Column</strong>
          </div>
        </Link>

        <div ref={subTextRef} className="lux-typo-narrative">
          <span className="lux-eyebrow light">SCULPTURAL MINIMALISM</span>
          <h2>
            Reduced to pure line,
            <br />
            <em>weight &amp; shadow.</em>
          </h2>
          <p>
            Every seam is engineered with architectural intent — balancing oversized masculine coats
            with fluid bias-cut silk and Italian calfskin objects.
          </p>
          <Link to="/shop" className="lux-link-arrow light" data-cursor="SHOP">
            <span>VIEW FULL ARCHIVE</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <Link ref={rightCardRef} to="/shop?category=Men" className="lux-typo-float-card right" data-cursor="VIEW">
          <img src="/editorial/prod-coat.jpg" alt="Tailored double-breasted wool overcoat" loading="lazy" />
          <div className="lux-typo-float-meta">
            <span>OUTERWEAR — 02</span>
            <strong>Double-Breasted Wool</strong>
          </div>
        </Link>
      </div>
    </section>
  );
};

export default TypographyScaleChapter;
