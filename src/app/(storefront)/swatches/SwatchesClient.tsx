"use client";

import Link from "next/link";
import { Check, Layers } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { usePreferencesStore } from "@/store/preferencesStore";
import {
  formatMoneyFromPaise,
  SWATCH_BOX_5_PAISE,
  SWATCH_SINGLE_PAISE,
} from "@/lib/domain/orderPricing";
import type { CatalogFabric } from "@/lib/dal/catalog";

export function SwatchesClient({
  fabrics,
  effectiveInrPerUsd,
}: {
  fabrics: CatalogFabric[];
  effectiveInrPerUsd: number;
}) {
  const { items, addItem, openCart } = useCartStore();
  const { currency } = usePreferencesStore();

  const fmt = (paise: number) =>
    formatMoneyFromPaise(paise, currency, effectiveInrPerUsd);

  const swatchItemsInBag = items.filter((i) => i.isSwatch);

  const handleAddSwatch = (fabric: CatalogFabric) => {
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

  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-12 md:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto space-y-12">
        {/* Hero */}
        <header className="max-w-3xl space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Daylight Feel-First Sampling • 100% Credited on &ge; 2.0m Orders
          </p>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight leading-[1.1]">
            Touch the weave in natural light before committing to a bolt cut.
          </h1>
          <p className="text-base text-[#544E46] leading-relaxed">
            Order individual 10×10 cm pinked swatches at{" "}
            <strong className="font-mono tabular-nums">
              {fmt(SWATCH_SINGLE_PAISE)}
            </strong>{" "}
            each, or bundle any five swatches for{" "}
            <strong className="font-mono tabular-nums">
              {fmt(SWATCH_BOX_5_PAISE)}
            </strong>
            . When you return for 2.0 meters or more of continuous yardage, 100%
            of your swatch fee is credited back to your order.
          </p>
        </header>

        {/* 3-Step Honest Economics Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 border border-[#CBC4B5] bg-[#EAE6DD] divide-y md:divide-y-0 md:divide-x divide-[#CBC4B5]">
          <div className="p-6 space-y-2">
            <span className="font-mono text-xs text-[#59534B]">01 / SELECT</span>
            <h2 className="font-serif text-xl">Curate 1 to 5 Swatches</h2>
            <p className="text-xs text-[#544E46] leading-relaxed">
              Each 10×10 cm specimen arrives labeled with exact fiber %,
              measured GSM, usable panna width, active dye-lot code, and needle
              pairing.
            </p>
          </div>
          <div className="p-6 space-y-2">
            <span className="font-mono text-xs text-[#59534B]">02 / TEST</span>
            <h2 className="font-serif text-xl">Check Hand, Bias &amp; Shade</h2>
            <p className="text-xs text-[#544E46] leading-relaxed">
              Hold the cloth against window daylight, test bias recovery, and
              verify lining opacity alongside your pattern pieces.
            </p>
          </div>
          <div className="p-6 space-y-2">
            <span className="font-mono text-xs text-[#59534B]">03 / REDEEM</span>
            <h2 className="font-serif text-xl">100% Fee Credited on 2.0m+</h2>
            <p className="text-xs text-[#544E46] leading-relaxed">
              Every paid swatch order mints a 100% credit in your Swatch Wallet
              (plus a guest voucher code) redeemable on orders &ge; 2.0m. Need
              20m+ wholesale rolls?{" "}
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#1C1A18]"
              >
                Visit Mithila Enterprises &rarr;
              </a>
            </p>
          </div>
        </section>

        {/* Live Tray Bar */}
        <div className="bg-[#1C1A18] text-[#E6E2D8] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-wider text-[#CBC4B5]">
              5-Swatch Portfolio Bundle ({fmt(SWATCH_BOX_5_PAISE)})
            </p>
            <p className="font-serif text-xl">
              {swatchItemsInBag.length} swatch
              {swatchItemsInBag.length === 1 ? "" : "es"} currently in your
              cutting tray
            </p>
          </div>
          <button
            type="button"
            onClick={openCart}
            className="min-h-[44px] px-5 py-2.5 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-wider hover:bg-[#1C1A18] transition-colors"
          >
            Review Swatch Tray &amp; Checkout
          </button>
        </div>

        {/* Live Stocked Swatch Grid (Zero Fake IDs, Zero Statutory GI Misnomers) */}
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-[#CBC4B5] pb-3">
            <h2 className="font-serif text-2xl md:text-3xl">
              Available Daylight Swatches ({fabrics.length} Active Bolts)
            </h2>
            <Link
              href="/fabrics"
              className="font-mono text-xs uppercase tracking-wider underline text-[#5C4D3E]"
            >
              Browse Full Yardage &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {fabrics.map((fabric) => {
              const inBag = items.some((i) => i.id === `${fabric.id}-swatch`);
              return (
                <article
                  key={fabric.id}
                  className="bg-[#EAE6DD] border border-[#CBC4B5] flex flex-col justify-between"
                >
                  <div>
                    <Link
                      href={`/fabrics/${fabric.slug}`}
                      className="block aspect-[4/3] bg-[#DDD8CD] overflow-hidden border-b border-[#CBC4B5]"
                    >
                      { }
                      <img
                        src={fabric.heroImageUrl}
                        alt={fabric.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#59534B]">
                        <span className="uppercase">{fabric.categorySlug}</span>
                        <span className="tabular-nums">
                          {fabric.gsm} GSM • {fabric.usableWidthCm} cm usable
                        </span>
                      </div>
                      <h3 className="font-serif text-xl text-[#1C1A18]">
                        <Link
                          href={`/fabrics/${fabric.slug}`}
                          className="hover:underline"
                        >
                          {fabric.title}
                        </Link>
                      </h3>
                      <p className="font-mono text-xs text-[#544E46]">
                        {fabric.compositionSummary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#CBC4B5] flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {fmt(SWATCH_SINGLE_PAISE)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddSwatch(fabric)}
                      className={`min-h-[42px] px-4 py-2 font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors ${
                        inBag
                          ? "bg-[#D9D2C4] text-[#4A5240] border border-[#4A5240]"
                          : "bg-[#5C4D3E] text-[#E6E2D8] hover:bg-[#1C1A18]"
                      }`}
                    >
                      {inBag ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Added
                        </>
                      ) : (
                        <>
                          <Layers className="w-3.5 h-3.5" /> + Swatch
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
