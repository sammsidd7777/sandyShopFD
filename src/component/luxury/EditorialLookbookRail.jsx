/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { imageUrl } from "../../lib/api";
import { SplitText } from "./AnimatedText";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_LOOKBOOK_SLIDES = [
  {
    id: "look-01",
    chapter: "01",
    season: "AUTUMN / WINTER",
    title: "Monolith Tailoring",
    subtitle: "Architectural wool overcoats sculpted for crisp urban silhouettes.",
    image: "/editorial/campaign.jpg",
    cta: "Shop Outerwear",
    href: "/shop?category=Women",
  },
  {
    id: "look-02",
    chapter: "02",
    season: "WOMENSWEAR",
    title: "Tactile Cashmere",
    subtitle: "Fluid proportions in warm limestone, ivory, and deep charcoal.",
    image: "/editorial/women.jpg",
    cta: "Explore Women",
    href: "/shop?category=Women",
  },
  {
    id: "look-03",
    chapter: "03",
    season: "MENSWEAR",
    title: "Structured Form",
    subtitle: "Double-breasted precision paired with relaxed wide trousers.",
    image: "/editorial/men.jpg",
    cta: "Explore Men",
    href: "/shop?category=Men",
  },
  {
    id: "look-04",
    chapter: "04",
    season: "ATELIER EVENING",
    title: "Nocturne Silhouette",
    subtitle: "Draped matte silk and understated evening tailoring.",
    image: "/editorial/evening.jpg",
    cta: "Shop Evening",
    href: "/shop",
  },
  {
    id: "look-05",
    chapter: "05",
    season: "OBJECTS & LEATHER",
    title: "Sculptural Carry",
    subtitle: "Matte calfskin totes and minimalist brushed leather loafers.",
    image: "/editorial/accessories.jpg",
    cta: "Shop Accessories",
    href: "/shop?category=Accessories",
  },
  {
    id: "look-06",
    chapter: "06",
    season: "STUDIO FOOTWEAR",
    title: "Alabaster Court",
    subtitle: "Hand-lasted Italian calfskin sneakers on tonal architectural soles.",
    image: "/editorial/prod-footwear.jpg",
    cta: "Shop Footwear",
    href: "/shop?category=Footwear",
  },
];

/**
 * Horizontal Scroll + Active Slide Scale Gallery
 * Pins on desktop; vertical scroll smoothly translates slides horizontally while
 * scaling UP the focused center slide and receding neighboring slides.
 */
const EditorialLookbookRail = ({ banners = [] }) => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides =
    banners.length > 0 && banners.some((b) => !b.isDemo)
      ? [
          ...banners.slice(0, 3).map((b, i) => ({
            id: b._id || `banner-${i}`,
            chapter: String(i + 1).padStart(2, "0"),
            season: "FEATURED CAMPAIGN",
            title: b.title || "Editorial Edit",
            subtitle: b.subtitle || "Curated seasonal release.",
            image: imageUrl(b.imageUrl),
            cta: b.ctaText || "Explore Edit",
            href: b.href || "/shop",
          })),
          ...DEFAULT_LOOKBOOK_SLIDES.slice(0, Math.max(3, 6 - banners.slice(0, 3).length)).map(
            (s, i) => ({
              ...s,
              chapter: String(banners.slice(0, 3).length + i + 1).padStart(2, "0"),
            })
          ),
        ]
      : DEFAULT_LOOKBOOK_SLIDES;

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getScrollAmount() * 1.15}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setProgress(self.progress);
            const idx = Math.min(
              slides.length - 1,
              Math.round(self.progress * (slides.length - 1))
            );
            setActiveIndex(idx);
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [slides.length]);

  const scrollTrackMobile = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.82, behavior: "smooth" });
    setActiveIndex((prev) => Math.max(0, Math.min(slides.length - 1, prev + dir)));
  };

  return (
    <section
      ref={sectionRef}
      className="lux-lookbook-section"
      id="editorial-campaign"
      aria-label="Horizontal editorial fashion lookbook"
    >
      <div className="lux-lookbook-header">
        <div>
          <span className="lux-eyebrow light">CHAPTER 06 — HORIZONTAL RUNWAY</span>
          <SplitText text="The Quiet Monolith" as="h2" mode="words" className="lux-lookbook-title" />
        </div>
        <div className="lux-lookbook-status">
          <div className="lux-lookbook-active-tag">
            <span>{slides[activeIndex]?.season}</span>
            <strong>{slides[activeIndex]?.title}</strong>
          </div>
          <span className="lux-lookbook-counter">
            {String(activeIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <div className="lux-lookbook-progress">
            <span style={{ transform: `scaleX(${Math.max(0.12, progress)})` }} />
          </div>
          <div className="lux-lookbook-mobile-nav">
            <button type="button" onClick={() => scrollTrackMobile(-1)} aria-label="Previous look">
              <ArrowLeft size={16} />
            </button>
            <button type="button" onClick={() => scrollTrackMobile(1)} aria-label="Next look">
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="lux-lookbook-viewport">
        <div ref={trackRef} className="lux-lookbook-track">
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <article
                key={slide.id}
                className={`lux-lookbook-slide${isActive ? " is-focused" : " is-receded"}`}
              >
                <Link to={slide.href} className="lux-lookbook-card" data-cursor="EXPLORE">
                  <div className="lux-lookbook-media">
                    <img src={slide.image} alt={slide.title} loading="lazy" />
                    <span className="lux-lookbook-chapter">{slide.chapter}</span>
                  </div>
                  <div className="lux-lookbook-caption">
                    <div className="lux-lookbook-meta">
                      <span>{slide.season}</span>
                      <ArrowUpRight size={16} className="lux-lookbook-arrow" aria-hidden="true" />
                    </div>
                    <h3>{slide.title}</h3>
                    <p>{slide.subtitle}</p>
                    <span className="lux-lookbook-cta">{slide.cta}</span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default EditorialLookbookRail;
