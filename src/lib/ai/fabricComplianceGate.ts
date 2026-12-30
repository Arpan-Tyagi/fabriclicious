import { z } from "zod";

export const FiberClassSchema = z.enum([
  "natural_plant",
  "natural_animal",
  "regenerated_cellulose",
  "synthetic",
  "natural_synthetic_blend",
]);

export const FabricDraftSchema = z.object({
  title: z.string().trim().min(4).max(160),
  marketing_copy: z.string().trim().min(10).max(4000),
  fiber_class: FiberClassSchema,
  composition: z
    .array(
      z.object({
        fiber: z.string().trim().min(2),
        percent: z.number().min(1).max(100),
      })
    )
    .min(1),
  gsm: z.number().int().min(30).max(1200),
  total_width_cm: z.number().int().min(70).max(320),
  usable_width_cm: z.number().int().min(65).max(315),
  shrinkage_pct_range: z.string().trim().min(2).max(80),
  hsn_8_digit: z.string().regex(/^\d{8}$/, "8-digit ITC-HS code required"),
  origin_country: z.string().trim().min(2).max(80),
  origin_region: z.string().trim().max(120).optional(),
  verified_certificate_urls: z.array(z.string().url()).default([]),
});

export type FabricDraft = z.infer<typeof FabricDraftSchema>;

const PROTECTED_GI_RULES: Array<{
  label: string;
  pattern: RegExp;
  requiredRegion: string | null;
  certRequired: boolean;
}> = [
  {
    label: "Harris Tweed (UK Harris Tweed Act 1993)",
    pattern: /\bharris\s+tweed\b/i,
    requiredRegion: "Outer Hebrides, Scotland",
    certRequired: true,
  },
  {
    label: "Normandy Flax / Linen",
    pattern: /\bnormandy\s+(flax|linen)\b/i,
    requiredRegion: "Normandy, France",
    certRequired: true,
  },
  {
    label: "Giza Egyptian Cotton",
    pattern: /\bgiza\s+(cotton|45|87|86)\b/i,
    requiredRegion: "Egypt",
    certRequired: true,
  },
  {
    label: "Como Silk",
    pattern: /\bcomo\s+silk\b/i,
    requiredRegion: "Como, Italy",
    certRequired: true,
  },
  {
    label: "Biella Virgin Wool",
    pattern: /\bbiella\s+(wool|virgin\s+wool)\b/i,
    requiredRegion: "Biella, Italy",
    certRequired: true,
  },
  {
    label: "Third-Party Certification / Trademark / Indian GI (GOTS / OEKO-TEX / Supima / Lenzing / Tencel / Bemberg / Pashmina / Kanjeevaram / Muga)",
    pattern: /\b(gots|oeko-tex|supima|lenzing|tencel|bemberg|pashmina|kanjeevaram|kanchipuram|muga)\b/i,
    requiredRegion: null,
    certRequired: true,
  },
];

const BANNED_AI_SLOP_PATTERNS = [
  /\benglish\s+harris\s+tweed\b/i,
  /\barchitecture\s+of\s+drape\b/i,
  /\bemerized\s+cotton\s+loam\b/i,
  /\bcheap\s+plastic\s+polyester\b/i,
  /\bunleash\b/i,
  /\belevate\b/i,
  /\bseamless(?:ly)?\b/i,
];

export function validateFabricPublishGate(draft: FabricDraft): string[] {
  const errors: string[] = [];
  const fullText = `${draft.title} ${draft.marketing_copy}`;

  // 1. Exact 100% fiber composition invariant
  const totalPct = draft.composition.reduce((sum, c) => sum + c.percent, 0);
  if (Math.abs(totalPct - 100) > 0.01) {
    errors.push(
      `Fiber composition sums to ${totalPct}%, must equal exactly 100%.`
    );
  }

  // 2. Usable width must not exceed total roll width
  if (draft.usable_width_cm > draft.total_width_cm) {
    errors.push(
      `Usable width (${draft.usable_width_cm} cm) cannot exceed total roll width (${draft.total_width_cm} cm).`
    );
  }

  // 3. Block "Zero synthetics" / "100% pure natural" contradictions on cellulosic or synthetic fibers
  const hasCellulosicOrSynthetic = draft.composition.some((c) =>
    /viscose|rayon|modal|lyocell|tencel|cupro|bemberg|acetate|polyester|nylon|polyamide|acrylic|elastane|spandex|micro-?fib(?:er|re)|micro-?suede|microsuede|micro-?fil/i.test(
      c.fiber
    )
  );
  if (
    (hasCellulosicOrSynthetic ||
      draft.fiber_class === "regenerated_cellulose" ||
      draft.fiber_class === "synthetic" ||
      draft.fiber_class === "natural_synthetic_blend") &&
    /(zero\s+synthetics|100%\s+(pure\s+)?natural)/i.test(fullText)
  ) {
    errors.push(
      "Truthfulness violation: Copy claims 100% natural or zero synthetics on a regenerated cellulosic or synthetic fiber."
    );
  }

  // 4. Block uncertified Geographical Indications & Trademarks
  for (const rule of PROTECTED_GI_RULES) {
    if (rule.pattern.test(fullText)) {
      if (
        rule.requiredRegion &&
        (draft.origin_region || "").trim().toLowerCase() !==
          rule.requiredRegion.toLowerCase()
      ) {
        errors.push(
          `Protected GI violation (${rule.label}): requires verified origin_region "${rule.requiredRegion}".`
        );
      }
      if (
        rule.certRequired &&
        (!draft.verified_certificate_urls ||
          draft.verified_certificate_urls.length === 0)
      ) {
        errors.push(
          `Certificate proof required (${rule.label}): upload verified mill/GI/Orb certificate PDF before publishing.`
        );
      }
    }
  }

  // 5. Block banned AI-slop & statutory misnomers
  for (const slop of BANNED_AI_SLOP_PATTERNS) {
    if (slop.test(fullText)) {
      errors.push(
        `Copy quality gate blocked banned phrase matching /${slop.source}/i.`
      );
    }
  }

  return errors;
}
