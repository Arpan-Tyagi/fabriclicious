"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Scissors } from "lucide-react";
import { usePreferencesStore } from "@/store/preferencesStore";
import { useViewportMotion } from "@/components/providers/SmoothScrollProvider";
import {
  SWATCH_BOX_5_PAISE,
  SWATCH_SINGLE_PAISE,
  formatMoneyFromPaise,
} from "@/lib/domain/orderPricing";

interface AtelierHeroProps {
  openBoltCount: number;
  stockedProductCount: number;
}

export function AtelierHeroSection({
  openBoltCount,
  stockedProductCount,
}: AtelierHeroProps) {
  const currency = usePreferencesStore((s) => s.currency);
  const effectiveInrPerUsd = usePreferencesStore((s) => s.effectiveInrPerUsd);
  const { prefersReducedMotion } = useViewportMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (prefersReducedMotion) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [prefersReducedMotion]);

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
    <section className="relative w-full min-h-[92svh] bg-canvas text-umber border-b border-[#DFDAD0] flex items-center">
      <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-12 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Radical-Honesty Cutting Studio Typography */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#EFECE4] border border-[#DFDAD0]">
              <span className="w-2 h-2 rounded-full bg-[#2C5A43]" />
              <span className="font-mono text-eyebrow uppercase tracking-[0.18em] text-[#524E47]">
                New Delhi Cutting Studio • Mithila Enterprises (Est. 1984)
              </span>
            </div>

            <h1 className="font-serif text-display leading-[1.06] tracking-[-0.025em] text-[#1F1D1A]">
              Continuous single-bolt yardage,{" "}
              <span className="italic font-normal text-pine">
                measured with cutting-table honesty.
              </span>
            </h1>

            <p className="font-sans text-lead text-[#524E47] leading-relaxed max-w-xl">
              Order unbroken retail cuts from{" "}
              <strong className="text-[#1F1D1A] font-medium">
                0.5m to 19.9m
              </strong>{" "}
              in 0.1m increments. Every fabric lists its exact fiber percentage,
              calibrated GSM, usable panna width between selvedges, and live
              dye-lot roll availability.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                href="/fabrics"
                className="luxury-button gap-2.5 px-7 text-xs font-mono uppercase tracking-[0.16em]"
              >
                <span>Browse Continuous Bolts</span>
                <ArrowRight size={15} strokeWidth={1.7} />
              </Link>

              <Link
                href="/swatches"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FCFAF6] border border-[#8B8478] text-[#1F1D1A] hover:border-[#1F1D1A] hover:bg-[#EFECE4] transition-colors duration-200 text-xs font-mono uppercase tracking-[0.14em] tabular-nums"
              >
                <Scissors size={14} strokeWidth={1.6} className="text-pine" />
                <span>
                  Order Swatches ({singleSwatchLabel} / {boxSwatchLabel})
                </span>
              </Link>
            </div>

            {/* 3 Verified Commitments */}
            <div className="pt-6 border-t border-[#DFDAD0] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="font-mono text-xs font-medium text-[#1F1D1A] flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#2C5A43] shrink-0" />
                  Single Dye-Lot Cut
                </p>
                <p className="font-sans text-xs text-[#524E47] leading-snug">
                  Never spliced across mismatched rolls or remnants.
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-mono text-xs font-medium text-[#1F1D1A] flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#2C5A43] shrink-0" />
                  Auto 15% Off 10m+
                </p>
                <p className="font-sans text-xs text-[#524E47] leading-snug">
                  Boutique tier on 10m–19.9m; 20m+ rolls via Mithila Wholesale.
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-mono text-xs font-medium text-[#1F1D1A] flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#2C5A43] shrink-0" />
                  100% Swatch Credit
                </p>
                <p className="font-sans text-xs text-[#524E47] leading-snug">
                  10×10 cm specimens credited back on orders of 2.0m+.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Tactile Drape Viewport & Cutting Table Ledger */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#FCFAF6] border border-[#DFDAD0] p-3 sm:p-4">
              <div className="relative aspect-[4/3] sm:aspect-[5/4] rounded-xl overflow-hidden bg-[#EFECE4] border border-[#DFDAD0]">
                <video
                  ref={videoRef}
                  autoPlay={!prefersReducedMotion}
                  muted
                  loop
                  playsInline
                  poster="/images/hero-poster.jpg"
                  preload="metadata"
                  aria-label="Macro view of natural woven fabric drape on cutting table"
                  className="w-full h-full object-cover"
                >
                  <source src="/videos/herobng.webm" type="video/webm" />
                </video>

                <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#FCFAF6]/95 backdrop-blur-md border border-[#DFDAD0] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#69645B]">
                      Okhla Cutting Table • Live Roll Telemetry
                    </p>
                    <p className="font-serif text-base text-[#1F1D1A]">
                      Rested 24 hours flat prior to straight-grain inspection
                    </p>
                  </div>
                  <div className="font-mono text-xs text-pine font-medium tabular-nums bg-[#E5ECE8] px-3 py-1.5 rounded-lg border border-pine/20">
                    {openBoltCount} Active Bolts • {stockedProductCount} Cloths
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[#DFDAD0] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#524E47] tabular-nums px-1">
                <span>HSN Ch. 50–55 • 5% GST 2.0 / 0% Export LUT</span>
                <Link
                  href="/remnants"
                  className="text-pine font-medium hover:underline underline-offset-4"
                >
                  Shop End-of-Bolt Remnants (25–35% Off) →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
