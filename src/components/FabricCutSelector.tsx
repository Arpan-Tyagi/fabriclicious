"use client";

import { useEffect, useState } from "react";
import { Check, Layers, Scissors } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { usePreferencesStore } from "@/store/preferencesStore";
import {
  B2C_MAX_CUT_DM,
  B2C_MIN_CUT_DM,
  B2C_VOLUME_TIER_DM,
  clampRetailCutDm,
  convertRatePerMeterToUnitPaise,
  decimetersToMeters,
  formatLengthFromDm,
  formatMoneyFromPaise,
  formatRateUnitLabel,
  SWATCH_BOX_5_PAISE,
  SWATCH_SINGLE_PAISE,
} from "@/lib/domain/orderPricing";
import type { CatalogFabric } from "@/lib/dal/catalog";
import { trackAddToCart, trackViewItem } from "@/lib/analytics";

const QUICK_PRESET_DM = [5, 15, 25, 35, 100]; // 0.5m, 1.5m, 2.5m, 3.5m, 10.0m (15% off!)

export function FabricCutSelector({
  fabric,
  effectiveInrPerUsd,
}: {
  fabric: CatalogFabric;
  effectiveInrPerUsd: number;
}) {
  const maxSelectableDm = Math.min(
    B2C_MAX_CUT_DM,
    Math.max(B2C_MIN_CUT_DM, fabric.maxContinuousDm || 100)
  );
  const [lengthDm, setLengthDm] = useState<number>(
    Math.min(25, maxSelectableDm)
  );

  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);
  const { currency, lengthUnit, setCurrency, setLengthUnit } =
    usePreferencesStore();

  useEffect(() => {
    trackViewItem({
      item_id: fabric.variantId,
      item_name: fabric.title,
      item_variant: fabric.colorName,
      price: fabric.pricePerMeterInr,
      quantity: 1,
    });
  }, [fabric.variantId, fabric.title, fabric.colorName, fabric.pricePerMeterInr]);

  const existingCartCutDm = cartItems.reduce(
    (sum, item) => (item.isSwatch ? sum : sum + item.lengthDm),
    0
  );
  const combinedCutDm = existingCartCutDm + lengthDm;
  const qualifiesForVolumeDiscount = combinedCutDm >= B2C_VOLUME_TIER_DM;

  const grossLinePaise = Math.round(
    (fabric.pricePerMeterPaise * lengthDm) / 10
  );
  const discountLinePaise = qualifiesForVolumeDiscount
    ? Math.round(grossLinePaise * 0.15)
    : 0;
  const netLinePaise = grossLinePaise - discountLinePaise;

  const fmt = (paise: number) =>
    formatMoneyFromPaise(paise, currency, effectiveInrPerUsd);

  const unitRatePaise = convertRatePerMeterToUnitPaise(
    fabric.pricePerMeterPaise,
    lengthUnit
  );

  // Instant un-animated stepper adjustment (Emil Kowalski Standard #2: high-frequency steppers never animate)
  const adjustDm = (nextDm: number) => {
    setLengthDm(clampRetailCutDm(nextDm, maxSelectableDm));
  };

  const handleAddContinuousCut = () => {
    trackAddToCart({
      item_id: fabric.variantId,
      item_name: fabric.title,
      item_variant: fabric.colorName,
      item_category: fabric.categorySlug,
      price: netLinePaise / 100,
      quantity: decimetersToMeters(lengthDm),
    });

    addItem({
      id: `${fabric.id}-cut`,
      productId: fabric.id,
      variantId: fabric.variantId,
      slug: fabric.slug,
      title: fabric.title,
      colorName: fabric.colorName,
      imageUrl: fabric.heroImageUrl,
      isSwatch: false,
      rollCode: fabric.primaryBolt?.rollCode,
      dyeLot: fabric.primaryBolt?.dyeLot,
      gsm: fabric.gsm,
      widthCm: fabric.totalWidthCm,
      hsnCode: fabric.hsnCode,
      pricePerMeterPaise: fabric.pricePerMeterPaise,
      pricePerMeter: fabric.pricePerMeterInr,
      lengthDm,
      lengthMeters: decimetersToMeters(lengthDm),
      maxAvailableDm: maxSelectableDm,
    });
  };

  const swatchAlreadyInBag = cartItems.some(
    (i) => i.id === `${fabric.id}-swatch`
  );

  const handleAddSwatch = () => {
    trackAddToCart({
      item_id: `${fabric.variantId}-swatch`,
      item_name: `${fabric.title} — 10×10 cm Swatch`,
      item_variant: fabric.colorName,
      item_category: "Swatch",
      price: SWATCH_SINGLE_PAISE / 100,
      quantity: 1,
    });

    addItem({
      id: `${fabric.id}-swatch`,
      productId: fabric.id,
      variantId: fabric.variantId,
      slug: fabric.slug,
      title: `${fabric.title} (10×10 cm Swatch)`,
      colorName: fabric.colorName,
      imageUrl: fabric.heroImageUrl,
      isSwatch: true,
      gsm: fabric.gsm,
      widthCm: fabric.totalWidthCm,
      hsnCode: fabric.hsnCode,
      pricePerMeterPaise: SWATCH_SINGLE_PAISE,
      pricePerMeter: SWATCH_SINGLE_PAISE / 100,
      lengthDm: 1,
      lengthMeters: 0,
    });
  };

  const progressPct = Math.min(
    100,
    Math.round((combinedCutDm / B2C_VOLUME_TIER_DM) * 100)
  );

  return (
    <section
      aria-label="Single-bolt cut length selector"
      className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-6"
    >
      {/* Rate & Inline Unit/Currency Toggle */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#CBC4B5] pb-4">
        <div>
          <p className="font-mono text-2xl md:text-3xl font-semibold text-[#1C1A18] tabular-nums">
            {fmt(unitRatePaise)}{" "}
            <span className="text-sm font-normal text-[#544E46]">
              {formatRateUnitLabel(lengthUnit)}
            </span>
          </p>
          <p className="font-mono text-[11px] text-[#59534B] mt-0.5">
            5% Textile GST (0% Export LUT on international shipments)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex border border-[#7A7165]/60 bg-[#DDD8CD] p-0.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setLengthUnit("m")}
              className={`min-h-[34px] px-2.5 ${
                lengthUnit === "m"
                  ? "bg-[#5C4D3E] text-[#E6E2D8]"
                  : "text-[#1C1A18]"
              }`}
            >
              m
            </button>
            <button
              type="button"
              onClick={() => setLengthUnit("yd")}
              className={`min-h-[34px] px-2.5 ${
                lengthUnit === "yd"
                  ? "bg-[#5C4D3E] text-[#E6E2D8]"
                  : "text-[#1C1A18]"
              }`}
            >
              yd
            </button>
          </div>

          <div className="inline-flex border border-[#7A7165]/60 bg-[#DDD8CD] p-0.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setCurrency("INR")}
              className={`min-h-[34px] px-2.5 ${
                currency === "INR"
                  ? "bg-[#5C4D3E] text-[#E6E2D8]"
                  : "text-[#1C1A18]"
              }`}
            >
              ₹
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`min-h-[34px] px-2.5 ${
                currency === "USD"
                  ? "bg-[#5C4D3E] text-[#E6E2D8]"
                  : "text-[#1C1A18]"
              }`}
            >
              $
            </button>
          </div>
        </div>
      </div>

      {/* Live Single-Bolt & Dye-Lot Verification Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#DDD8CD] border border-[#CBC4B5] px-3.5 py-2.5 font-mono text-xs">
        <span className="inline-flex items-center gap-1.5 text-[#4A5240] font-medium">
          <Check className="w-3.5 h-3.5" />
          Bolt {fabric.primaryBolt?.rollCode || "BLT-ACTIVE"} • Lot{" "}
          {fabric.primaryBolt?.dyeLot || "DL-VERIFIED"}
        </span>
        <span className="text-[#544E46] tabular-nums">
          Max single cut:{" "}
          {formatLengthFromDm(maxSelectableDm, lengthUnit)}
        </span>
      </div>

      {/* Quick Garment Presets */}
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[#544E46]">
          Continuous Cut Length (0.5m – 19.9m in 0.1m steps)
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_PRESET_DM.filter((dm) => dm <= maxSelectableDm).map((dm) => (
            <button
              key={dm}
              type="button"
              onClick={() => adjustDm(dm)}
              className={`min-h-[40px] px-3 font-mono text-xs tabular-nums border ${
                lengthDm === dm
                  ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
                  : "bg-white text-[#1C1A18] border-[#7A7165] hover:border-[#1C1A18]"
              }`}
            >
              {formatLengthFromDm(dm, lengthUnit)}
              {dm === 100 ? " (-15%)" : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Instant Un-Animated 0.1m Precision Stepper */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Decrease cut length by 0.1 meters"
          disabled={lengthDm <= B2C_MIN_CUT_DM}
          onClick={() => adjustDm(lengthDm - 1)}
          className="min-h-[48px] min-w-[48px] border border-[#7A7165] bg-white font-mono text-lg text-[#1C1A18] hover:bg-[#DDD8CD] disabled:opacity-40"
        >
          &minus;
        </button>

        <div className="flex-1 min-h-[48px] border border-[#7A7165] bg-white flex flex-col items-center justify-center px-4">
          <span className="font-mono text-xl font-semibold text-[#1C1A18] tabular-nums">
            {formatLengthFromDm(lengthDm, lengthUnit)}
          </span>
          {lengthUnit === "yd" && (
            <span className="font-mono text-[11px] text-[#59534B] tabular-nums">
              ({decimetersToMeters(lengthDm).toFixed(1)} m canonical cut)
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label="Increase cut length by 0.1 meters"
          disabled={lengthDm >= maxSelectableDm}
          onClick={() => adjustDm(lengthDm + 1)}
          className="min-h-[48px] min-w-[48px] border border-[#7A7165] bg-white font-mono text-lg text-[#1C1A18] hover:bg-[#DDD8CD] disabled:opacity-40"
        >
          +
        </button>
      </div>

      {/* 10m+ 15% Savings Progress Bar & 20m+ Mithila Wholesale Boundary */}
      <div className="bg-[#DDD8CD] border border-[#CBC4B5] p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          {qualifiesForVolumeDiscount ? (
            <span className="text-[#4A5240] font-semibold">
              15% Retail Volume Tier Unlocked (-{fmt(discountLinePaise)})
            </span>
          ) : (
            <span className="text-[#544E46]">
              Add{" "}
              <strong className="text-[#1C1A18] tabular-nums">
                {formatLengthFromDm(
                  B2C_VOLUME_TIER_DM - combinedCutDm,
                  lengthUnit
                )}
              </strong>{" "}
              more across your bag for automatic 15% off
            </span>
          )}
          <span className="tabular-nums text-[#59534B]">{progressPct}%</span>
        </div>
        <div className="w-full h-1.5 bg-[#CBC4B5] overflow-hidden">
          <div
            className="h-full bg-[#5C4D3E] origin-left transition-transform duration-200 ease-atelier-out"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>
        <p className="text-[11px] text-[#544E46]">
          Need <strong>20.0m+</strong> sealed wholesale rolls or surplus lots?{" "}
          <a
            href="https://mithilaenterprises.co.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono underline text-[#1C1A18]"
          >
            Order at Mithila Enterprises &rarr;
          </a>
        </p>
      </div>

      {/* Primary & Secondary CTAs */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          disabled={!fabric.inStock}
          onClick={handleAddContinuousCut}
          className="w-full min-h-[52px] px-6 py-3.5 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-widest hover:bg-[#1C1A18] disabled:opacity-40 transition-colors flex items-center justify-between"
        >
          <span className="inline-flex items-center gap-2">
            <Scissors className="w-4 h-4" />
            {fabric.inStock
              ? `Cut ${formatLengthFromDm(lengthDm, lengthUnit)} from Single Bolt`
              : "Bolt Currently Depleted"}
          </span>
          <span className="tabular-nums font-semibold">
            {fmt(netLinePaise)}
          </span>
        </button>

        <button
          type="button"
          onClick={handleAddSwatch}
          className="w-full min-h-[48px] px-5 py-3 border border-[#7A7165] bg-white text-[#1C1A18] font-mono text-xs uppercase tracking-wider hover:bg-[#DDD8CD] transition-colors flex items-center justify-between"
        >
          <span className="inline-flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-[#5C4D3E]" />
            {swatchAlreadyInBag
              ? "10×10 cm Swatch in Bag"
              : "Order 10×10 cm Daylight Swatch"}
          </span>
          <span className="tabular-nums">
            {fmt(SWATCH_SINGLE_PAISE)} (5 for {fmt(SWATCH_BOX_5_PAISE)})
          </span>
        </button>

        <p className="text-[11px] text-[#59534B] leading-relaxed">
          100% of your swatch fee is credited back when you return for 2.0m or
          more. Uncut orders may be cancelled freely before physical cutting.
        </p>
      </div>
    </section>
  );
}
