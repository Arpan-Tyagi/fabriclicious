"use server";

import { GoogleGenAI } from "@google/genai";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { env } from "@/env";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/dal/auth";
import { validateFabricPublishGate } from "@/lib/ai/fabricComplianceGate";

export async function generateProductSpecs(rawDescription: string) {
  await requireAdmin();
  if (!env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const prompt = `
    You are a technical textile cataloger for Fabriclicious (Mithila Enterprises, New Delhi).
    Analyze this verified mill sheet input ONLY — never invent protected Geographical Indications (such as Harris Tweed, Pashmina, Kanjeevaram, Muga) or European origins not explicitly stated in the input:
    "${rawDescription}"

    Return strict JSON:
    {
      "title": "Plain, accurate tailor-grade title",
      "slug": "url-friendly-slug",
      "origin": "Stated mill/region origin",
      "description": "2-3 concise sentences of factual tailoring specs",
      "care_instructions": "Specific laundering/pressing care",
      "gsm": 185,
      "width_cm": 148,
      "weave": "Plain Weave / 2/2 Twill / Herringbone"
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function createProduct(
  _prevState: { error?: string } | null,
  formData: FormData
) {
  await requireAdmin();

  const fibers = formData.getAll("fiber[]");
  const percentages = formData.getAll("percentage[]");

  const composition: Array<{ fiber: string; percent: number }> = [];
  fibers.forEach((fiber, idx) => {
    const pct = parseInt(String(percentages[idx] || "0"), 10) || 0;
    if (pct > 0) {
      composition.push({ fiber: String(fiber), percent: pct });
    }
  });

  const title = String(formData.get("title") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const origin = String(
    formData.get("origin") || "Mithila Partner Mill, India"
  ).trim();
  const weave = String(formData.get("weave") || "Plain Weave").trim();
  const priceRupees = parseFloat(String(formData.get("price") || "0"));
  const gsm = parseInt(String(formData.get("gsm") || "0"), 10);
  const totalWidthCm = parseInt(
    String(formData.get("total_width_cm") || "148"),
    10
  );
  const usableWidthCm = parseInt(
    String(formData.get("usable_width_cm") || "142"),
    10
  );
  const publishImmediately = formData.get("is_published") === "on";

  const gateErrors = validateFabricPublishGate({
    title,
    marketing_copy: description,
    fiber_class: "natural_plant",
    composition,
    gsm,
    total_width_cm: totalWidthCm,
    usable_width_cm: usableWidthCm,
    shrinkage_pct_range: "2-3% cold wash",
    hsn_8_digit: "52081200",
    origin_country: "India",
    origin_region: origin,
    verified_certificate_urls: [],
  });

  if (gateErrors.length > 0) {
    return {
      error: `Compliance gate blocked listing: ${gateErrors.join(" ")}`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("products").insert({
    title,
    slug,
    description,
    origin,
    weave,
    gsm,
    total_width_cm: totalWidthCm,
    usable_width_cm: usableWidthCm,
    price_paise: Math.round(priceRupees * 100),
    composition,
    status: publishImmediately ? "active" : "draft",
    compliance_gate_passed: true,
  });

  if (error) {
    return { error: error.message };
  }

  revalidateTag("catalog-availability", { expire: 0 });
  revalidatePath("/fabrics");
  redirect("/admin");
}
