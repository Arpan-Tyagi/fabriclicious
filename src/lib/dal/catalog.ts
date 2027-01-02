import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import {
  B2C_MAX_CUT_DM,
  DEFAULT_USD_INR_EFFECTIVE_RATE,
  decimetersToMeters,
} from "@/lib/domain/orderPricing";
import { createPublicClient } from "@/lib/supabase/public";
import { CATEGORY_EDITORIAL } from "@/data/categoryEditorial";

export interface CompositionPart {
  fiber: string;
  percent: number;
}

export interface BoltSummary {
  id: string;
  rollCode: string;
  dyeLot: string;
  shadeBand: string;
  channelPool: string;
  initialDm: number;
  remainingDm: number;
  remnantDiscountPct: number;
  sellAsWholePieceOnly: boolean;
  status: string;
}

export interface CatalogFabric {
  id: string;
  variantId: string;
  sku: string;
  slug: string;
  categorySlug: string;
  title: string;
  description: string;
  weave: string;
  gsm: number;
  totalWidthCm: number;
  usableWidthCm: number;
  shrinkagePct: string;
  stretch: string;
  origin: string;
  fiberClass: string;
  composition: CompositionPart[];
  compositionSummary: string;
  opacity: string;
  careInstructions: string;
  hsnCode: string;
  colorFamily: string;
  colorName: string;
  pricePerMeterPaise: number;
  pricePerMeterInr: number;
  heroImageUrl: string;
  macroWeaveUrl: string;
  drapeImageUrl: string;
  lifestyleImageUrl: string | null;
  secondaryLifestyleImageUrl: string | null;
  tertiaryLifestyleImageUrl: string | null;
  drapeVideoUrl: string | null;
  bestSuitedFor: string[];
  isFeatured: boolean;
  activeBolts: BoltSummary[];
  primaryBolt: BoltSummary | null;
  maxContinuousDm: number; // Best single unbroken bolt availability capped at 199 dm for retail selector
  rawMaxBoltDm: number;
  totalOpenMeters: number;
  inStock: boolean;
}

export interface RemnantPiece {
  boltId: string;
  rollCode: string;
  dyeLot: string;
  lengthDm: number;
  lengthMeters: number;
  discountPct: number;
  originalPaise: number;
  discountedPaise: number;
  fabric: CatalogFabric;
}

export interface ActiveCategorySummary {
  slug: string;
  label: string;
  title: string;
  subtitle: string;
  gsmRange: string;
  description: string;
  usage: string;
  heroImage: string;
  activeProductCount: number;
  activeBoltCount: number;
}

export interface CatalogFilterInput {
  categorySlug?: string;
  query?: string;
  fiberClass?: string;
  minGsm?: number;
  maxGsm?: number;
  minUsableWidthCm?: number;
  colorFamily?: string;
  maxPriceInr?: number;
  inStockOnly?: boolean;
  sort?: "featured" | "price_asc" | "price_desc" | "gsm_asc" | "gsm_desc";
}

function formatCompositionSummary(parts: CompositionPart[]): string {
  if (!parts || parts.length === 0) return "Composition Verified on Mill Sheet";
  return parts.map((p) => `${p.percent}% ${p.fiber}`).join(" / ");
}

function mapProductRowToCatalogFabric(row: Record<string, unknown>): CatalogFabric {
  const variants = Array.isArray(row.product_variants)
    ? (row.product_variants as Array<Record<string, unknown>>)
    : [];
  const firstVar = variants[0] || {};
  const boltsRaw = Array.isArray(row.fabric_bolts)
    ? (row.fabric_bolts as Array<Record<string, unknown>>)
    : [];

  const bolts: BoltSummary[] = boltsRaw.map((b) => ({
    id: String(b.id),
    rollCode: String(b.roll_code || "BLT-STD"),
    dyeLot: String(b.dye_lot || "DL-MASTER"),
    shadeBand: String(b.shade_band || "A1-MASTER"),
    channelPool: String(b.channel_pool || "B2C_OPEN_BOLT"),
    initialDm: Number(b.initial_dm || 200),
    remainingDm: Number(b.remaining_dm || 0),
    remnantDiscountPct: Number(b.remnant_discount_pct || 25),
    sellAsWholePieceOnly: Boolean(b.sell_as_whole_piece_only),
    status: String(b.status || "ACTIVE"),
  }));

  const openBolts = bolts
    .filter(
      (b) =>
        b.channelPool === "B2C_OPEN_BOLT" &&
        b.status === "ACTIVE" &&
        b.remainingDm >= 5
    )
    .sort((a, b) => b.remainingDm - a.remainingDm);

  const rawMaxBoltDm = openBolts[0]?.remainingDm || 0;
  const maxContinuousDm = Math.min(B2C_MAX_CUT_DM, rawMaxBoltDm);
  const totalOpenDm = openBolts.reduce((s, b) => s + b.remainingDm, 0);

  const fallbackVarPricePaise = firstVar.price
    ? Math.round(Number(firstVar.price) * 100)
    : 85000;
  const pricePerMeterPaise = row.price_paise
    ? Number(row.price_paise)
    : fallbackVarPricePaise;

  const rawComp = Array.isArray(row.composition) && row.composition.length > 0
    ? (row.composition as Array<{ fiber?: string; percent?: number }>)
    : [{ fiber: "Woven Apparel Cloth", percent: 100 }];
  const composition: CompositionPart[] = rawComp.map((c) => ({
    fiber: String(c.fiber || "Cotton"),
    percent: Number(c.percent || 100),
  }));

  const varImages = Array.isArray(firstVar.images)
    ? (firstVar.images as string[])
    : [];
  const heroImageUrl = String(
    row.hero_image_url || varImages[0] || "/placeholder-fabric.webp"
  );
  const macroWeaveUrl = String(row.macro_weave_url || heroImageUrl);
  const drapeImageUrl = String(
    row.drape_image_url || varImages[1] || heroImageUrl
  );
  const lifestyleImageUrl =
    varImages.length >= 4 && varImages[3] ? String(varImages[3]) : null;
  const secondaryLifestyleImageUrl =
    varImages.length >= 5 && varImages[4] ? String(varImages[4]) : null;
  const tertiaryLifestyleImageUrl =
    varImages.length >= 6 && varImages[5] ? String(varImages[5]) : null;

  return {
    id: String(row.id),
    variantId: String(firstVar.id || row.id),
    sku: String(firstVar.sku || `FAB-${String(row.slug || "").slice(0, 8).toUpperCase()}`),
    slug: String(row.slug),
    categorySlug: String(row.category_slug || "cotton"),
    title: String(row.title),
    description: String(row.description || ""),
    weave: String(row.weave || "Balanced Plain Weave"),
    gsm: Number(row.gsm || 180),
    totalWidthCm: Number(row.total_width_cm || 148),
    usableWidthCm: Number(row.usable_width_cm || 142),
    shrinkagePct: String(row.shrinkage_pct || "2–3% cold wash relaxation"),
    stretch: String(row.stretch || "0% Mechanical Stretch"),
    origin: String(row.origin || "Mithila Partner Mill, India"),
    fiberClass: String(row.fiber_class || "natural_plant"),
    composition,
    compositionSummary: formatCompositionSummary(composition),
    opacity: String(row.opacity || "Opaque"),
    careInstructions: String(
      row.care_instructions || "Cold gentle wash, line dry in shade, steam press"
    ),
    hsnCode: String(row.hsn_code || "52081200"),
    colorFamily: String(row.color_family || "Ecru & Undyed"),
    colorName: String(firstVar.color || row.color_family || "Natural"),
    pricePerMeterPaise,
    pricePerMeterInr: pricePerMeterPaise / 100,
    heroImageUrl,
    macroWeaveUrl,
    drapeImageUrl,
    lifestyleImageUrl,
    secondaryLifestyleImageUrl,
    tertiaryLifestyleImageUrl,
    drapeVideoUrl: row.drape_video_url ? String(row.drape_video_url) : null,
    bestSuitedFor: Array.isArray(row.best_suited_for)
      ? (row.best_suited_for as string[])
      : ["Tailored shirts", "Dresses", "Kurtas"],
    isFeatured: Boolean(row.is_featured),
    activeBolts: openBolts,
    primaryBolt: openBolts[0] || null,
    maxContinuousDm,
    rawMaxBoltDm,
    totalOpenMeters: decimetersToMeters(totalOpenDm),
    inStock: maxContinuousDm >= 5,
  };
}

const fetchAllActiveProductsCached = cache(
  async (): Promise<{
    fabrics: CatalogFabric[];
    remnants: RemnantPiece[];
  }> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        product_variants(*),
        fabric_bolts(*)
      `
      )
      .eq("status", "active")
      .eq("compliance_gate_passed", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data) {
      console.error("[catalog] Supabase products query failed:", error?.message || "no data");
      return { fabrics: [], remnants: [] };
    }

    const fabrics: CatalogFabric[] = [];
    const remnants: RemnantPiece[] = [];

    for (const row of data as Array<Record<string, unknown>>) {
      const mapped = mapProductRowToCatalogFabric(row);
      fabrics.push(mapped);

      const boltsRaw = Array.isArray(row.fabric_bolts)
        ? (row.fabric_bolts as Array<Record<string, unknown>>)
        : [];
      for (const b of boltsRaw) {
        if (
          b.channel_pool === "B2C_REMNANT" &&
          b.status === "REMNANT_LISTED" &&
          Number(b.remaining_dm || 0) >= 1
        ) {
          const dm = Number(b.remaining_dm);
          const discountPct = Number(b.remnant_discount_pct || 25);
          const originalPaise = Math.round(
            (mapped.pricePerMeterPaise * dm) / 10
          );
          const discountedPaise = Math.round(
            (originalPaise * (100 - discountPct)) / 100
          );
          remnants.push({
            boltId: String(b.id),
            rollCode: String(b.roll_code),
            dyeLot: String(b.dye_lot),
            lengthDm: dm,
            lengthMeters: decimetersToMeters(dm),
            discountPct,
            originalPaise,
            discountedPaise,
            fabric: mapped,
          });
        }
      }
    }

    return { fabrics, remnants };
  }
);

export const getEffectiveUsdInrRate = unstable_cache(
  async (): Promise<number> => {
    try {
      const supabase = createPublicClient();
      const { data } = await supabase
        .from("fx_rates")
        .select("inr_per_unit, intl_checkout_buffer_bps")
        .eq("currency", "USD")
        .maybeSingle();

      if (!data) return DEFAULT_USD_INR_EFFECTIVE_RATE;
      const mid = Number(data.inr_per_unit);
      const bps = Number(data.intl_checkout_buffer_bps || 250);
      return Number((mid * (1 + bps / 10000)).toFixed(4));
    } catch {
      return DEFAULT_USD_INR_EFFECTIVE_RATE;
    }
  },
  ["fx-usd-effective-rate-v2"],
  { revalidate: 3600, tags: ["fx-rates"] }
);

export async function listPublishedFabrics(
  filters: CatalogFilterInput = {}
): Promise<CatalogFabric[]> {
  const { fabrics } = await fetchAllActiveProductsCached();

  let filtered = fabrics.filter((f) => {
    if (filters.inStockOnly !== false && !f.inStock) return false;
    if (
      filters.categorySlug &&
      filters.categorySlug !== "all" &&
      f.categorySlug !== filters.categorySlug
    ) {
      return false;
    }
    if (filters.fiberClass && filters.fiberClass !== "all") {
      if (f.fiberClass !== filters.fiberClass) return false;
    }
    if (filters.minGsm !== undefined && f.gsm < filters.minGsm) return false;
    if (filters.maxGsm !== undefined && f.gsm > filters.maxGsm) return false;
    if (
      filters.minUsableWidthCm !== undefined &&
      f.usableWidthCm < filters.minUsableWidthCm
    ) {
      return false;
    }
    if (
      filters.colorFamily &&
      filters.colorFamily !== "all" &&
      f.colorFamily.toLowerCase() !== filters.colorFamily.toLowerCase()
    ) {
      return false;
    }
    if (
      filters.maxPriceInr !== undefined &&
      f.pricePerMeterInr > filters.maxPriceInr
    ) {
      return false;
    }
    if (filters.query && filters.query.trim() !== "") {
      const q = filters.query.trim().toLowerCase();
      const hay = `${f.title} ${f.description} ${f.weave} ${f.compositionSummary} ${f.categorySlug} ${f.origin}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  switch (filters.sort) {
    case "price_asc":
      filtered = [...filtered].sort(
        (a, b) => a.pricePerMeterPaise - b.pricePerMeterPaise
      );
      break;
    case "price_desc":
      filtered = [...filtered].sort(
        (a, b) => b.pricePerMeterPaise - a.pricePerMeterPaise
      );
      break;
    case "gsm_asc":
      filtered = [...filtered].sort((a, b) => a.gsm - b.gsm);
      break;
    case "gsm_desc":
      filtered = [...filtered].sort((a, b) => b.gsm - a.gsm);
      break;
    default:
      filtered = [...filtered].sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
      );
  }

  return filtered;
}

export async function getFabricBySlug(
  slug: string
): Promise<CatalogFabric | null> {
  const { fabrics } = await fetchAllActiveProductsCached();
  return fabrics.find((f) => f.slug === slug) || null;
}

export async function listDiscountedRemnants(): Promise<RemnantPiece[]> {
  const { remnants } = await fetchAllActiveProductsCached();
  return remnants;
}

export async function listActiveCategoriesWithStock(): Promise<
  ActiveCategorySummary[]
> {
  const { fabrics } = await fetchAllActiveProductsCached();
  const counts = new Map<string, { products: number; bolts: number }>();

  for (const f of fabrics) {
    if (!f.inStock) continue;
    const prev = counts.get(f.categorySlug) || { products: 0, bolts: 0 };
    counts.set(f.categorySlug, {
      products: prev.products + 1,
      bolts: prev.bolts + f.activeBolts.length,
    });
  }

  const PRIMARY_SHOWCASE_ORDER = [
    "linen",
    "cotton",
    "viscose",
    "flannel",
    "corduroy",
    "twill",
    "suede",
    "velvet",
    "wool",
    "fleece",
    "tweed",
  ];

  const summaries: ActiveCategorySummary[] = [];
  for (const slug of PRIMARY_SHOWCASE_ORDER) {
    const editorial = CATEGORY_EDITORIAL[slug];
    if (!editorial) continue;
    const stat = counts.get(slug) || { products: 0, bolts: 0 };
    summaries.push({
      slug,
      label: slug.charAt(0).toUpperCase() + slug.slice(1),
      title: editorial.title,
      subtitle: editorial.subtitle,
      gsmRange: editorial.gsmRange,
      description: editorial.description,
      usage: editorial.usage,
      heroImage: editorial.heroImage,
      activeProductCount: stat.products,
      activeBoltCount: stat.bolts,
    });
  }

  return summaries;
}
