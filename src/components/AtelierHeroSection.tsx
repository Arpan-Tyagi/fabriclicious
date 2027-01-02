"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, Pause, Play, Scissors, Sparkles } from "lucide-react";
import { usePreferencesStore } from "@/store/preferencesStore";
import { useViewportMotion } from "@/components/providers/SmoothScrollProvider";
import {
  SWATCH_BOX_5_PAISE,
  SWATCH_SINGLE_PAISE,
  formatMoneyFromPaise,
} from "@/lib/domain/orderPricing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface AtelierHeroProps {
  openBoltCount: number;
  stockedProductCount: number;
}

export function AtelierHeroSection({
  openBoltCount,
  stockedProductCount,
}: AtelierHeroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const videoLayerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currency = usePreferencesStore((s) => s.currency);
  const effectiveInrPerUsd = usePreferencesStore((s) => s.effectiveInrPerUsd);
  const { prefersReducedMotion } = useViewportMotion();

  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);

  const effectivePaused = prefersReducedMotion || isUserPaused || !isInView;

  // Pause background video when scrolled offscreen to save GPU/CPU decode budget
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (effectivePaused) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [effectivePaused]);

  // Single-ticker GSAP entrance & subtle background video scale scrub (disabled on reduced motion)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.from(".hero-stagger", {
            y: 12,
            duration: 0.55,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform",
          });

          if (videoLayerRef.current && containerRef.current) {
            gsap.to(videoLayerRef.current, {
              scale: 1.07,
              ease: "none",
              scrollTrigger: {
                trigger: containerRef.current,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            });
          }
        }
      );
      return () => mm.revert();
    },
    { scope: containerRef }
  );

  const singleSwatchLabel = formatMoneyFromPaise(
    SWATCH_SINGLE_PAISE,
    currency,
    effectiveInrPerUsd
  );
  const boxSwatchLabel = formatMoneyFromPaise(
    SWATCH_BOX_5_PAISE,
    currency,
    effectiveInrPerUsd
  );

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-[calc(100svh-104px)] md:min-h-[calc(100svh-112px)] overflow-hidden bg-[#1C1A18] text-[#E6E2D8] flex flex-col justify-between border-b border-[#282522]"
    >
      {/* Background Video Layer with Multilayered Cinematic Film Scrims */}
      <div
        ref={videoLayerRef}
        className="hero-video-layer absolute inset-0 w-full h-full origin-center"
      >
        <video
          ref={videoRef}
          autoPlay={!prefersReducedMotion}
          muted
          loop
          playsInline
          poster="/images/hero-poster.webp"
          preload="metadata"
          aria-label="Macro view of natural woven fabric drape in daylight"
          className="w-full h-full object-cover"
        >
          <source src="/videos/Silk_cascading_i.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1A18] via-[#1C1A18]/55 to-[#1C1A18]/25 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1A18]/80 via-[#1C1A18]/35 to-[#1C1A18]/60 pointer-events-none" />
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#1C1A18]/75 to-transparent pointer-events-none" />
      </div>

      {/* Main Hero Spatial Canvas */}
      <div className="relative z-20 w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-12 pt-8 sm:pt-12 lg:pt-14 pb-5 sm:pb-7 flex-1 flex flex-col justify-between gap-8">
        {/* Asymmetrical Split: Monumental Display + Double-Bezel Frosted Sanctuary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end my-auto">
          {/* Left Column: Monumental Editorial Display */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            {/* Architectural Eyebrow Badge */}
            <div className="hero-stagger inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#1C1A18]/80 border border-[#CBC4B5]/35 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#767E6B] shrink-0"
              />
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#E6E2D8] font-medium">
                New Delhi Cutting Studio // Mithila Enterprises (Est. 1984)
              </span>
              <span className="hidden sm:inline font-mono text-[11px] text-[#CBC4B5] tabular-nums">
                • {openBoltCount} Active Bolts / {stockedProductCount} Cloths
              </span>
            </div>

            {/* Main Headline with Optical Kerning */}
            <h1 className="hero-stagger font-serif text-[clamp(2.65rem,5.5vw,5.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[#E6E2D8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
              The Architecture <br />
              <span className="italic font-normal text-[#E6E2D8] drop-shadow-[0_4px_30px_rgba(0,0,0,0.95)]">
                of Drape.
              </span>
            </h1>

            {/* Editorial Sub-headline */}
            <p className="hero-stagger font-serif text-[clamp(1.12rem,1.8vw,1.55rem)] font-normal text-[#E6E2D8]/92 leading-[1.35] tracking-[-0.01em] max-w-xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Woven for the discerning hand. Single-bolt continuous textiles
              curated from certified European and Indian heritage looms.
            </p>
          </div>

          {/* Right Column: Double-Bezel Frosted Glass Sanctuary */}
          <div className="hero-stagger lg:col-span-5 xl:col-span-4">
            <div className="p-1.5 rounded-[1.75rem] bg-[#E6E2D8]/12 border border-[#CBC4B5]/30 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <div className="p-5 sm:p-6 rounded-[calc(1.75rem-0.375rem)] bg-[#1C1A18]/90 border border-[#CBC4B5]/20 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#CBC4B5]/20">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#CBC4B5]">
                      Cutting Standard
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#E6E2D8] tabular-nums">
                      0.5m–19.9m • 15% Off 10m+
                    </span>
                  </div>
                  <p className="font-sans text-xs leading-relaxed text-[#E6E2D8]/90">
                    Online retail fabric store of{" "}
                    <strong className="text-[#E6E2D8] font-medium">
                      Mithila Enterprises
                    </strong>
                    . Order continuous single-bolt cuts from 0.5m with{" "}
                    <strong className="text-[#E6E2D8] font-medium">
                      15% off on 10m+
                    </strong>
                    . Need 20m+ fresh or surplus wholesale rolls? Visit{" "}
                    <a
                      href="https://mithilaenterprises.co.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-[#E6E2D8] hover:text-[#CBC4B5] transition-colors duration-150"
                    >
                      mithilaenterprises.co.in ↗
                    </a>
                    .
                  </p>
                </div>

                {/* Kinetic Island Actions (>= 44px touch targets, GPU-safe transitions) */}
                <div className="flex flex-col gap-2.5 pt-1">
                  <Link
                    href="/fabrics"
                    className="w-full min-h-[46px] group relative inline-flex items-center justify-between pl-6 pr-2 py-2 rounded-full bg-[#E6E2D8] text-[#1C1A18] text-[11px] font-mono uppercase tracking-[0.18em] font-medium hover:bg-[#5C4D3E] hover:text-[#E6E2D8] active:scale-[0.98] transition-[background-color,color,transform] duration-200 ease-atelier-out shadow-[0_6px_20px_rgba(0,0,0,0.25)]"
                  >
                    <span>Explore The Archive</span>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full bg-[#1C1A18]/10 text-[#1C1A18] group-hover:bg-[#E6E2D8] group-hover:text-[#5C4D3E] flex items-center justify-center transition-colors duration-200"
                    >
                      <ArrowDownRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform duration-200 ease-atelier-out" />
                    </span>
                  </Link>

                  <Link
                    href="/swatches"
                    className="w-full min-h-[46px] group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-full border border-[#CBC4B5]/45 text-[#E6E2D8] hover:border-[#E6E2D8] bg-[#282522]/80 hover:bg-[#282522] text-[11px] font-mono uppercase tracking-[0.14em] tabular-nums active:scale-[0.98] transition-[background-color,border-color,transform] duration-200 ease-atelier-out"
                  >
                    <Scissors
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-[#CBC4B5] group-hover:rotate-12 transition-transform duration-200 ease-atelier-out shrink-0"
                    />
                    <span>
                      Order Swatch Portfolio ({singleSwatchLabel} /{" "}
                      {boxSwatchLabel})
                    </span>
                  </Link>
                </div>

                {/* Subtext Credibility Tag */}
                <div className="pt-1 text-center">
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#CBC4B5] flex items-center justify-center gap-1.5">
                    <Sparkles
                      aria-hidden="true"
                      className="w-3 h-3 text-[#CBC4B5] shrink-0"
                    />
                    <span>
                      Sampling fee 100% credited on 2.0m+ continuous yardage
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Architectural Horizon: 3-Pillar Proof Bar + Accessible Video Motion Control */}
        <div className="hero-stagger w-full pt-5 pb-1 border-t border-[#CBC4B5]/25 flex flex-col lg:flex-row lg:items-start justify-between gap-6 shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-8 items-start flex-1">
            {/* Pillar 01 */}
            <div className="flex items-start gap-3.5">
              <span className="font-mono text-xs sm:text-sm text-[#CBC4B5] font-medium tracking-widest pt-0.5 shrink-0 tabular-nums">
                01
              </span>
              <div className="space-y-1">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E6E2D8] font-medium">
                  Unbroken Bolt Integrity
                </h2>
                <p className="font-sans text-xs text-[#CBC4B5] leading-relaxed">
                  Guaranteed continuous runs cut from single dye-lot bolts. Zero
                  fragmented roll remnants or spliced seams.
                </p>
              </div>
            </div>

            {/* Pillar 02 */}
            <div className="flex items-start gap-3.5 md:border-l md:border-[#CBC4B5]/25 md:pl-7">
              <span className="font-mono text-xs sm:text-sm text-[#CBC4B5] font-medium tracking-widest pt-0.5 shrink-0 tabular-nums">
                02
              </span>
              <div className="space-y-1">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E6E2D8] font-medium">
                  Verified Mill Provenance
                </h2>
                <p className="font-sans text-xs text-[#CBC4B5] leading-relaxed">
                  Exact fiber percentages, calibrated GSM, and true usable panna
                  width disclosed on every stocked cloth.
                </p>
              </div>
            </div>

            {/* Pillar 03 */}
            <div className="flex items-start gap-3.5 md:border-l md:border-[#CBC4B5]/25 md:pl-7">
              <span className="font-mono text-xs sm:text-sm text-[#CBC4B5] font-medium tracking-widest pt-0.5 shrink-0 tabular-nums">
                03
              </span>
              <div className="space-y-1">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E6E2D8] font-medium">
                  100% Swatch Credit Ledger
                </h2>
                <p className="font-sans text-xs text-[#CBC4B5] leading-relaxed">
                  Generous 10×10 cm pinking-sheared specimens. Full sampling fee
                  credited back post-tax on fabric orders of 2.0m+.
                </p>
              </div>
            </div>
          </div>

          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setIsUserPaused((prev) => !prev)}
              aria-pressed={isUserPaused}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#1C1A18]/85 border border-[#CBC4B5]/35 text-[#CBC4B5] hover:text-[#E6E2D8] hover:border-[#E6E2D8] inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] w-fit shrink-0 transition-colors duration-150"
            >
              {isUserPaused ? (
                <>
                  <Play aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Play Motion</span>
                  <span className="sr-only"> — background fabric drape video</span>
                </>
              ) : (
                <>
                  <Pause aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Pause Motion</span>
                  <span className="sr-only"> — background fabric drape video</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
