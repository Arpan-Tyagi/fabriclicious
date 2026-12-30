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
    <div className="min-h-screen bg-[#F7F5F0] text-[#1F1D1A] py-12 md:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <header className="max-w-3xl space-y-3 border-b border-[#DFDAD0] pb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#69645B]">
            Zero-Waste End-of-Bolt Pieces (&lt; 0.8m) • 25%–35% Off
          </p>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight leading-[1.1]">
            End-of-Bolt Studio Remnants
          </h1>
          <p className="text-base text-[#524E47] leading-relaxed">
            Whenever an active bolt on our Okhla cutting table drops below 0.8
            meters, our ledger automatically retires it from continuous yardage
            and lists the exact remaining cut here as one discounted whole piece—ideal
            for collar/cuff contrast facings, saree blouses, pocket bags,
            children&apos;s wear, and luxury accessories.
          </p>
        </header>

        {remnants.length === 0 ? (
          <div className="bg-[#FCFAF6] border border-[#DFDAD0] p-12 text-center space-y-4">
            <h2 className="font-serif text-2xl">
              All end-of-bolt remnants have been claimed today.
            </h2>
            <p className="text-sm text-[#524E47]">
              New remnants appear automatically as master bolts finish on our
              cutting table.
            </p>
            <Link
              href="/fabrics"
              className="min-h-[44px] px-6 py-3 bg-[#2D4239] text-[#F7F5F0] font-mono text-xs uppercase tracking-wider inline-flex items-center"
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
                  className="bg-[#FCFAF6] border border-[#DFDAD0] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#EFECE4] relative overflow-hidden border-b border-[#DFDAD0]">
                      { }
                      <img
                        src={piece.fabric.heroImageUrl}
                        alt={piece.fabric.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#2D4239] text-[#F7F5F0] font-mono text-[11px] uppercase tracking-wider">
                        -{piece.discountPct}% Whole Piece
                      </span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#69645B] tabular-nums">
                        <span>Roll {piece.rollCode}</span>
                        <span>Lot {piece.dyeLot}</span>
                      </div>
                      <h2 className="font-serif text-xl text-[#1F1D1A]">
                        <Link
                          href={`/fabrics/${piece.fabric.slug}`}
                          className="hover:underline"
                        >
                          {piece.fabric.title}
                        </Link>
                      </h2>
                      <p className="font-mono text-xs text-[#524E47] tabular-nums">
                        {piece.fabric.compositionSummary} • {piece.fabric.gsm}{" "}
                        GSM • {piece.fabric.usableWidthCm} cm usable panna
                      </p>
                      <p className="font-mono text-xs text-[#2C5A43] font-medium tabular-nums">
                        Fixed Length:{" "}
                        {formatLengthFromDm(piece.lengthDm, lengthUnit)} (sold
                        as one uncut piece)
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#DFDAD0] flex items-center justify-between gap-3">
                    <div className="font-mono tabular-nums">
                      <span className="text-sm font-semibold text-[#1F1D1A]">
                        {fmt(piece.discountedPaise)}
                      </span>{" "}
                      <span className="text-xs line-through text-[#69645B]">
                        {fmt(piece.originalPaise)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddRemnant(piece)}
                      className={`min-h-[42px] px-4 py-2 font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors ${
                        inBag
                          ? "bg-[#E5ECE8] text-[#2C5A43] border border-[#2C5A43]"
                          : "bg-[#2D4239] text-[#F7F5F0] hover:bg-[#21322B]"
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
