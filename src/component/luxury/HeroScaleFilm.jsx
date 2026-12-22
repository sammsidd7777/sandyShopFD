/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "./AnimatedText";
import MagneticButton from "./MagneticButton";
import { useLocale } from "../../context/LocaleContext";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { imageUrl } from "../../lib/api";

gsap.registerPlugin(ScrollTrigger);

const HeroScaleFilm = ({ activeMood = null }) => {
  const { t } = useLocale();
  const { scrollTo } = useSmoothScroll();
  const wrapperRef = useRef(null);
  const frameRef = useRef(null);
  const imgRef = useRef(null);
  const shadeRef = useRef(null);
  const introChromeRef = useRef(null);
  const revealCopyRef = useRef(null);
  const revealTitleRef = useRef(null);
  const [heroProgress, setHeroProgress] = useState(0);

  const heroSrc = activeMood?.bannerImage ? imageUrl(activeMood.bannerImage) : "/editorial/hero.jpg";
  const heroTitle = activeMood ? `${activeMood.name.toUpperCase()} EDITION` : "QUIET ARCHITECTURE";
  const heroSub = activeMood
    ? activeMood.description || activeMood.tagline
    : "Sculpted wool outerwear, fluid monochrome tailoring, and tactile daily objects — Collection 01 / 2026.";

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!wrapper || !frame || !img) return undefined;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: "+=170%",
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          onUpdate: (self) => setHeroProgress(self.progress),
        },
      });

      // Stage 1 -> 2: Centered 65% architectural frame expands smoothly to 100% full-bleed viewport
      tl.fromTo(
        frame,
        { clipPath: "inset(14% 17.5% 14% 17.5%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power2.inOut" },
        0
      );

      // Subtle inner cinematic scale-out as viewport expands, then gentle depth zoom
      tl.fromTo(
        img,
        { scale: 1.2 },
        { scale: 1.02, duration: 0.58, ease: "power2.out" },
        0
      ).to(
        img,
        { scale: 1.08, duration: 0.42, ease: "none" },
        0.58
      );

      // Darken vignette slightly as full-bleed editorial typography enters
      if (shadeRef.current) {
        tl.fromTo(
          shadeRef.current,
          { opacity: 0.34 },
          { opacity: 0.62, duration: 0.55, ease: "none" },
          0.1
        );
      }

      // Fade initial architectural corner chrome gracefully
      if (introChromeRef.current) {
        tl.to(
          introChromeRef.current,
          { opacity: 0, y: -24, duration: 0.3, ease: "power2.out" },
          0.08
        );
      }

      // Reveal monumental full-bleed typography with letter-spacing & scale choreography
      if (revealCopyRef.current) {
        tl.fromTo(
          revealCopyRef.current,
          { opacity: 0, y: 64 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
          0.34
        ).to(
          revealCopyRef.current,
          { opacity: 0.15, y: -36, duration: 0.22, ease: "power2.in" },
          0.82
        );
      }

      if (revealTitleRef.current) {
        tl.fromTo(
          revealTitleRef.current,
          { letterSpacing: "0.22em", scale: 0.9 },
          { letterSpacing: "-0.02em", scale: 1.03, duration: 0.5, ease: "power2.out" },
          0.34
        );
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    return () => mm.revert();
  }, [activeMood?.slug]);

  return (
    <section
      ref={wrapperRef}
      id="hero-film"
      className="lux-hero-film"
      aria-label="Campaign Hero Film"
    >
      {/* Initial architectural framing backdrop visible around the 65% frame before scroll */}
      <div className="lux-hero-gallery-bg" aria-hidden="true">
        <span className="lux-hero-corner tl">SANDY ATELIER</span>
        <span className="lux-hero-corner tr">AUTUMN / WINTER — 2026</span>
        <span className="lux-hero-corner bl">COLLECTION N° 01</span>
        <span className="lux-hero-corner br">
          SCALE {String(Math.round(65 + heroProgress * 35)).padStart(3, "0")}%
        </span>
      </div>

      {/* Expanding 65% -> 100% Full-Screen Campaign Visual */}
      <div ref={frameRef} className="lux-hero-scale-frame" data-cursor="EXPLORE">
        <img
          ref={imgRef}
          src={heroSrc}
          alt="SANDY Autumn Winter Editorial Campaign"
          className="lux-hero-scale-img"
          fetchPriority="high"
        />
        <div ref={shadeRef} className="lux-hero-scale-shade" aria-hidden="true" />

        {/* Above-the-fold immediate luxury opening copy (visible at y=0, fades cleanly on scroll) */}
        <div ref={introChromeRef} className="lux-hero-intro-layer">
          <span className="lux-eyebrow light">
            {activeMood ? `${activeMood.name.toUpperCase()} ATMOSPHERE` : "EDITION 01 — AUTUMN / WINTER"}
          </span>
          <SplitText
            text={activeMood ? activeMood.tagline || `${activeMood.name} Edit` : "Form In Silence."}
            as="h1"
            mode="chars"
            trigger="mount"
            delay={0.2}
            stagger={0.028}
            className="lux-hero-intro-title"
          />
          <div className="lux-hero-intro-actions">
            <MagneticButton as={Link} to={activeMood ? `/shop?mood=${activeMood.slug}` : "/shop"} className="lux-btn-light" data-cursor="SHOP">
              <span>{t("shopNow")}</span>
              <ArrowRight size={14} strokeWidth={1.6} />
            </MagneticButton>
            <button
              type="button"
              className="lux-hero-scroll-btn"
              onClick={() => scrollTo("#cinematic-story")}
            >
              <span>SCROLL TO EXPAND</span>
              <ArrowDown size={13} strokeWidth={1.6} />
            </button>
          </div>
        </div>

        {/* Full-screen expanded typography revealed during scroll expansion */}
        <div ref={revealCopyRef} className="lux-hero-expanded-layer">
          <span className="lux-eyebrow light">CAMPAIGN FILM — CHAPTER 01</span>
          <h2 ref={revealTitleRef} className="lux-hero-expanded-title">
            {heroTitle}
          </h2>
          <p className="lux-hero-expanded-sub">{heroSub}</p>
          <div className="lux-hero-expanded-actions">
            <MagneticButton as={Link} to="/shop" className="lux-btn-light" data-cursor="SHOP">
              <span>{t("shopNow")}</span>
              <ArrowRight size={14} strokeWidth={1.6} />
            </MagneticButton>
            <MagneticButton as={Link} to="/try-on" className="lux-btn-ghost-light" data-cursor="TRY ON">
              <Sparkles size={14} strokeWidth={1.5} />
              <span>ATELIER TRY-ON</span>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Bottom hairline scroll progress inside Hero */}
      <div className="lux-hero-rail-meter" aria-hidden="true">
        <span style={{ transform: `scaleX(${Math.max(0.08, heroProgress)})` }} />
      </div>
    </section>
  );
};

export default HeroScaleFilm;
