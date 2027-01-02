import React from "react";

export interface JournalCoverProps {
  slug: string;
  title: string;
  category: string;
  readTime?: string;
  variant?: "featured" | "card" | "hero";
}

type CoverTheme = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
  badgeText: string;
  diagramType:
    | "gsm"
    | "bias"
    | "shrinkage"
    | "swatch"
    | "wholesale"
    | "weave"
    | "satin"
    | "flax"
    | "seasonal"
    | "seam";
  metricLabel: string;
  metricValue: string;
  subtitleTag: string;
};

function resolveCoverTheme(title: string, category: string, slug: string): CoverTheme {
  const hay = `${title} ${slug} ${category}`.toLowerCase();

  if (hay.includes("gsm") || hay.includes("weight") || hay.includes("heavy") || hay.includes("lightweight")) {
    return {
      bg: "#1C1A18",
      surface: "#282522",
      ink: "#E6E2D8",
      muted: "#CBC4B5",
      accent: "#C8BCA9",
      border: "#4A453E",
      badgeText: "WEIGHT GUIDE",
      diagramType: "gsm",
      metricLabel: "CALIBRATED RANGE",
      metricValue: "80 – 500 GSM",
      subtitleTag: "Grams per m² · Opacity · Structure",
    };
  }

  if (hay.includes("bias")) {
    return {
      bg: "#DDD8CD",
      surface: "#EAE6DD",
      ink: "#1C1A18",
      muted: "#544E46",
      accent: "#5C4D3E",
      border: "#ACA392",
      badgeText: "CUTTING GEOMETRY",
      diagramType: "bias",
      metricLabel: "GRAIN ANGLE",
      metricValue: "45° TRUE BIAS",
      subtitleTag: "Warp · Weft · Diagonal Drape",
    };
  }

  if (hay.includes("shrink") || hay.includes("pre-wash") || hay.includes("wash") || hay.includes("care")) {
    return {
      bg: "#EAE6DD",
      surface: "#DDD8CD",
      ink: "#1C1A18",
      muted: "#544E46",
      accent: "#4A5240",
      border: "#CBC4B5",
      badgeText: "CARE & SHRINKAGE",
      diagramType: "shrinkage",
      metricLabel: "ALLOWANCE BUFFER",
      metricValue: "1.5% – 5.0%",
      subtitleTag: "Pre-Wash · Steam Relax · Cold Dry",
    };
  }

  if (hay.includes("swatch") || hay.includes("test") || hay.includes("sample") || hay.includes("daylight")) {
    return {
      bg: "#DDD8CD",
      surface: "#EAE6DD",
      ink: "#1C1A18",
      muted: "#544E46",
      accent: "#5C4D3E",
      border: "#7A7165",
      badgeText: "TESTING PROTOCOL",
      diagramType: "swatch",
      metricLabel: "SPECIMEN SIZE",
      metricValue: "10 × 10 CM",
      subtitleTag: "5500K Daylight · 100% Credit on 2m+",
    };
  }

  if (hay.includes("budget") || hay.includes("moq") || hay.includes("wholesale") || hay.includes("surplus") || hay.includes("b2b") || category === "B2B Sourcing") {
    return {
      bg: "#1C1A18",
      surface: "#282522",
      ink: "#E6E2D8",
      muted: "#CBC4B5",
      accent: "#9CAF98",
      border: "#4A453E",
      badgeText: "SOURCING MATH",
      diagramType: "wholesale",
      metricLabel: "RETAIL → ROLL",
      metricValue: "15% @ 10m+",
      subtitleTag: "0.5–19.9m Retail · 20m+ Mithila Rolls",
    };
  }

  if (hay.includes("satin") || hay.includes("slip") || hay.includes("silk") || hay.includes("viscose") || hay.includes("modal")) {
    return {
      bg: "#26221F",
      surface: "#332E29",
      ink: "#E6E2D8",
      muted: "#CBC4B5",
      accent: "#C8BCA9",
      border: "#544E46",
      badgeText: "FLUID DRAPE GUIDE",
      diagramType: "satin",
      metricLabel: "HANDLING SPEC",
      metricValue: "MICRO-TEX 60/8",
      subtitleTag: "Pinning · Stabilizing · Clean Hem",
    };
  }

  if (hay.includes("flax") || hay.includes("linen") || hay.includes("normandy") || hay.includes("belgian")) {
    return {
      bg: "#EAE6DD",
      surface: "#DDD8CD",
      ink: "#1C1A18",
      muted: "#544E46",
      accent: "#4A5240",
      border: "#ACA392",
      badgeText: "FIBER COMPARISON",
      diagramType: "flax",
      metricLabel: "HONEST DISCLOSURE",
      metricValue: "100% FLAX",
      subtitleTag: "Long-Staple vs Commercial Short-Fiber",
    };
  }

  if (hay.includes("winter") || hay.includes("summer") || hay.includes("monsoon") || hay.includes("season") || hay.includes("coat") || hay.includes("wool") || hay.includes("tweed") || hay.includes("fleece")) {
    return {
      bg: "#DDD8CD",
      surface: "#EAE6DD",
      ink: "#1C1A18",
      muted: "#544E46",
      accent: "#5C4D3E",
      border: "#ACA392",
      badgeText: "SEASONAL SELECTOR",
      diagramType: "seasonal",
      metricLabel: "CLIMATE & WEAVE",
      metricValue: "CHECK PANNA",
      subtitleTag: "Breathability · Lining · Yardage",
    };
  }

  if (category === "Craftsmanship" || hay.includes("sew") || hay.includes("hem") || hay.includes("seam") || hay.includes("needle") || hay.includes("press") || hay.includes("cut")) {
    return {
      bg: "#EAE6DD",
      surface: "#DDD8CD",
      ink: "#1C1A18",
      muted: "#544E46",
      accent: "#5C4D3E",
      border: "#ACA392",
      badgeText: "TAILORING HOW-TO",
      diagramType: "seam",
      metricLabel: "STUDIO BENCH",
      metricValue: "STEP-BY-STEP",
      subtitleTag: "Needles · Seam Finish · Pressing",
    };
  }

  return {
    bg: "#DDD8CD",
    surface: "#EAE6DD",
    ink: "#1C1A18",
    muted: "#544E46",
    accent: "#5C4D3E",
    border: "#ACA392",
    badgeText: category.toUpperCase(),
    diagramType: "weave",
    metricLabel: "OKHLA STUDIO GUIDE",
    metricValue: "VERIFIED SPEC",
    subtitleTag: "Exact Fiber · GSM · Usable Width",
  };
}

function CoverDiagram({ theme }: { theme: CoverTheme }) {
  switch (theme.diagramType) {
    case "gsm":
      return (
        <svg
          viewBox="0 0 320 92"
          aria-hidden="true"
          className="w-full h-auto"
          fill="none"
        >
          {[
            { x: 0, h: 18, label: "95", tag: "VOILE" },
            { x: 64, h: 28, label: "150", tag: "SHIRT" },
            { x: 128, h: 40, label: "220", tag: "LINEN" },
            { x: 192, h: 52, label: "310", tag: "TWILL" },
            { x: 256, h: 64, label: "480", tag: "COAT" },
          ].map((bar) => (
            <g key={bar.label} transform={`translate(${bar.x}, 0)`}>
              <rect
                x="4"
                y={68 - bar.h}
                width="48"
                height={bar.h}
                rx="2"
                fill={theme.accent}
                fillOpacity={0.22 + bar.h / 110}
                stroke={theme.accent}
                strokeWidth="1"
              />
              <text
                x="28"
                y="84"
                textAnchor="middle"
                fill={theme.muted}
                fontSize="8"
                fontFamily="monospace"
              >
                {bar.label} {bar.tag}
              </text>
            </g>
          ))}
        </svg>
      );

    case "bias":
      return (
        <svg
          viewBox="0 0 320 92"
          aria-hidden="true"
          className="w-full h-auto"
          fill="none"
        >
          <rect x="4" y="8" width="120" height="76" stroke={theme.border} strokeWidth="1" />
          {[24, 44, 64, 84, 104].map((x) => (
            <line key={x} x1={x} y1="8" x2={x} y2="84" stroke={theme.border} strokeWidth="0.6" strokeDasharray="2 2" />
          ))}
          {[28, 48, 68].map((y) => (
            <line key={y} x1="4" y1={y} x2="124" y2={y} stroke={theme.border} strokeWidth="0.6" strokeDasharray="2 2" />
          ))}
          <line x1="16" y1="80" x2="108" y2="12" stroke={theme.accent} strokeWidth="2.5" />
          <path d="M 38 80 A 22 22 0 0 0 31 66" stroke={theme.ink} strokeWidth="1.2" />
          <text x="148" y="34" fill={theme.ink} fontSize="13" fontFamily="monospace" fontWeight="600">
            45° DIAGONAL CUT
          </text>
          <text x="148" y="54" fill={theme.muted} fontSize="9.5" fontFamily="monospace">
            +25% yardage marker allowance
          </text>
          <text x="148" y="70" fill={theme.muted} fontSize="9.5" fontFamily="monospace">
            Hang 24h before final hemming
          </text>
        </svg>
      );

    case "shrinkage":
      return (
        <svg viewBox="0 0 320 92" aria-hidden="true" className="w-full h-auto" fill="none">
          <rect x="4" y="14" width="160" height="24" fill={theme.accent} fillOpacity="0.18" stroke={theme.accent} strokeWidth="1" />
          <text x="12" y="30" fill={theme.ink} fontSize="9.5" fontFamily="monospace">BEFORE WASH · 100.0 CM</text>
          <rect x="4" y="48" width="144" height="24" fill={theme.surface} stroke={theme.ink} strokeWidth="1" strokeDasharray="4 2" />
          <text x="12" y="64" fill={theme.ink} fontSize="9.5" fontFamily="monospace">AFTER WASH · 95.5 CM</text>
          <line x1="148" y1="48" x2="164" y2="48" stroke="#8C332B" strokeWidth="1.5" />
          <text x="178" y="40" fill={theme.ink} fontSize="10" fontFamily="monospace" fontWeight="600">
            -2% TO -5%
          </text>
          <text x="178" y="56" fill={theme.muted} fontSize="8.5" fontFamily="monospace">
            Cotton · Linen · Viscose
          </text>
          <text x="178" y="70" fill={theme.muted} fontSize="8.5" fontFamily="monospace">
            Always add +10 cm buffer
          </text>
        </svg>
      );

    case "swatch":
      return (
        <svg viewBox="0 0 320 92" aria-hidden="true" className="w-full h-auto" fill="none">
          <rect x="8" y="10" width="72" height="72" fill={theme.surface} stroke={theme.ink} strokeWidth="1.2" strokeDasharray="5 3" />
          <line x1="20" y1="22" x2="68" y2="22" stroke={theme.border} strokeWidth="1" />
          <line x1="20" y1="34" x2="68" y2="34" stroke={theme.border} strokeWidth="1" />
          <line x1="20" y1="46" x2="68" y2="46" stroke={theme.border} strokeWidth="1" />
          <line x1="20" y1="58" x2="68" y2="58" stroke={theme.border} strokeWidth="1" />
          <line x1="20" y1="70" x2="68" y2="70" stroke={theme.border} strokeWidth="1" />
          <text x="100" y="28" fill={theme.ink} fontSize="10.5" fontFamily="monospace" fontWeight="600">
            DAYLIGHT CHECKLIST
          </text>
          <text x="100" y="46" fill={theme.muted} fontSize="9" fontFamily="monospace">
            [1] Hold at window light
          </text>
          <text x="100" y="61" fill={theme.muted} fontSize="9" fontFamily="monospace">
            [2] Check opacity &amp; drape
          </text>
          <text x="100" y="76" fill={theme.muted} fontSize="9" fontFamily="monospace">
            [3] Cold wash shrink test
          </text>
        </svg>
      );

    case "wholesale":
      return (
        <svg viewBox="0 0 320 92" aria-hidden="true" className="w-full h-auto" fill="none">
          <rect x="4" y="14" width="96" height="62" rx="4" fill={theme.surface} stroke={theme.border} strokeWidth="1" />
          <text x="52" y="38" textAnchor="middle" fill={theme.ink} fontSize="10" fontFamily="monospace" fontWeight="600">0.5–9.9M</text>
          <text x="52" y="54" textAnchor="middle" fill={theme.muted} fontSize="8" fontFamily="monospace">STANDARD RETAIL</text>

          <rect x="112" y="14" width="96" height="62" rx="4" fill={theme.accent} fillOpacity="0.2" stroke={theme.accent} strokeWidth="1.2" />
          <text x="160" y="38" textAnchor="middle" fill={theme.ink} fontSize="10" fontFamily="monospace" fontWeight="600">10–19.9M</text>
          <text x="160" y="54" textAnchor="middle" fill={theme.accent} fontSize="8" fontFamily="monospace">AUTO 15% OFF</text>

          <rect x="220" y="14" width="96" height="62" rx="4" fill={theme.surface} stroke={theme.border} strokeWidth="1" strokeDasharray="3 2" />
          <text x="268" y="38" textAnchor="middle" fill={theme.ink} fontSize="10" fontFamily="monospace" fontWeight="600">20.0M+</text>
          <text x="268" y="54" textAnchor="middle" fill={theme.muted} fontSize="8" fontFamily="monospace">MITHILA ROLLS</text>
        </svg>
      );

    case "flax":
      return (
        <svg viewBox="0 0 320 92" aria-hidden="true" className="w-full h-auto" fill="none">
          <rect x="4" y="12" width="146" height="68" fill={theme.surface} stroke={theme.accent} strokeWidth="1.2" />
          <text x="16" y="32" fill={theme.accent} fontSize="9.5" fontFamily="monospace" fontWeight="600">WET-SPUN LONG FLAX</text>
          <text x="16" y="50" fill={theme.muted} fontSize="8.5" fontFamily="monospace">High luster · Low pilling</text>
          <text x="16" y="65" fill={theme.muted} fontSize="8.5" fontFamily="monospace">Softens cleanly over years</text>

          <rect x="168" y="12" width="146" height="68" fill={theme.bg} stroke={theme.border} strokeWidth="1" strokeDasharray="4 2" />
          <text x="180" y="32" fill={theme.ink} fontSize="9.5" fontFamily="monospace" fontWeight="600">SHORT-FIBER TOW</text>
          <text x="180" y="50" fill={theme.muted} fontSize="8.5" fontFamily="monospace">Coarser slubs · Higher lint</text>
          <text x="180" y="65" fill={theme.muted} fontSize="8.5" fontFamily="monospace">Check fiber % disclosure</text>
        </svg>
      );

    case "satin":
      return (
        <svg viewBox="0 0 320 92" aria-hidden="true" className="w-full h-auto" fill="none">
          <path d="M 4 64 Q 80 12 160 48 T 316 32" stroke={theme.accent} strokeWidth="2.5" fill="none" />
          <path d="M 4 74 Q 80 22 160 58 T 316 42" stroke={theme.border} strokeWidth="1" fill="none" />
          <text x="8" y="24" fill={theme.muted} fontSize="9" fontFamily="monospace">
            Tissue paper underlay · Sharp rotary blade · 1.8–2.0 mm stitch
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 320 92" aria-hidden="true" className="w-full h-auto" fill="none">
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={8 + i * 10}
              y1="10"
              x2={8 + i * 10}
              y2="82"
              stroke={theme.accent}
              strokeOpacity="0.45"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={`h-${i}`}
              x1="4"
              y1={14 + i * 9}
              x2="124"
              y2={14 + i * 9}
              stroke={theme.ink}
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          ))}
          <text x="144" y="34" fill={theme.ink} fontSize="10.5" fontFamily="monospace" fontWeight="600">
            {theme.metricValue}
          </text>
          <text x="144" y="52" fill={theme.muted} fontSize="8.5" fontFamily="monospace">
            {theme.subtitleTag}
          </text>
          <text x="144" y="68" fill={theme.muted} fontSize="8" fontFamily="monospace">
            Mithila Enterprises · Est. 1984
          </text>
        </svg>
      );
  }
}

export function JournalCover({
  slug,
  title,
  category,
  readTime,
  variant = "card",
}: JournalCoverProps) {
  const theme = resolveCoverTheme(title, category, slug);
  const compactTitle =
    title.length > 74 ? `${title.slice(0, 71).trim()}…` : title;

  if (variant === "hero") {
    return (
      <figure
        role="img"
        aria-label={`${title} — ${theme.subtitleTag}`}
        style={{
          backgroundColor: theme.bg,
          borderColor: theme.border,
          color: theme.ink,
        }}
        className="w-full rounded-xl border p-6 sm:p-8 lg:p-10 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
          <span
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.accent,
            }}
            className="px-3 py-1 rounded-full border font-medium"
          >
            {theme.badgeText}
          </span>
          <span style={{ color: theme.muted }} className="tabular-nums">
            {theme.metricLabel}: <strong style={{ color: theme.ink }}>{theme.metricValue}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-7 space-y-2">
            <p className="font-serif text-2xl sm:text-3xl leading-snug">
              {theme.subtitleTag}
            </p>
            <p style={{ color: theme.muted }} className="font-mono text-xs uppercase tracking-wider">
              Fabriclicious Okhla Cutting Studio · Verified Reference Card{readTime ? ` · ${readTime}` : ""}
            </p>
          </div>
          <div
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            className="md:col-span-5 rounded-lg border p-4"
          >
            <CoverDiagram theme={theme} />
          </div>
        </div>
      </figure>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${title} cover — ${theme.badgeText}`}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        color: theme.ink,
      }}
      className={`w-full border flex flex-col justify-between overflow-hidden ${
        variant === "featured"
          ? "aspect-[16/10] p-5 sm:p-7 rounded-xl"
          : "aspect-[16/10] p-4 rounded-lg"
      }`}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.accent,
          }}
          className="px-2.5 py-0.5 rounded-full border font-medium truncate"
        >
          {theme.badgeText}
        </span>
        <span style={{ color: theme.muted }} className="tabular-nums shrink-0">
          {theme.metricValue}
        </span>
      </div>

      <div
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        className="rounded border px-2.5 py-2 my-auto"
      >
        <CoverDiagram theme={theme} />
      </div>

      <div className="flex items-end justify-between gap-3">
        <p
          className={`font-serif leading-tight ${
            variant === "featured" ? "text-lg sm:text-xl line-clamp-2" : "text-sm line-clamp-2"
          }`}
        >
          {compactTitle}
        </p>
      </div>
    </div>
  );
}
