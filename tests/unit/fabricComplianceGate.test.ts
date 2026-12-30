import { describe, expect, it } from "vitest";
import { validateFabricPublishGate } from "@/lib/ai/fabricComplianceGate";

describe("Textile Publish Gate — GI Protection, Fiber Truthfulness & Anti-Slop", () => {
  it("blocks 'English Harris Tweed' and uncertified protected Geographical Indications", () => {
    const errors = validateFabricPublishGate({
      title: "English Harris Tweed Coating",
      marketing_copy: "Heavy winter wool tweed woven for structured jackets.",
      fiber_class: "natural_animal",
      composition: [{ fiber: "Wool", percent: 100 }],
      gsm: 420,
      total_width_cm: 150,
      usable_width_cm: 144,
      shrinkage_pct_range: "1-2% steam press",
      hsn_8_digit: "51111900",
      origin_country: "India",
      origin_region: "Amritsar, Punjab",
      verified_certificate_urls: [],
    });

    expect(errors.length).toBeGreaterThan(0);
    expect(errors.join(" ")).toMatch(/Harris Tweed/i);
  });

  it("blocks fiber compositions not summing to 100%, usable > total width, and 'zero synthetics' on viscose/polyester", () => {
    const errors = validateFabricPublishGate({
      title: "Fluid Viscose Twill",
      marketing_copy: "100% pure natural drape with zero synthetics.",
      fiber_class: "regenerated_cellulose",
      composition: [
        { fiber: "Viscose", percent: 70 },
        { fiber: "Polyester", percent: 20 },
      ], // 90% != 100%
      gsm: 165,
      total_width_cm: 140,
      usable_width_cm: 145, // Invalid > 140
      shrinkage_pct_range: "3% cold wash",
      hsn_8_digit: "54082200",
      origin_country: "India",
      verified_certificate_urls: [],
    });

    expect(errors.some((e) => e.includes("sums to 90%"))).toBe(true);
    expect(errors.some((e) => e.includes("Usable width"))).toBe(true);
    expect(errors.some((e) => e.includes("Truthfulness violation"))).toBe(true);
  });

  it("passes honest, tailor-accurate Indian partner-mill pure flax linen listings", () => {
    const errors = validateFabricPublishGate({
      title: "Bhagalpur Wet-Spun Pure Flax Linen",
      marketing_copy:
        "Mid-weight 185 GSM pure flax plain-weave linen rested flat for summer shirts and trousers.",
      fiber_class: "natural_plant",
      composition: [{ fiber: "Linen", percent: 100 }],
      gsm: 185,
      total_width_cm: 148,
      usable_width_cm: 142,
      shrinkage_pct_range: "3-4% first cold wash",
      hsn_8_digit: "53091900",
      origin_country: "India",
      origin_region: "Bhagalpur, Bihar",
      verified_certificate_urls: [],
    });

    expect(errors).toEqual([]);
  });
});
