import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticButton from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const STAGE_LABELS = [
  "01 — PORTRAIT FRAME",
  "02 — SILHOUETTE EXPANSION",
  "03 — FULL IMMERSION",
  "04 — TYPOGRAPHY MASK",
  "05 — MONOLITH REVEAL",
  "06 — EDITORIAL TRANSITION",
];

/**
 * 6-Stage Pinned Cinematic Fashion-Film Chapter
 * Stage 1: Small centered portrait fashion image appears
 * Stage 2: Image expands while headline enters with letter-spacing choreography
 * Stage 3: Image reaches full-bleed viewport coverage (portrait -> landscape immersion)
 * Stage 4: Headline clips smoothly out of view
 * Stage 5: Second campaign image emerges via circular/polygon clip-path expansion
 * Stage 6: Full-screen frame smoothly shrinks into an architectural editorial card
 */
const CinematicStorySection = () => {
  const sectionRef = useRef(null);
  const stageShellRef = useRef(null);
  const imgOneWrapRef = useRef(null);
  const imgOneRef = useRef(null);
  const headlineOneRef = useRef(null);
  const imgTwoWrapRef = useRef(null);
  const imgTwoRef = useRef(null);
  const headlineTwoRef = useRef(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const shell = stageShellRef.current;
    const oneWrap = imgOneWrapRef.current;
    const twoWrap = imgTwoWrapRef.current;
    if (!section || !shell || !oneWrap || !twoWrap) return undefined;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=310%",
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setProgress(self.progress);
            setStageIndex(Math.min(STAGE_LABELS.length - 1, Math.floor(self.progress * STAGE_LABELS.length)));
          },
        },
      });

      // Stage 1 -> Stage 3: Portrait centered frame expands to full-bleed viewport
      tl.fromTo(
        oneWrap,
        { clipPath: "inset(14% 30% 14% 30%)", opacity: 0.85 },
        { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.36, ease: "power2.inOut" },
        0
      );

      tl.fromTo(
        imgOneRef.current,
        { scale: 1.24 },
        { scale: 1.03, duration: 0.45, ease: "power1.out" },
        0
      );

      // Stage 2: Headline 1 enters during expansion
      tl.fromTo(
        headlineOneRef.current,
        { opacity: 0, y: 70, letterSpacing: "0.24em" },
        { opacity: 1, y: 0, letterSpacing: "-0.02em", duration: 0.24, ease: "power3.out" },
        0.16
      );

      // Stage 4: Headline 1 clips cleanly out of view
      tl.to(
        headlineOneRef.current,
        { opacity: 0, y: -70, clipPath: "inset(0% 0% 100% 0%)", duration: 0.16, ease: "power2.in" },
        0.44
      );

      // Stage 5: Second campaign visual emerges via circular iris expansion
      tl.fromTo(
        twoWrap,
        { clipPath: "circle(0% at 50% 50%)" },
        { clipPath: "circle(82% at 50% 50%)", duration: 0.28, ease: "power2.inOut" },
        0.52
      );

      tl.fromTo(
        imgTwoRef.current,
        { scale: 1.18 },
        { scale: 1.02, duration: 0.34, ease: "power2.out" },
        0.52
      );

      tl.fromTo(
        headlineTwoRef.current,
        { opacity: 0, y: 48 },
        { opacity: 1, y: 0, duration: 0.2, ease: "power3.out" },
        0.64
      );

      // Stage 6: Full-screen image smoothly contracts into an editorial card revealing alabaster margins
      tl.to(
        shell,
        {
          scale: 0.86,
          clipPath: "inset(3% 4% 3% 4%)",
          duration: 0.22,
          ease: "power2.inOut",
        },
        0.82
      );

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
      id="cinematic-story"
      className="lux-story-section"
      aria-label="Six-stage editorial fashion film"
    >
      <div className="lux-story-backdrop-label" aria-hidden="true">
        <span>ATELIER FILM — N° 02</span>
        <span>SCROLL DIRECTED SEQUENCE</span>
      </div>

      <div ref={stageShellRef} className="lux-story-shell">
        {/* Layer 1: Sculpted Portrait -> Full Bleed */}
        <div ref={imgOneWrapRef} className="lux-story-layer layer-one" data-cursor="VIEW">
          <img
            ref={imgOneRef}
            src="/editorial/women.jpg"
            alt="Sculpted cashmere and wool tailoring"
            loading="lazy"
          />
          <div className="lux-story-scrim" aria-hidden="true" />
          <div ref={headlineOneRef} className="lux-story-copy">
            <span className="lux-eyebrow light">ACT I — PROPORTION</span>
            <h2>The Architecture<br />of Soft Drape.</h2>
            <p>12-gauge pure cashmere structured against tailored charcoal virgin wool.</p>
          </div>
        </div>

        {/* Layer 2: Circular Iris Reveal -> Colonnade Campaign */}
        <div ref={imgTwoWrapRef} className="lux-story-layer layer-two" data-cursor="EXPLORE">
          <img
            ref={imgTwoRef}
            src="/editorial/campaign.jpg"
            alt="Monochrome architectural colonnade campaign"
            loading="lazy"
          />
          <div className="lux-story-scrim darker" aria-hidden="true" />
          <div ref={headlineTwoRef} className="lux-story-copy">
            <span className="lux-eyebrow light">ACT II — MONOLITH</span>
            <h2>Motion Cut In<br />Light &amp; Shadow.</h2>
            <p>Monochrome outerwear tailored to move effortlessly across brutalist concrete and city dusk.</p>
            <MagneticButton as={Link} to="/shop" className="lux-btn-light" data-cursor="SHOP">
              <span>EXPLORE CAMPAIGN</span>
              <ArrowRight size={14} strokeWidth={1.6} />
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Synchronized 6-stage film telemetry footer */}
      <div className="lux-story-hud" aria-hidden="true">
        <span>{STAGE_LABELS[stageIndex]}</span>
        <div className="lux-story-progress">
          <span style={{ transform: `scaleX(${Math.max(0.06, progress)})` }} />
        </div>
        <span>{String(Math.round(progress * 100)).padStart(2, "0")}%</span>
      </div>
    </section>
  );
};

export default CinematicStorySection;
