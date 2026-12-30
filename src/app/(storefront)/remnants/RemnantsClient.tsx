"use client";

import Link from "next/link";
import { Check, Scissors } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { usePreferencesStore } from "@/store/preferencesStore";
import {
  formatLengthFromDm,
  formatMoneyFromPaise,
} from "@/lib/domain/orderPricing";
import type { RemnantPiece } from "@/lib/dal/catalog";

export function RemnantsClient({
  remnants,
  effectiveInrPerUsd,
}: {
  remnants: RemnantPiece[];
  effectiveInrPerUsd: number;
}) {
  const { items, addItem } = useCartStore();
  const { currency, lengthUnit } = usePreferencesStore();

  const fmt = (paise: number) =>
    formatMoneyFromPaise(paise, currency, effectiveInrPerUsd);

  const handleAddRemnant = (piece: RemnantPiece) => {
    addItem({
      id: `remnant-${piece.boltId}`,
      productId: piece.fabric.id,
      variantId: piece.fabric.variantId,
      slug: piece.fabric.slug,
      title: `${piece.fabric.title} (Whole Remnant)`,
      colorName: piece.fabric.colorName,
      imageUrl: piece.fabric.heroImageUrl,
      isSwatch: false,
      isRemnant: true,
      remnantDiscountPct: piece.discountPct,
      boltId: piece.boltId,
      rollCode: piece.rollCode,
      dyeLot: piece.dyeLot,
      gsm: piece.fabric.gsm,
      widthCm: piece.fabric.totalWidthCm,
      hsnCode: piece.fabric.hsnCode,
      pricePerMeterPaise: piece.fabric.pricePerMeterPaise,
      pricePerMeter: piece.fabric.pricePerMeterInr,
      lengthDm: piece.lengthDm,
      lengthMeters: piece.lengthMeters,
      maxAvailableDm: piece.lengthDm,
    });
  };

  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-12 md:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <header className="max-w-3xl space-y-3 border-b border-[#CBC4B5] pb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Zero-Waste End-of-Bolt Pieces (&lt; 0.8m) • 25%–35% Off
          </p>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight leading-[1.1]">
            End-of-Bolt Studio Remnants
          </h1>
          <p className="text-base text-[#544E46] leading-relaxed">
            Whenever an active bolt on our Okhla cutting table drops below 0.8
            meters, our ledger automatically retires it from continuous yardage
            and lists the exact remaining cut here as one discounted whole piece—ideal
            for collar/cuff contrast facings, saree blouses, pocket bags,
            children&apos;s wear, and luxury accessories.
          </p>
        </header>

        {remnants.length === 0 ? (
          <div className="bg-[#EAE6DD] border border-[#CBC4B5] p-12 text-center space-y-4">
            <h2 className="font-serif text-2xl">
              All end-of-bolt remnants have been claimed today.
            </h2>
            <p className="text-sm text-[#544E46]">
              New remnants appear automatically as master bolts finish on our
              cutting table.
            </p>
            <Link
              href="/fabrics"
              className="min-h-[44px] px-6 py-3 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-wider inline-flex items-center"
            >
              Browse Continuous Bolts (0.5m+)
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {remnants.map((piece) => {
              const inBag = items.some(
                (i) => i.id === `remnant-${piece.boltId}`
              );
              return (
                <article
                  key={piece.boltId}
                  className="bg-[#EAE6DD] border border-[#CBC4B5] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#DDD8CD] relative overflow-hidden border-b border-[#CBC4B5]">
                      { }
                      <img
                        src={piece.fabric.heroImageUrl}
                        alt={piece.fabric.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-[11px] uppercase tracking-wider">
                        -{piece.discountPct}% Whole Piece
                      </span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#59534B] tabular-nums">
                        <span>Roll {piece.rollCode}</span>
                        <span>Lot {piece.dyeLot}</span>
                      </div>
                      <h2 className="font-serif text-xl text-[#1C1A18]">
                        <Link
                          href={`/fabrics/${piece.fabric.slug}`}
                          className="hover:underline"
                        >
                          {piece.fabric.title}
                        </Link>
                      </h2>
                      <p className="font-mono text-xs text-[#544E46] tabular-nums">
                        {piece.fabric.compositionSummary} • {piece.fabric.gsm}{" "}
                        GSM • {piece.fabric.usableWidthCm} cm usable panna
                      </p>
                      <p className="font-mono text-xs text-[#4A5240] font-medium tabular-nums">
                        Fixed Length:{" "}
                        {formatLengthFromDm(piece.lengthDm, lengthUnit)} (sold
                        as one uncut piece)
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#CBC4B5] flex items-center justify-between gap-3">
                    <div className="font-mono tabular-nums">
                      <span className="text-sm font-semibold text-[#1C1A18]">
                        {fmt(piece.discountedPaise)}
                      </span>{" "}
                      <span className="text-xs line-through text-[#59534B]">
                        {fmt(piece.originalPaise)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddRemnant(piece)}
                      className={`min-h-[42px] px-4 py-2 font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors ${
                        inBag
                          ? "bg-[#D9D2C4] text-[#4A5240] border border-[#4A5240]"
                          : "bg-[#5C4D3E] text-[#E6E2D8] hover:bg-[#1C1A18]"
                      }`}
                    >
                      {inBag ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Claimed
                        </>
                      ) : (
                        <>
                          <Scissors className="w-3.5 h-3.5" /> Claim Piece
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
