"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, SlidersHorizontal, X } from "lucide-react";
import { usePreferencesStore } from "@/store/preferencesStore";
import { useScrollLock } from "@/components/providers/SmoothScrollProvider";
import {
  convertRatePerMeterToUnitPaise,
  formatLengthFromDm,
  formatMoneyFromPaise,
  formatRateUnitLabel,
} from "@/lib/domain/orderPricing";
import type { CatalogFabric } from "@/lib/dal/catalog";

interface CatalogClientProps {
  initialProducts: CatalogFabric[];
  initialQuery?: string;
  lockedCategorySlug?: string;
}

const FIBER_CLASS_LABELS: Record<string, string> = {
  all: "All Fiber Classes",
  natural_plant: "Natural Plant (Linen / Cotton)",
  natural_protein: "Natural Protein (Merino / Silk)",
  regenerated_cellulosic: "Cellulosic (Viscose / Modal)",
  synthetic_blend: "Performance Micro-Denier",
};

export function CatalogClient({
  initialProducts,
  initialQuery = "",
  lockedCategorySlug,
}: CatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    lockedCategorySlug || "all"
  );
  const [selectedFiberClass, setSelectedFiberClass] = useState<string>("all");
  const [gsmBand, setGsmBand] = useState<
    "all" | "light" | "mid" | "heavy"
  >("all");
  const [minUsableWidth, setMinUsableWidth] = useState<number>(0);
  const [selectedColorFamily, setSelectedColorFamily] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "featured" | "price_asc" | "price_desc" | "gsm_asc" | "gsm_desc"
  >("featured");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useScrollLock(isMobileFilterOpen);

  useEffect(() => {
    if (!isMobileFilterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileFilterOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobileFilterOpen]);

  const currency = usePreferencesStore((s) => s.currency);
  const lengthUnit = usePreferencesStore((s) => s.lengthUnit);
  const effectiveInrPerUsd = usePreferencesStore((s) => s.effectiveInrPerUsd);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    for (const p of initialProducts) set.add(p.categorySlug);
    return Array.from(set).sort();
  }, [initialProducts]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    for (const p of initialProducts) {
      if (p.colorFamily) set.add(p.colorFamily);
    }
    return Array.from(set).sort();
  }, [initialProducts]);

  const syncUrlParam = (key: string, value: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (!value || value === "all" || value === "0") {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
    window.history.replaceState(null, "", url.toString());
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    if (!lockedCategorySlug) setSelectedCategory("all");
    setSelectedFiberClass("all");
    setGsmBand("all");
    setMinUsableWidth(0);
    setSelectedColorFamily("all");
    setSortBy("featured");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.search = "";
      window.history.replaceState(null, "", url.toString());
    }
  };

  const filteredProducts = useMemo(() => {
    const list = initialProducts.filter((p) => {
      if (
        selectedCategory !== "all" &&
        p.categorySlug.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedFiberClass !== "all" &&
        p.fiberClass !== selectedFiberClass
      ) {
        return false;
      }
      if (gsmBand === "light" && p.gsm > 165) return false;
      if (gsmBand === "mid" && (p.gsm <= 165 || p.gsm > 265)) return false;
      if (gsmBand === "heavy" && p.gsm <= 265) return false;
      if (minUsableWidth > 0 && p.usableWidthCm < minUsableWidth) return false;
      if (
        selectedColorFamily !== "all" &&
        p.colorFamily.toLowerCase() !== selectedColorFamily.toLowerCase()
      ) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${p.title} ${p.compositionSummary} ${p.weave} ${p.categorySlug} ${p.colorFamily} ${p.origin} ${p.gsm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price_asc":
        sorted.sort((a, b) => a.pricePerMeterPaise - b.pricePerMeterPaise);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.pricePerMeterPaise - a.pricePerMeterPaise);
        break;
      case "gsm_asc":
        sorted.sort((a, b) => a.gsm - b.gsm);
        break;
      case "gsm_desc":
        sorted.sort((a, b) => b.gsm - a.gsm);
        break;
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return sorted;
  }, [
    initialProducts,
    selectedCategory,
    selectedFiberClass,
    gsmBand,
    minUsableWidth,
    selectedColorFamily,
    searchQuery,
    sortBy,
  ]);

  const filterControls = (
    <div className="space-y-6">
      {/* Keyword Filter */}
      <div className="space-y-2">
        <label
          htmlFor="catalog-filter-q"
          className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#544E46]"
        >
          Keyword / Fiber / Weave
        </label>
        <input
          id="catalog-filter-q"
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            syncUrlParam("q", e.target.value);
          }}
          placeholder="e.g. linen, herringbone, 185..."
          className="luxury-input text-sm"
        />
      </div>

      {/* Category Filter (unless locked on /category/[slug]) */}
      {!lockedCategorySlug && availableCategories.length > 1 && (
        <div className="space-y-2">
          <label
            htmlFor="catalog-filter-category"
            className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#544E46]"
          >
            Textile Discipline
          </label>
          <select
            id="catalog-filter-category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              syncUrlParam("category", e.target.value);
            }}
            className="luxury-input text-sm capitalize"
          >
            <option value="all">All Stocked Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Fiber Class */}
      <div className="space-y-2">
        <label
          htmlFor="catalog-filter-fiber"
          className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#544E46]"
        >
          Fiber Origin Class
        </label>
        <select
          id="catalog-filter-fiber"
          value={selectedFiberClass}
          onChange={(e) => {
            setSelectedFiberClass(e.target.value);
            syncUrlParam("fiber", e.target.value);
          }}
          className="luxury-input text-sm"
        >
          {Object.entries(FIBER_CLASS_LABELS).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* GSM Weight Band */}
      <div className="space-y-2">
        <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#544E46]">
          Fabric Weight (GSM)
        </span>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: "all", label: "All Weights" },
              { id: "light", label: "≤ 165 Shirting" },
              { id: "mid", label: "166–265 Suiting" },
              { id: "heavy", label: "266+ Coating" },
            ] as const
          ).map((band) => (
            <button
              key={band.id}
              type="button"
              aria-pressed={gsmBand === band.id}
              onClick={() => {
                setGsmBand(band.id);
                syncUrlParam("gsm", band.id);
              }}
              className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border font-mono text-[11px] tabular-nums transition-colors duration-150 ${
                gsmBand === band.id
                  ? "bg-pine text-[#EAE6DD] border-pine font-medium"
                  : "bg-[#EAE6DD] text-[#1C1A18] border-[#7A7165] hover:bg-[#DDD8CD]"
              }`}
            >
              {band.label}
            </button>
          ))}
        </div>
      </div>

      {/* Minimum Usable Width */}
      <div className="space-y-2">
        <label
          htmlFor="catalog-filter-width"
          className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#544E46]"
        >
          Minimum Usable Panna Width
        </label>
        <select
          id="catalog-filter-width"
          value={minUsableWidth}
          onChange={(e) => {
            const v = Number(e.target.value);
            setMinUsableWidth(v);
            syncUrlParam("minWidth", String(v));
          }}
          className="luxury-input text-sm font-mono tabular-nums"
        >
          <option value={0}>Any Usable Width</option>
          <option value={135}>≥ 135 cm (53 in+)</option>
          <option value={142}>≥ 142 cm (56 in+)</option>
          <option value={148}>≥ 148 cm (58 in+ Full Suiting)</option>
        </select>
      </div>

      {/* Color Family */}
      {availableColors.length > 1 && (
        <div className="space-y-2">
          <label
            htmlFor="catalog-filter-color"
            className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#544E46]"
          >
            Shade / Color Family
          </label>
          <select
            id="catalog-filter-color"
            value={selectedColorFamily}
            onChange={(e) => {
              setSelectedColorFamily(e.target.value);
              syncUrlParam("color", e.target.value);
            }}
            className="luxury-input text-sm"
          >
            <option value="all">All Shades</option>
            {availableColors.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>
      )}

      <button
        type="button"
        onClick={resetAllFilters}
        className="w-full min-h-[42px] rounded-lg border border-[#7A7165] font-mono text-xs uppercase tracking-wider text-[#544E46] hover:text-[#1C1A18] hover:bg-[#DDD8CD] transition-colors"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Toolbar: Count, Mobile Filter Trigger & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBC4B5]">
        <p className="font-mono text-xs text-[#544E46] tabular-nums">
          Showing <strong className="text-[#1C1A18]">{filteredProducts.length}</strong>{" "}
          of {initialProducts.length} certified single-bolt cloths
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-[#EAE6DD] border border-[#7A7165] font-mono text-xs uppercase tracking-wider text-[#1C1A18]"
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort-select"
              className="font-mono text-xs text-[#59534B] hidden sm:inline"
            >
              Sort:
            </label>
            <select
              id="catalog-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-h-[44px] rounded-lg bg-[#EAE6DD] border border-[#7A7165] px-3 font-mono text-xs text-[#1C1A18]"
            >
              <option value="featured">Studio Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="gsm_asc">GSM: Light to Heavy</option>
              <option value="gsm_desc">GSM: Heavy to Light</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden flex justify-end">
          <div
            onClick={() => setIsMobileFilterOpen(false)}
            className="fixed inset-0 bg-[#1C1A18]/50"
          />
          <div
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Filter fabrics"
            className="relative z-10 w-full max-w-sm h-[100dvh] bg-[#EAE6DD] border-l border-[#ACA392] p-6 overflow-y-auto flex flex-col justify-between gap-6"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#CBC4B5]">
                <h2 className="font-serif text-2xl text-[#1C1A18]">
                  Filter Bolts
                </h2>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full hover:bg-[#DDD8CD]"
                >
                  <X size={20} />
                </button>
              </div>
              {filterControls}
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(false)}
              className="luxury-button w-full font-mono text-xs uppercase tracking-wider"
            >
              Show {filteredProducts.length} Matching Bolts
            </button>
          </div>
        </div>
      )}

      {/* Main Split Grid */}
      <div className="flex flex-col lg:flex-row gap-10">
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-[130px] rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-6">
            <h2 className="font-serif text-xl text-[#1C1A18] pb-4 mb-5 border-b border-[#CBC4B5]">
              Specification Filters
            </h2>
            {filterControls}
          </div>
        </aside>

        <div className="flex-1">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-14 text-center space-y-4">
              <h3 className="font-serif text-2xl text-[#1C1A18]">
                No open bolts match your current filter combination.
              </h3>
              <p className="font-sans text-sm text-[#544E46] max-w-md mx-auto">
                Reset filters to view all active single-dye-lot rolls, or
                contact our Okhla cutting desk for custom mill sourcing.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="luxury-button text-xs font-mono uppercase tracking-[0.14em]"
              >
                Show All Open Bolts
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product, index) => {
                const unitPaise = convertRatePerMeterToUnitPaise(
                  product.pricePerMeterPaise,
                  lengthUnit
                );
                return (
                  <Link
                    key={product.id}
                    href={`/fabrics/${product.slug}`}
                    className="group rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-3.5 flex flex-col justify-between hover-lift"
                  >
                    <div>
                      <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#DDD8CD] border border-[#CBC4B5] relative mb-4">
                        <img
                          src={product.heroImageUrl}
                          alt={`${product.title} — ${product.compositionSummary}`}
                          loading={index < 3 ? "eager" : "lazy"}
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03]"
                        />
                        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#EAE6DD]/95 border border-[#CBC4B5] font-mono text-[11px] uppercase tracking-[0.06em] text-[#1C1A18] tabular-nums">
                          {product.gsm} GSM • {product.usableWidthCm} cm usable
                        </div>
                        {product.primaryBolt && (
                          <div className="absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#1C1A18]/85 text-[#E6E2D8] font-mono text-[11px] flex items-center justify-between tabular-nums">
                            <span>{product.primaryBolt.rollCode}</span>
                            <span>
                              Up to{" "}
                              {formatLengthFromDm(
                                product.maxContinuousDm,
                                lengthUnit
                              )}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 px-0.5">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-serif text-xl text-[#1C1A18] group-hover:text-pine transition-colors leading-snug">
                            {product.title}
                          </h2>
                          <span className="font-mono text-sm font-medium text-pine tabular-nums shrink-0">
                            {formatMoneyFromPaise(
                              unitPaise,
                              currency,
                              effectiveInrPerUsd
                            )}
                            <span className="text-[11px] text-[#59534B]">
                              {" "}
                              {formatRateUnitLabel(lengthUnit)}
                            </span>
                          </span>
                        </div>

                        <p className="font-mono text-[11px] text-[#544E46]">
                          {product.compositionSummary} • {product.weave}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#CBC4B5] px-0.5 flex items-center justify-between font-mono text-[11px] text-[#59534B]">
                      <span>{product.colorFamily}</span>
                      <span className="text-pine font-medium inline-flex items-center gap-1">
                        Cut from 0.5m <ArrowUpRight size={13} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
