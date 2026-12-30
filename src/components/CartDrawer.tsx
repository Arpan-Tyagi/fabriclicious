"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { usePreferencesStore } from "@/store/preferencesStore";
import { useScrollLock } from "@/components/providers/SmoothScrollProvider";
import {
  B2C_MAX_CUT_DM,
  B2C_MIN_CUT_DM,
  B2C_VOLUME_TIER_DM,
  DOMESTIC_FREE_SHIPPING_THRESHOLD_PAISE,
  SWATCH_BOX_5_PAISE,
  SWATCH_MIN_ELIGIBLE_CUT_DM,
  formatLengthFromDm,
  formatMoneyFromPaise,
} from "@/lib/domain/orderPricing";
import { trackBeginCheckout } from "@/lib/analytics";

export function CartDrawer({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateLengthDm = useCartStore((s) => s.updateLengthDm);
  const getQuote = useCartStore((s) => s.getQuote);

  const currency = usePreferencesStore((s) => s.currency);
  const lengthUnit = usePreferencesStore((s) => s.lengthUnit);
  const effectiveInrPerUsd = usePreferencesStore((s) => s.effectiveInrPerUsd);
  const shouldReduceMotion = useReducedMotion();

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const quote = getQuote({ currency, effectiveInrPerUsd });
  const lineMap = new Map(quote.lines.map((l) => [l.id, l]));
  const regularCutDm = items
    .filter((i) => !i.isSwatch && !i.isRemnant)
    .reduce((acc, i) => acc + i.lengthDm, 0);
  const progressPct = Math.min(
    100,
    Math.round((regularCutDm / B2C_VOLUME_TIER_DM) * 100)
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1C1B18]/55 z-[100]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Cutting bag"
            initial={
              shouldReduceMotion ? { opacity: 0 } : { x: "100%" }
            }
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
            className="fixed top-0 right-0 h-[100dvh] w-full max-w-md bg-[#FCFAF6] text-[#1F1D1A] z-[101] flex flex-col border-l border-[#B5AEA2]"
          >
            {/* Header */}
            <div className="px-6 py-5 flex items-center justify-between border-b border-[#DFDAD0]">
              <div>
                <h2 className="font-serif text-2xl text-[#1F1D1A]">
                  Cutting Bag
                </h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#69645B] tabular-nums">
                  {items.length} {items.length === 1 ? "line" : "lines"} •{" "}
                  {formatLengthFromDm(quote.totalCutDm, lengthUnit)} cut cloth
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cutting bag"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full hover:bg-[#EFECE4] transition-colors duration-150"
              >
                <X size={20} strokeWidth={1.6} />
              </button>
            </div>

            {/* Scrollable Body (Lenis wheel pass-through prevented) */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 space-y-6"
            >
              {/* 10m+ Volume Tier & 20m+ Mithila Wholesale Callout */}
              {quote.totalCutDm > 0 && (
                <div className="p-4 rounded-xl bg-[#EFECE4] border border-[#DFDAD0] space-y-2">
                  {!quote.qualifiesForVolumeTier ? (
                    <>
                      <p className="font-sans text-xs text-[#1F1D1A]">
                        Add{" "}
                        <strong className="font-mono tabular-nums">
                          {formatLengthFromDm(
                            quote.remainingDmForVolumeTier,
                            lengthUnit
                          )}
                        </strong>{" "}
                        more continuous cloth to unlock{" "}
                        <strong>15% Retail Tier Off</strong>.
                      </p>
                      <div className="w-full h-1.5 bg-[#DFDAD0] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-pine transition-[transform] duration-200 origin-left"
                          style={{
                            transform: `scaleX(${progressPct / 100})`,
                          }}
                        />
                      </div>
                      <p className="font-mono text-[11px] text-[#69645B] tabular-nums">
                        {formatLengthFromDm(regularCutDm, lengthUnit)} /{" "}
                        {formatLengthFromDm(B2C_VOLUME_TIER_DM, lengthUnit)}
                      </p>
                    </>
                  ) : (
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-[#2C5A43] font-medium">
                        <span>15% Retail Volume Tier Applied (10m+)</span>
                        <span className="font-mono tabular-nums">
                          -
                          {formatMoneyFromPaise(
                            quote.tradeDiscountPaise,
                            currency,
                            effectiveInrPerUsd
                          )}
                        </span>
                      </div>
                      <p className="text-[#524E47] leading-relaxed">
                        Need <strong>20m+ sealed wholesale rolls</strong> or
                        surplus lots? Source directly at{" "}
                        <a
                          href="https://mithilaenterprises.co.in"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-pine font-medium underline underline-offset-2"
                        >
                          mithilaenterprises.co.in ↗
                        </a>
                        .
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Swatch Bundle & Credit Eligibility Note */}
              {quote.swatchCount > 0 && (
                <div className="p-3.5 rounded-xl bg-[#E5ECE8] border border-[#2D4239]/20 text-xs text-[#1F1D1A] space-y-1">
                  <p className="font-medium">
                    {quote.swatchCount} Daylight{" "}
                    {quote.swatchCount === 1 ? "Swatch" : "Swatches"} (10×10 cm)
                    —{" "}
                    <span className="font-mono tabular-nums">
                      {formatMoneyFromPaise(
                        quote.swatchGrossPaise,
                        currency,
                        effectiveInrPerUsd
                      )}
                    </span>
                  </p>
                  <p className="text-[#524E47]">
                    {quote.swatchCount < 5
                      ? `5-Swatch Discovery Box is ${formatMoneyFromPaise(
                          SWATCH_BOX_5_PAISE,
                          currency,
                          effectiveInrPerUsd
                        )} (${5 - quote.swatchCount} more unlocks bundle rate). `
                      : "5-Swatch Discovery Box bundle rate applied. "}
                    100% credited back on your next{" "}
                    {formatLengthFromDm(SWATCH_MIN_ELIGIBLE_CUT_DM, lengthUnit)}+
                    fabric order.
                  </p>
                </div>
              )}

              {items.length === 0 ? (
                <div className="py-14 text-center space-y-4">
                  <p className="font-serif text-xl text-[#1F1D1A]">
                    Your cutting bag is empty.
                  </p>
                  <p className="font-sans text-sm text-[#524E47] max-w-xs mx-auto">
                    Inspect single-bolt fabrics in 0.1m steps from 0.5m, or
                    start with 10×10 cm daylight swatches.
                  </p>
                  <div className="pt-2 flex flex-col gap-2.5 max-w-xs mx-auto">
                    <Link
                      href="/fabrics"
                      onClick={onClose}
                      className="luxury-button text-xs font-mono uppercase tracking-[0.14em]"
                    >
                      Browse Continuous Bolts
                    </Link>
                    <Link
                      href="/swatches"
                      onClick={onClose}
                      className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#8B8478] text-xs font-mono uppercase tracking-[0.14em] text-[#1F1D1A] hover:bg-[#EFECE4] transition-colors"
                    >
                      Order Daylight Swatches
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[#DFDAD0]">
                  {items.map((item) => {
                    const priced = lineMap.get(item.id);
                    const lineNetPaise = priced
                      ? priced.taxablePaise
                      : item.isSwatch
                        ? item.pricePerMeterPaise
                        : Math.round(
                            (item.pricePerMeterPaise * item.lengthDm) / 10
                          );
                    const maxCap = Math.min(
                      B2C_MAX_CUT_DM,
                      item.maxAvailableDm ?? B2C_MAX_CUT_DM
                    );

                    return (
                      <li key={item.id} className="py-5 first:pt-0 flex gap-4">
                        <div className="w-20 h-28 rounded-lg bg-[#EFECE4] border border-[#DFDAD0] overflow-hidden shrink-0">
                          <img
                            src={item.imageUrl || "/placeholder-fabric.jpg"}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={
                                  item.slug
                                    ? `/fabrics/${item.slug}`
                                    : "/fabrics"
                                }
                                onClick={onClose}
                                className="font-serif text-base text-[#1F1D1A] hover:text-pine leading-snug line-clamp-2"
                              >
                                {item.title}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                aria-label={`Remove ${item.title}`}
                                className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-full text-[#69645B] hover:text-[#8C332B] hover:bg-[#EFECE4] transition-colors"
                              >
                                <Trash2 size={15} strokeWidth={1.6} />
                              </button>
                            </div>

                            <p className="font-mono text-[11px] text-[#69645B] uppercase tracking-wider mt-0.5">
                              {item.colorName}
                              {item.rollCode ? ` • ${item.rollCode}` : ""}
                              {item.dyeLot ? ` (${item.dyeLot})` : ""}
                            </p>

                            <p className="font-mono text-xs text-[#524E47] mt-1.5 tabular-nums">
                              {item.isSwatch
                                ? "10×10 cm Pinking-Cut Swatch"
                                : item.isRemnant
                                  ? `Whole Remnant Piece • ${formatLengthFromDm(
                                      item.lengthDm,
                                      lengthUnit
                                    )} (${item.remnantDiscountPct || 25}% off)`
                                  : `Single-Bolt Cut • ${formatLengthFromDm(
                                      item.lengthDm,
                                      lengthUnit
                                    )}`}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-3">
                            {/* Instant 0.1m (1 dm) Stepper for Continuous Cuts */}
                            {!item.isSwatch && !item.isRemnant ? (
                              <div className="inline-flex items-center rounded-lg border border-[#8B8478] bg-[#FCFAF6]">
                                <button
                                  type="button"
                                  disabled={item.lengthDm <= B2C_MIN_CUT_DM}
                                  onClick={() =>
                                    updateLengthDm(item.id, item.lengthDm - 1)
                                  }
                                  aria-label={`Decrease cut length for ${item.title}`}
                                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#1F1D1A] disabled:opacity-35 hover:bg-[#EFECE4]"
                                >
                                  <Minus size={13} />
                                </button>
                                <span className="px-2.5 font-mono text-xs tabular-nums text-[#1F1D1A]">
                                  {formatLengthFromDm(
                                    item.lengthDm,
                                    lengthUnit
                                  )}
                                </span>
                                <button
                                  type="button"
                                  disabled={item.lengthDm >= maxCap}
                                  onClick={() =>
                                    updateLengthDm(item.id, item.lengthDm + 1)
                                  }
                                  aria-label={`Increase cut length for ${item.title}`}
                                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#1F1D1A] disabled:opacity-35 hover:bg-[#EFECE4]"
                                >
                                  <Plus size={13} />
                                </button>
                              </div>
                            ) : (
                              <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#EFECE4] text-[#524E47]">
                                {item.isSwatch ? "Specimen" : "Fixed Piece"}
                              </span>
                            )}

                            <span className="font-mono text-sm font-medium text-[#1F1D1A] tabular-nums">
                              {formatMoneyFromPaise(
                                lineNetPaise,
                                currency,
                                effectiveInrPerUsd
                              )}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {items.length > 0 && (
              <div className="px-6 py-5 bg-[#EFECE4] border-t border-[#DFDAD0] space-y-4">
                <div className="space-y-1.5 font-mono text-xs tabular-nums">
                  <div className="flex justify-between text-[#524E47]">
                    <span>Goods Subtotal (Excl. GST)</span>
                    <span>
                      {formatMoneyFromPaise(
                        quote.taxableGoodsPaise,
                        currency,
                        effectiveInrPerUsd
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#524E47]">
                    <span>Est. Domestic Shipping</span>
                    <span>
                      {quote.shippingPaise === 0
                        ? `Free (≥ ${formatMoneyFromPaise(
                            DOMESTIC_FREE_SHIPPING_THRESHOLD_PAISE,
                            currency,
                            effectiveInrPerUsd
                          )})`
                        : formatMoneyFromPaise(
                            quote.shippingPaise,
                            currency,
                            effectiveInrPerUsd
                          )}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#524E47]">
                    <span>Est. GST 2.0 (5% Textiles)</span>
                    <span>
                      {formatMoneyFromPaise(
                        quote.totalTaxPaise,
                        currency,
                        effectiveInrPerUsd
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-medium text-[#1F1D1A] pt-2.5 border-t border-[#B5AEA2]">
                    <span>Estimated Total</span>
                    <span>
                      {formatMoneyFromPaise(
                        quote.netPayablePaise,
                        currency,
                        effectiveInrPerUsd
                      )}
                    </span>
                  </div>
                </div>

                <p className="font-sans text-[11px] text-[#524E47] leading-snug">
                  15-minute bolt hold &amp; international Export LUT zero-rating
                  are calculated at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={() => {
                    trackBeginCheckout(
                      items.map((item) => ({
                        item_id: item.variantId,
                        item_name: item.title,
                        item_variant: item.colorName,
                        item_category: item.isSwatch
                          ? "Swatch"
                          : item.isRemnant
                            ? "Remnant"
                            : "Continuous Cut",
                        price: item.pricePerMeter,
                        quantity: 1,
                      })),
                      quote.netPayablePaise / 100
                    );
                    onClose();
                  }}
                  className="luxury-button w-full text-xs font-mono uppercase tracking-[0.16em]"
                >
                  Reserve Bolt &amp; Checkout
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
