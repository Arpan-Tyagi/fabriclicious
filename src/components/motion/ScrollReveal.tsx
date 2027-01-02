"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  staggerSelector?: string;
  yOffset?: number;
  stagger?: number;
  duration?: number;
}

/**
 * Calm, compositor-only GSAP ScrollTrigger reveal group.
 * - Uses existing Lenis + GSAP single ticker.
 * - Strictly gated behind prefers-reduced-motion: no-preference.
 * - Clears inline transform/opacity after completion so hover states stay crisp.
 */
export function ScrollReveal({
  children,
  className = "",
  staggerSelector,
  yOffset = 18,
  stagger = 0.055,
  duration = 0.5,
}: ScrollRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = rootRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const selector = staggerSelector?.startsWith(">")
          ? `:scope ${staggerSelector}`
          : staggerSelector;
        const targets = selector ? el.querySelectorAll(selector) : el;

        if (selector && targets instanceof NodeList && targets.length === 0) {
          return;
        }

        gsap.from(targets, {
          y: yOffset,
          opacity: 0,
          duration,
          stagger: selector ? stagger : 0,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "clamp(top 88%)",
            fastScrollEnd: true,
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}

/**
 * Minimal hairline reading/scroll indicator tucked flush below the sticky header.
 * Driven solely by transform: scaleX(...) on the GPU compositor.
 */
export function ScrollProgressRule() {
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const bar = barRef.current;
    if (!bar) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15,
          },
        }
      );
    });

    return () => mm.revert();
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-[104px] md:top-[110px] left-0 right-0 h-[2px] z-[49] pointer-events-none"
    >
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)" }}
        className="w-full h-full bg-[#5C4D3E] origin-left will-change-transform"
      />
    </div>
  );
}
