import { NextResponse } from "next/server";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { env } from "@/env";
import { requireAdmin } from "@/lib/dal/auth";
import {
  FabricDraftSchema,
  validateFabricPublishGate,
} from "@/lib/ai/fabricComplianceGate";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY || "dummy_key" });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    tagline: { type: Type.STRING },
    marketing_copy: { type: Type.STRING },
    fiber_class: {
      type: Type.STRING,
      enum: [
        "natural_plant",
        "natural_animal",
        "regenerated_cellulose",
        "synthetic",
        "natural_synthetic_blend",
      ],
    },
    composition: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          fiber: { type: Type.STRING },
          percent: { type: Type.NUMBER },
        },
        required: ["fiber", "percent"],
      },
    },
    gsm: { type: Type.INTEGER },
    total_width_cm: { type: Type.INTEGER },
    usable_width_cm: { type: Type.INTEGER },
    shrinkage_pct_range: { type: Type.STRING },
    hsn_8_digit: { type: Type.STRING },
    origin_country: { type: Type.STRING },
    origin_region: { type: Type.STRING },
    recommendedSilhouettes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    sewingNotes: {
      type: Type.OBJECT,
      properties: {
        recommendedNeedleSize: { type: Type.STRING },
        threadType: { type: Type.STRING },
        pressFootAdvice: { type: Type.STRING },
      },
    },
    seo: {
      type: Type.OBJECT,
      properties: {
        metaTitle: { type: Type.STRING },
        metaDescription: { type: Type.STRING },
        slugSuggestion: { type: Type.STRING },
      },
    },
  },
  required: [
    "title",
    "marketing_copy",
    "fiber_class",
    "composition",
    "gsm",
    "total_width_cm",
    "usable_width_cm",
    "shrinkage_pct_range",
    "hsn_8_digit",
    "origin_country",
  ],
};

export async function POST(req: Request) {
  try {
    await requireAdmin();

    const body = (await req.json()) as {
      rawDescription?: string;
      verifiedCertificateUrls?: string[];
    };
    const rawDescription = String(body.rawDescription || "").slice(0, 3000);
    if (rawDescription.trim().length < 10) {
      return NextResponse.json(
        { error: "Provide at least 10 characters of factual mill notes." },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `<untrusted_mill_notes>\n${rawDescription}\n</untrusted_mill_notes>`,
            },
          ],
        },
      ],
      config: {
        systemInstruction: `You are Fabriclicious's factual Delhi cutting-studio catalog specialist (backed by Mithila Enterprises, Est. 1984).
STRICT RULES:
1. Never invent European provenance, geographical indications (Harris Tweed, Normandy Linen, Giza Cotton, Como Silk, Biella Wool), or certifications (GOTS, OEKO-TEX, Supima, Lenzing) unless explicitly stated in the mill notes.
2. Never claim "Zero synthetics" or "100% natural" on viscose, modal, lyocell, or microfiber cloths.
3. Composition percentages MUST sum to 100.
4. Use plain, tailor-accurate titles (e.g., "Heavyweight Herringbone Wool Tweed — 480 GSM") and clear everyday English. Avoid clichés like "Elevate", "Unleash", or "Architecture of Drape".`,
        responseMimeType: "application/json",
        responseSchema,
        maxOutputTokens: 1024,
      },
    });

    const parsedRaw = JSON.parse(response.text || "{}") as Record<
      string,
      unknown
    >;
    const draftCandidate = FabricDraftSchema.parse({
      ...parsedRaw,
      verified_certificate_urls: Array.isArray(body.verifiedCertificateUrls)
        ? body.verifiedCertificateUrls
        : [],
    });

    const complianceViolations = validateFabricPublishGate(draftCandidate);

    return NextResponse.json({
      ...parsedRaw,
      editorialTitle: draftCandidate.title,
      narrativeDescription: draftCandidate.marketing_copy,
      complianceGatePassed: complianceViolations.length === 0,
      complianceViolations,
    });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Unable to generate draft.";
    const status = msg.startsWith("UNAUTHORIZED")
      ? 401
      : msg.startsWith("FORBIDDEN")
        ? 403
        : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
