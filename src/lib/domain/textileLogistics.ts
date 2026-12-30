/**
 * Textile Volumetric Logistics & 2026 Cross-Border Customs Engine (F-21, F-22)
 *
 * Solves the DHL Express Jan 2026 > 100 cm Oversize Piece & Cylindrical Non-Conveyable trap:
 * - Cuts <= 3.0m (30 dm): Folded Archival Box (35x26x5..7 cm, 0.285 kg tare)
 * - Cuts > 3.0m (31..199 dm): 84-85 cm Double-Fold Book-Rolled Boxed Kraft Core
 *   (84..85 x 14..22 x 14..22 cm square corrugated outer box, 0.670 kg tare, longest side <= 100 cm)
 *   -> Eliminates DHL >100 cm Oversize & cylindrical Non-Conveyable fees and cuts volumetric weight 29%-35%.
 * - Optional Buyer-Paid Upgrade: Couture Open-Width Tube (155x15x15 cm, 0.950 kg tare, flags DHL Oversize).
 */

export type PackagingMode = "standard_boxed_core" | "couture_open_width_tube";

export interface LogisticsFabricItem {
  gsm: number; // e.g., 145, 220, 480
  widthCm: number; // total roll width in cm, e.g., 148
  lengthDm: number; // integer decimeters (1 dm = 0.1m)
  isSwatch?: boolean;
  sku?: string;
  hsnCode?: string;
}

export interface ParcelVolumetricProfile {
  packagingLabel: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  netFabricKg: number;
  tareKg: number;
  actualKg: number;
  volumetricKg: number; // (L * W * H) / 5000
  billableKg: number; // Rounded up to 0.5 kg slab
  billableGrams: number;
  triggersDhlOversizeSurcharge: boolean;
  triggersNonConveyableSurcharge: boolean;
}

export interface CustomsRegimeDisclosure {
  countryCode: string;
  countryName: string;
  incoterm: "DOMESTIC_GST" | "DAP_OR_DDP";
  headline: string;
  regulatoryNotice: string;
  requiresBuyerAck: boolean;
  blockedForDirectRetail?: boolean;
  blockReason?: string;
  euThreePidRequired: boolean;
  estimatedTransitBusinessDays: string;
}

const EU_MEMBER_ISO2 = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
  "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE",
]);

export function roundUpHalfKg(weightKg: number): number {
  if (weightKg <= 0) return 0.5;
  return Math.ceil(weightKg * 2) / 2;
}

export function calculateParcelVolumetricProfile(
  items: LogisticsFabricItem[],
  packagingMode: PackagingMode = "standard_boxed_core"
): ParcelVolumetricProfile {
  const cutItems = items.filter((i) => !i.isSwatch);
  const swatchItems = items.filter((i) => i.isSwatch);

  if (cutItems.length === 0) {
    const swatchNetKg = Math.max(0.05, swatchItems.length * 0.025);
    const tareKg = 0.12;
    const actualKg = Number((swatchNetKg + tareKg).toFixed(3));
    const volumetricKg = Number(((24 * 18 * 3) / 5000).toFixed(3));
    const billableKg = 0.5;
    return {
      packagingLabel: "Rigid Swatch Portfolio Envelope (24×18×3 cm)",
      lengthCm: 24,
      widthCm: 18,
      heightCm: 3,
      netFabricKg: Number(swatchNetKg.toFixed(3)),
      tareKg,
      actualKg,
      volumetricKg,
      billableKg,
      billableGrams: 500,
      triggersDhlOversizeSurcharge: false,
      triggersNonConveyableSurcharge: false,
    };
  }

  let netFabricKg = 0;
  let totalCutDm = 0;
  let maxWidthCm = 140;
  let weightedGsmSum = 0;

  for (const item of cutItems) {
    const gsm = Math.max(40, item.gsm || 180);
    const widthCm = Math.max(90, item.widthCm || 145);
    const lengthMeters = Math.max(0.1, item.lengthDm / 10);
    netFabricKg += (gsm / 1000) * (widthCm / 100) * lengthMeters;
    totalCutDm += item.lengthDm;
    if (widthCm > maxWidthCm) maxWidthCm = widthCm;
    weightedGsmSum += gsm * item.lengthDm;
  }
  netFabricKg += swatchItems.length * 0.025;
  const avgGsm = totalCutDm > 0 ? weightedGsmSum / totalCutDm : 180;

  // Case 1: <= 3.0m (<= 30 dm) -> Tissue-interleaved Folded Archival Box
  if (totalCutDm <= 30) {
    const tareKg = 0.285;
    const heightCm = avgGsm >= 280 || totalCutDm >= 25 ? 7 : 5;
    const lengthCm = 35;
    const widthCm = 26;
    const actualKg = Number((netFabricKg + tareKg).toFixed(3));
    const volumetricKg = Number(((lengthCm * widthCm * heightCm) / 5000).toFixed(3));
    const billableKg = roundUpHalfKg(Math.max(actualKg, volumetricKg));

    return {
      packagingLabel: `Tissue-Interleaved Archival Box (${lengthCm}×${widthCm}×${heightCm} cm)`,
      lengthCm,
      widthCm,
      heightCm,
      netFabricKg: Number(netFabricKg.toFixed(3)),
      tareKg,
      actualKg,
      volumetricKg,
      billableKg,
      billableGrams: Math.round(billableKg * 1000),
      triggersDhlOversizeSurcharge: false,
      triggersNonConveyableSurcharge: false,
    };
  }

  // Case 2: Buyer explicitly selected Couture Open-Width Tube (> 100 cm)
  if (packagingMode === "couture_open_width_tube") {
    const lengthCm = Math.max(118, maxWidthCm + 7); // e.g., 148 + 7 = 155 cm
    const crossSideCm = avgGsm >= 350 && totalCutDm >= 80 ? 22 : 16;
    const tareKg = 0.95;
    const actualKg = Number((netFabricKg + tareKg).toFixed(3));
    const volumetricKg = Number(
      ((lengthCm * crossSideCm * crossSideCm) / 5000).toFixed(3)
    );
    const billableKg = roundUpHalfKg(Math.max(actualKg, volumetricKg));

    return {
      packagingLabel: `Couture Open-Width Boxed Tube (${lengthCm}×${crossSideCm}×${crossSideCm} cm — Carrier Oversize >100 cm)`,
      lengthCm,
      widthCm: crossSideCm,
      heightCm: crossSideCm,
      netFabricKg: Number(netFabricKg.toFixed(3)),
      tareKg,
      actualKg,
      volumetricKg,
      billableKg,
      billableGrams: Math.round(billableKg * 1000),
      triggersDhlOversizeSurcharge: lengthCm > 100,
      triggersNonConveyableSurcharge: false,
    };
  }

  // Case 3 (Default > 3.0m): 84-85 cm Double-Fold Book-Rolled Boxed Kraft Core (<= 100 cm, square outer carton!)
  const lengthCm = maxWidthCm >= 150 ? 85 : 84;
  const crossSideCm =
    netFabricKg >= 6 || (avgGsm >= 380 && totalCutDm >= 80)
      ? 22
      : netFabricKg >= 3.2
        ? 18
        : 14;
  const tareKg = 0.67;
  const actualKg = Number((netFabricKg + tareKg).toFixed(3));
  const volumetricKg = Number(
    ((lengthCm * crossSideCm * crossSideCm) / 5000).toFixed(3)
  );
  const billableKg = roundUpHalfKg(Math.max(actualKg, volumetricKg));

  return {
    packagingLabel: `Double-Fold Book-Rolled Boxed Kraft Core (${lengthCm}×${crossSideCm}×${crossSideCm} cm — Zero Oversize Fee)`,
    lengthCm,
    widthCm: crossSideCm,
    heightCm: crossSideCm,
    netFabricKg: Number(netFabricKg.toFixed(3)),
    tareKg,
    actualKg,
    volumetricKg,
    billableKg,
    billableGrams: Math.round(billableKg * 1000),
    triggersDhlOversizeSurcharge: false,
    triggersNonConveyableSurcharge: false,
  };
}

export function buildEuThreePidCustomsMetadata(item: {
  sku: string;
  productId: string;
  hsnCode: string;
}) {
  return {
    merchantSku: item.sku,
    manufacturerId: `IN-DEL-MITHILA-${item.productId.slice(0, 8).toUpperCase()}`,
    standardizedBarcode: null, // Custom cut yardage is non-GTIN; declared explicitly per Nov 1, 2026 EU 3-PID rule
    itcHs8Digit: (item.hsnCode || "52081200").replace(/\D/g, "").padEnd(8, "0").slice(0, 8),
  };
}

export function getCustomsRegimeDisclosure(params: {
  countryCode: string;
  goodsSubtotalPaise: number;
  buyerTaxId?: string;
}): CustomsRegimeDisclosure {
  const code = (params.countryCode || "IN").trim().toUpperCase();

  if (code === "IN") {
    return {
      countryCode: "IN",
      countryName: "India",
      incoterm: "DOMESTIC_GST",
      headline: "Domestic Express Dispatch from Okhla, New Delhi (5% GST Included)",
      regulatoryNotice:
        "Dispatched within 24–48 business hours via insured surface/air courier. Transit: 1–2 business days Delhi NCR, 2–4 business days metro cities, 4–6 business days rest of India. No customs or octroi charges.",
      requiresBuyerAck: false,
      euThreePidRequired: false,
      estimatedTransitBusinessDays: "2–4 business days",
    };
  }

  if (code === "US") {
    return {
      countryCode: "US",
      countryName: "United States",
      incoterm: "DAP_OR_DDP",
      headline: "US Customs Notice — $800 De Minimis Suspended (Effective Aug 29, 2025)",
      regulatoryNotice:
        "Exported zero-rated (0% Indian IGST under Form RFD-11 LUT) via DHL Express Paperless Trade. Following the suspension of the US $800 Section 321 de minimis exemption, all commercial textile parcels entering the United States are assessed applicable US HTS Chapter 50–60 import duties and carrier clearance fees prior to delivery.",
      requiresBuyerAck: true,
      euThreePidRequired: false,
      estimatedTransitBusinessDays: "4–6 business days via DHL Express",
    };
  }

  if (EU_MEMBER_ISO2.has(code)) {
    return {
      countryCode: code,
      countryName: `European Union (${code})`,
      incoterm: "DAP_OR_DDP",
      headline: "EU Customs Notice — €150 Exemption Repealed (Effective Jul 1, 2026)",
      regulatoryNotice:
        "Exported zero-rated (0% Indian IGST under Form RFD-11 LUT) with mandatory 8-digit HS codes and EU 3-PID customs identifiers. Under Council Regulation (EU) 2026/382, consignments <= €150 incur a €3 flat customs duty per tariff-classification item plus destination EU member-state import VAT collected by DHL Express prior to delivery.",
      requiresBuyerAck: true,
      euThreePidRequired: true,
      estimatedTransitBusinessDays: "4–6 business days via DHL Express",
    };
  }

  if (code === "GB") {
    // Approx £135 in INR paise @ ₹109.40/GBP = 1,476,900 paise (₹14,769)
    const gbpThresholdPaise = 1477000;
    const hasUkVatId = Boolean(
      params.buyerTaxId && /^GB\d{9,12}$/i.test(params.buyerTaxId.trim())
    );
    const belowUkNetpThreshold =
      params.goodsSubtotalPaise < gbpThresholdPaise && !hasUkVatId;

    return {
      countryCode: "GB",
      countryName: "United Kingdom",
      incoterm: "DAP_OR_DDP",
      headline: "UK Customs & £135 NETP Overseas VAT Rule",
      regulatoryNotice:
        "Direct B2C overseas consignments <= £135 require seller-collected UK NETP VAT, whereas consignments > £135 (or UK VAT-registered B2B buyers supplying a valid GB VAT number) clear import VAT and textile duty directly at the UK border via DHL Express.",
      requiresBuyerAck: true,
      blockedForDirectRetail: belowUkNetpThreshold,
      blockReason: belowUkNetpThreshold
        ? "UK direct retail orders under £135 (~₹14,770 / $170) are temporarily paused pending UK NETP VAT registration. Increase your fabric order above £135, enter a valid GB B2B VAT number, or message our cutting desk on WhatsApp (+91 9818555220)."
        : undefined,
      euThreePidRequired: false,
      estimatedTransitBusinessDays: "4–6 business days via DHL Express",
    };
  }

  if (code === "AE") {
    return {
      countryCode: "AE",
      countryName: "United Arab Emirates",
      incoterm: "DAP_OR_DDP",
      headline: "UAE / Dubai Customs Notice 16/2026 & India–UAE Origin Disclosure",
      regulatoryNotice:
        "Exported zero-rated (0% Indian IGST under Form RFD-11 LUT). Under Dubai Customs Notice 16/2026 (Aug 3, 2026), e-commerce parcels up to AED 1,000 CIF qualify for Dubai duty relief while 5% UAE import VAT and standard declaration fees apply at clearance. Qualifying Indian-origin weaves carry origin documentation on the commercial invoice.",
      requiresBuyerAck: true,
      euThreePidRequired: false,
      estimatedTransitBusinessDays: "3–5 business days via DHL Express",
    };
  }

  return {
    countryCode: code,
    countryName: code === "AU" ? "Australia" : code === "CA" ? "Canada" : `International (${code})`,
    incoterm: "DAP_OR_DDP",
    headline: "International Export Under LUT (0% Indian Tax — Destination Duties Apply)",
    regulatoryNotice:
      code === "CA"
        ? "Exported zero-rated from New Delhi via DHL Express. Note Canada's CAD 20 courier de minimis threshold: Canadian GST/HST, textile duty, and DHL clearance fees apply prior to delivery."
        : "Exported zero-rated (0% Indian IGST under Form RFD-11 LUT) from New Delhi via DHL Express Paperless Trade. Destination country import VAT/GST, customs duties, and carrier clearance fees are settled by the recipient prior to delivery.",
    requiresBuyerAck: true,
    euThreePidRequired: false,
    estimatedTransitBusinessDays: "4–7 business days via DHL Express",
  };
}
