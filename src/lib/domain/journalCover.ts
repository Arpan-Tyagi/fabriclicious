export interface JournalCoverTheme {
  coverImage: string;
  altSubject: string;
  badgeText: string;
  metricLabel: string;
  metricValue: string;
  subtitleTag: string;
  takeawayLine: string;
}

export function resolveJournalCoverTheme(
  title: string,
  category: string,
  slug: string
): JournalCoverTheme {
  const hay = `${title} ${slug} ${category}`.toLowerCase();

  if (
    hay.includes("gsm") ||
    hay.includes("weight") ||
    hay.includes("heavy") ||
    hay.includes("lightweight")
  ) {
    return {
      coverImage: "/images/journal/buying-guides.webp",
      altSubject:
        "Folded natural fabrics stacked from lightweight ivory voile to heavy boiled wool beside a brass ruler on pale oak",
      badgeText: "WEIGHT GUIDE",
      metricLabel: "CALIBRATED RANGE",
      metricValue: "80–500 GSM",
      subtitleTag: "Grams per m² · Opacity · Structure",
      takeawayLine: "Match fabric weight to shirts, dresses, trousers, and outerwear.",
    };
  }

  if (hay.includes("bias")) {
    return {
      coverImage: "/images/journal/craftsmanship.webp",
      altSubject:
        "Oatmeal linen marked with a 45-degree chalk bias cut line beside matte black tailor shears and brass pins on pale oak",
      badgeText: "CUTTING GEOMETRY",
      metricLabel: "GRAIN ANGLE",
      metricValue: "45° TRUE BIAS",
      subtitleTag: "Warp · Weft · Diagonal Drape",
      takeawayLine: "Plan diagonal grain stretch, extra yardage, and clean hanging hems.",
    };
  }

  if (
    hay.includes("shrink") ||
    hay.includes("pre-wash") ||
    hay.includes("wash") ||
    hay.includes("care") ||
    hay.includes("launder") ||
    hay.includes("iron") ||
    hay.includes("steam")
  ) {
    return {
      coverImage: "/images/journal/textile-science.webp",
      altSubject:
        "Clear glass water basin beside unwashed and laundered linen swatches with a metal centimeter ruler on pale oak",
      badgeText: "CARE & SHRINKAGE",
      metricLabel: "ALLOWANCE BUFFER",
      metricValue: "1.5%–5.0%",
      subtitleTag: "Pre-Wash · Steam Relax · Cold Dry",
      takeawayLine: "Prevent post-wash length loss with calibrated pre-shrink routines.",
    };
  }

  if (
    hay.includes("swatch") ||
    hay.includes("test") ||
    hay.includes("sample") ||
    hay.includes("daylight")
  ) {
    return {
      coverImage: "/images/journal/sourcing-quality.webp",
      altSubject:
        "Six pinking-sheared 10x10 cm fabric swatches arranged in a neat grid beside blank cream cardstock on pale oak",
      badgeText: "TESTING PROTOCOL",
      metricLabel: "SPECIMEN SIZE",
      metricValue: "10×10 CM",
      subtitleTag: "5500K Daylight · 100% Credit on 2m+",
      takeawayLine: "Check opacity, hand-feel, color match, and shrink before buying a bolt.",
    };
  }

  if (
    hay.includes("budget") ||
    hay.includes("moq") ||
    hay.includes("wholesale") ||
    hay.includes("surplus") ||
    hay.includes("b2b") ||
    category === "B2B Sourcing"
  ) {
    return {
      coverImage: "/images/journal/b2b-sourcing.webp",
      altSubject:
        "Sunlit New Delhi textile warehouse shelves stocked with natural linen, indigo twill, olive corduroy, and charcoal wool bolts",
      badgeText: "SOURCING MATH",
      metricLabel: "RETAIL TO ROLL",
      metricValue: "15% @ 10M+",
      subtitleTag: "0.5–19.9m Retail · 20m+ Sealed Rolls",
      takeawayLine: "Know when retail yardage beats sealed wholesale roll sourcing.",
    };
  }

  if (
    hay.includes("satin") ||
    hay.includes("slip") ||
    hay.includes("silk") ||
    hay.includes("viscose") ||
    hay.includes("modal") ||
    category === "Textile Physics"
  ) {
    return {
      coverImage: "/images/journal/textile-physics.webp",
      altSubject:
        "Fluid champagne silk-satin draped over white pattern tissue paper beside a stainless rotary cutter and glass-head pins on pale oak",
      badgeText: "FLUID DRAPE GUIDE",
      metricLabel: "HANDLING SPEC",
      metricValue: "MICRO-TEX 60/8",
      subtitleTag: "Pinning · Stabilizing · Clean Hem",
      takeawayLine: "Control slippery weaves cleanly on the cutting table and machine.",
    };
  }

  if (
    hay.includes("flax") ||
    hay.includes("linen") ||
    hay.includes("normandy") ||
    hay.includes("belgian") ||
    category === "Heritage & Provenance"
  ) {
    return {
      coverImage: "/images/journal/heritage-provenance.webp",
      altSubject:
        "Raw combed pale-gold flax fibers compared beside finely woven wet-spun oatmeal linen cloth on pale oak",
      badgeText: "FIBER COMPARISON",
      metricLabel: "HONEST DISCLOSURE",
      metricValue: "100% FLAX",
      subtitleTag: "Long-Staple vs Short-Fiber Tow",
      takeawayLine: "Spot true wet-spun flax fiber quality and avoid vague mill labels.",
    };
  }

  if (category === "Craftsmanship") {
    return {
      coverImage: "/images/journal/craftsmanship.webp",
      altSubject:
        "Oatmeal linen laid flat with chalk marking, matte black shears, white tailor chalk, and brass pins on pale oak",
      badgeText: "TAILORING",
      metricLabel: "STUDIO BENCH",
      metricValue: "STEP-BY-STEP",
      subtitleTag: "Needles · Seam Finish · Pressing",
      takeawayLine: "Practical cutting-table steps tested across everyday garment weights.",
    };
  }

  if (category === "Textile Science") {
    return {
      coverImage: "/images/journal/textile-science.webp",
      altSubject:
        "Glass basin of water beside unwashed and laundered linen swatches with a metal centimeter ruler on pale oak",
      badgeText: "TEXTILE SCIENCE",
      metricLabel: "FIBER TEST",
      metricValue: "LAB VERIFIED",
      subtitleTag: "Shrinkage · Fiber Behavior · Care",
      takeawayLine: "Plain-English explanations of how yarns behave in heat and water.",
    };
  }

  if (category === "Sourcing & Quality") {
    return {
      coverImage: "/images/journal/sourcing-quality.webp",
      altSubject:
        "Overhead grid of six pinked fabric swatches beside cream specification cardstock and a cedar pencil on pale oak",
      badgeText: "QUALITY CHECK",
      metricLabel: "INSPECTION STANDARD",
      metricValue: "5500K CHECK",
      subtitleTag: "Weave Density · Shade · Width",
      takeawayLine: "Verify exact composition, dye-lot match, and usable panna width.",
    };
  }

  return {
    coverImage: "/images/journal/buying-guides.webp",
    altSubject:
      "Folded natural fabrics stacked from lightweight ivory voile to heavy boiled wool beside a brass ruler on pale oak",
    badgeText: category === "Buying Guides" ? "BUYING GUIDE" : category.toUpperCase(),
    metricLabel: "BUYER GUIDE",
    metricValue: "VERIFIED SPEC",
    subtitleTag: "Exact Fiber · GSM · Usable Width",
    takeawayLine: "Clear buying benchmarks so you order the right yardage first try.",
  };
}
