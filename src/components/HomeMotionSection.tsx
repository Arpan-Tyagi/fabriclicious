"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { usePreferencesStore } from "@/store/preferencesStore";
import {
  SWATCH_BOX_5_PAISE,
  SWATCH_SINGLE_PAISE,
  convertRatePerMeterToUnitPaise,
  formatLengthFromDm,
  formatMoneyFromPaise,
  formatRateUnitLabel,
} from "@/lib/domain/orderPricing";
import type { CatalogFabric } from "@/lib/dal/catalog";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function EffectiveFxHydrator({ rate }: { rate: number }) {
  const setEffectiveInrPerUsd = usePreferencesStore(
    (s) => s.setEffectiveInrPerUsd
  );
  useEffect(() => {
    if (rate > 0) setEffectiveInrPerUsd(rate);
  }, [rate, setEffectiveInrPerUsd]);
  return null;
}

export function StockedBoltCard({ fabric }: { fabric: CatalogFabric }) {
  const currency = usePreferencesStore((s) => s.currency);
  const lengthUnit = usePreferencesStore((s) => s.lengthUnit);
  const effectiveInrPerUsd = usePreferencesStore((s) => s.effectiveInrPerUsd);

  const unitPaise = convertRatePerMeterToUnitPaise(
    fabric.pricePerMeterPaise,
    lengthUnit
  );

  return (
    <Link
      href={`/fabrics/${fabric.slug}`}
      className="bolt-card group block rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-3.5 hover-lift"
    >
      <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#DDD8CD] border border-[#CBC4B5] relative mb-4">
        <img
          src={fabric.heroImageUrl}
          alt={`${fabric.title} — ${fabric.compositionSummary}`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03]"
        />
        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#EAE6DD]/95 border border-[#CBC4B5] font-mono text-[11px] uppercase tracking-[0.06em] text-[#1C1A18] tabular-nums">
          {fabric.gsm} GSM • {fabric.usableWidthCm} cm usable
        </div>
        {fabric.primaryBolt && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#1C1A18]/85 text-[#E6E2D8] font-mono text-[11px] flex items-center justify-between tabular-nums">
            <span>{fabric.primaryBolt.dyeLot}</span>
            <span>
              Max cut:{" "}
              {formatLengthFromDm(fabric.maxContinuousDm, lengthUnit)}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-1.5 px-0.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl text-[#1C1A18] group-hover:text-pine transition-colors leading-snug">
            {fabric.title}
          </h3>
          <span className="font-mono text-sm font-medium text-pine tabular-nums shrink-0">
            {formatMoneyFromPaise(unitPaise, currency, effectiveInrPerUsd)}
            <span className="text-[11px] text-[#59534B]">
              {" "}
              {formatRateUnitLabel(lengthUnit)}
            </span>
          </span>
        </div>

        <p className="font-mono text-[11px] text-[#544E46]">
          {fabric.compositionSummary} • {fabric.weave}
        </p>

        <div className="pt-2 flex items-center justify-between border-t border-[#CBC4B5] font-mono text-[11px] text-[#59534B]">
          <span>{fabric.origin}</span>
          <span className="text-pine font-medium inline-flex items-center gap-1">
            Inspect Bolt <ArrowUpRight size={13} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function SwatchPricingBanner() {
  const currency = usePreferencesStore((s) => s.currency);
  const effectiveInrPerUsd = usePreferencesStore((s) => s.effectiveInrPerUsd);

  const single = formatMoneyFromPaise(
    SWATCH_SINGLE_PAISE,
    currency,
    effectiveInrPerUsd
  );
  const fivePack = formatMoneyFromPaise(
    SWATCH_BOX_5_PAISE,
    currency,
    effectiveInrPerUsd
  );

  return (
    <section className="py-20 px-6 sm:px-10 lg:px-12 bg-[#1C1A18] text-[#E6E2D8] border-y border-[#282522]">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="font-mono text-eyebrow uppercase tracking-[0.14em] text-[#C8BCA9]">
            Daylight Swatch Ledger • Zero Guesswork
          </span>
          <h2 className="font-serif text-fluid-h2 leading-tight text-[#E6E2D8]">
            Feel the yarn twist and test true-bias drape in daylight before you
            commit to yardage.
          </h2>
          <p className="font-sans text-sm md:text-base text-[#CBC4B5] leading-relaxed max-w-2xl">
            Order individual 10×10 cm pinking-sheared specimens at{" "}
            <strong className="text-[#E6E2D8] font-mono tabular-nums">
              {single}
            </strong>{" "}
            each, or build a 5-Swatch Discovery Box for{" "}
            <strong className="text-[#E6E2D8] font-mono tabular-nums">
              {fivePack}
            </strong>
            . 100% of your swatch fee is credited post-tax on your next
            continuous fabric order of 2.0 meters or more.
          </p>
        </div>

        <div className="lg:col-span-5 bg-[#282522] border border-[#7A7165]/40 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 font-mono tabular-nums">
            <div className="p-3.5 rounded-xl bg-[#1C1A18] border border-[#7A7165]/30">
              <p className="text-[11px] uppercase tracking-[0.08em] text-[#CBC4B5]">
                Single Specimen
              </p>
              <p className="text-xl text-[#E6E2D8] font-medium mt-1">
                {single}
              </p>
              <p className="text-[11px] text-[#CBC4B5] mt-0.5">
                10×10 cm • Dye-lot tagged
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#1C1A18] border border-[#C8BCA9]/40">
              <p className="text-[11px] uppercase tracking-[0.08em] text-[#C8BCA9]">
                5-Swatch Box
              </p>
              <p className="text-xl text-[#E6E2D8] font-medium mt-1">
                {fivePack}
              </p>
              <p className="text-[11px] text-[#CBC4B5] mt-0.5">
                100% credited on 2.0m+
              </p>
            </div>
          </div>

          <Link
            href="/swatches"
            className="w-full min-h-[46px] inline-flex items-center justify-center rounded-full bg-[#EAE6DD] text-[#1C1A18] hover:bg-[#DDD8CD] transition-colors duration-200 font-mono text-xs uppercase tracking-[0.16em] font-medium"
          >
            Build Your 5-Swatch Discovery Box
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeAtelierProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.from(".atelier-pillar", {
            y: 24,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "clamp(top 85%)",
              fastScrollEnd: true,
              once: true,
            },
          });
        }
      );
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="py-20 px-6 sm:px-10 lg:px-12 bg-surface border-b border-[#CBC4B5]"
    >
      <div className="max-w-[1400px] mx-auto space-y-12">
        <div className="max-w-3xl space-y-3">
          <span className="font-mono text-eyebrow uppercase tracking-[0.14em] text-pine font-medium">
            Cutting-Table Discipline • Why Tailors Trust Our Bolts
          </span>
          <h2 className="font-serif text-fluid-h2 text-[#1C1A18] leading-tight">
            What arrives at your sewing table matches the specification sheet on
            screen.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="atelier-pillar rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-7 space-y-3">
            <span className="font-mono text-xs text-pine font-medium">
              01 // CALIBRATED METRICS
            </span>
            <h3 className="font-serif text-fluid-h4 text-[#1C1A18]">
              Exact GSM &amp; Usable Panna Width
            </h3>
            <p className="font-sans text-sm text-[#544E46] leading-relaxed">
              We publish both total selvedge-to-selvedge width and true usable
              cutting width (excluding pinhole selvedges), alongside calibrated
              grams-per-square-meter and cold-wash shrinkage expectations.
            </p>
          </div>

          <div className="atelier-pillar rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-7 space-y-3">
            <span className="font-mono text-xs text-pine font-medium">
              02 // ATOMIC SINGLE-BOLT LOCK
            </span>
            <h3 className="font-serif text-fluid-h4 text-[#1C1A18]">
              Zero Spliced Seams or Mixed Shades
            </h3>
            <p className="font-sans text-sm text-[#544E46] leading-relaxed">
              When you reserve 3.7 meters at checkout, our inventory ledger
              locks 37 integer decimeters on one physical warehouse roll so two
              concurrent buyers never split the last bolt.
            </p>
          </div>

          <div className="atelier-pillar rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-7 space-y-3">
            <span className="font-mono text-xs text-pine font-medium">
              03 // STATUTORY TRANSPARENCY
            </span>
            <h3 className="font-serif text-fluid-h4 text-[#1C1A18]">
              Honest Fiber &amp; GST 2.0 Invoicing
            </h3>
            <p className="font-sans text-sm text-[#544E46] leading-relaxed">
              Every cloth passes a fiber-composition and Geographical Indication
              audit prior to listing. Domestic orders receive CGST Rule 46 5%
              textile invoices; international orders ship Zero-Rated under LUT.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
