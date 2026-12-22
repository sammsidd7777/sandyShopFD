/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const LUXURY_EASE = [0.16, 1, 0.3, 1];

/**
 * SplitText — Letter-by-letter or word-by-word masked clip reveal.
 * Renders cleanly with overflow-hidden masks so text glides upward from its baseline.
 */
export const SplitText = ({
  text = "",
  as: Tag = "h2",
  mode = "words",
  trigger = "inView",
  delay = 0,
  stagger = 0.04,
  duration = 0.85,
  className = "",
  ...rest
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <Tag className={className} {...rest}>
        {text}
      </Tag>
    );
  }

  const lines = String(text).split("\n");
  let tokenIndex = 0;

  return (
    <Tag className={`lux-split-text ${className}`.trim()} aria-label={text.replace(/\n/g, " ")} {...rest}>
      {lines.map((line, lineIdx) => {
        const units = mode === "chars" ? Array.from(line) : line.split(/(\s+)/);
        return (
          <span key={lineIdx} className="lux-split-line" aria-hidden="true">
            {units.map((unit, uIdx) => {
              if (/^\s+$/.test(unit)) {
                return (
                  <span key={`${lineIdx}-${uIdx}`} className="lux-split-space">
                    {"\u00A0"}
                  </span>
                );
              }
              const idx = tokenIndex++;
              const itemDelay = delay + idx * stagger;
              const motionProps =
                trigger === "mount"
                  ? {
                      initial: { y: "112%", opacity: 0.001 },
                      animate: { y: "0%", opacity: 1 },
                    }
                  : {
                      initial: { y: "112%", opacity: 0.001 },
                      whileInView: { y: "0%", opacity: 1 },
                      viewport: { once: true, amount: 0.2 },
                    };

              return (
                <span key={`${lineIdx}-${uIdx}`} className="lux-split-mask">
                  <motion.span
                    className="lux-split-unit"
                    {...motionProps}
                    transition={{
                      duration,
                      delay: itemDelay,
                      ease: LUXURY_EASE,
                    }}
                  >
                    {unit}
                  </motion.span>
                </span>
              );
            })}
            {lineIdx < lines.length - 1 && <br />}
          </span>
        );
      })}
    </Tag>
  );
};

/**
 * MaskReveal — Editorial clip-path reveal for photography & blocks.
 */
export const MaskReveal = ({
  children,
  className = "",
  delay = 0,
  duration = 1.05,
  direction = "up",
  as: Tag = "div",
  ...rest
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    );
  }

  const hiddenClip =
    direction === "left"
      ? "inset(0% 100% 0% 0%)"
      : direction === "down"
        ? "inset(0% 0% 100% 0%)"
        : "inset(14% 0% 0% 0%)";

  const MotionTag = motion[Tag] || motion.div;

  return (
    <MotionTag
      className={`lux-mask-reveal ${className}`.trim()}
      initial={{ clipPath: hiddenClip, opacity: 0.01, y: direction === "up" ? 26 : 0 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
};

/**
 * ParallaxFrame — GSAP ScrollTrigger scrubbed parallax image frame.
 * Smoothly moves inner image on GPU transforms while scrolling.
 */
export const ParallaxFrame = ({
  src,
  alt = "",
  className = "",
  imgClassName = "",
  speed = 12,
  scaleFrom = 1.14,
  scaleTo = 1.04,
  loading = "lazy",
  children,
}) => {
  const frameRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img) return undefined;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { yPercent: -speed, scale: scaleFrom },
        {
          yPercent: speed,
          scale: scaleTo,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.9,
          },
        }
      );
    }, frameRef);

    return () => ctx.revert();
  }, [speed, scaleFrom, scaleTo]);

  return (
    <div ref={frameRef} className={`lux-parallax-frame ${className}`.trim()}>
      <img ref={imgRef} src={src} alt={alt} className={`lux-parallax-img ${imgClassName}`.trim()} loading={loading} />
      {children}
    </div>
  );
};

/**
 * ScrollSyncBand — Oversized editorial typography synchronized directly with scroll progress.
 */
export const ScrollSyncBand = ({ items = [], className = "" }) => {
  const wrapRef = useRef(null);
  const trackTopRef = useRef(null);
  const trackBottomRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const ctx = gsap.context(() => {
      if (trackTopRef.current) {
        gsap.fromTo(
          trackTopRef.current,
          { xPercent: -6 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          }
        );
      }
      if (trackBottomRef.current) {
        gsap.fromTo(
          trackBottomRef.current,
          { xPercent: 8 },
          {
            xPercent: -8,
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          }
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  const topText = items[0] || "ARCHITECTURAL SILHOUETTES — AUTUMN WINTER — QUIET LUXURY";
  const bottomText = items[1] || "SANDY ATELIER — TAILORED FORM — EDITION 01 / 2026";

  return (
    <section ref={wrapRef} className={`lux-scroll-band ${className}`.trim()} aria-hidden="true">
      <div ref={trackTopRef} className="lux-scroll-band-track">
        <span>{topText}</span>
        <span>{topText}</span>
      </div>
      <div ref={trackBottomRef} className="lux-scroll-band-track italic">
        <span>{bottomText}</span>
        <span>{bottomText}</span>
      </div>
    </section>
  );
};
