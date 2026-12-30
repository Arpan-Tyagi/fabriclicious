export type SupportedCurrency = "INR" | "USD";
export type LengthUnit = "m" | "yd";

export const B2C_MIN_CUT_DM = 5; // 0.5m
export const B2C_MAX_CUT_DM = 199; // 19.9m retail cap (20.0m+ routes to Mithila Enterprises)
export const B2C_VOLUME_TIER_DM = 100; // 10.0m+ unlocks 15% off
export const B2C_VOLUME_DISCOUNT_PCT = 15;
export const REMNANT_MAX_DM = 7; // < 0.8m (0.1m..0.7m)

export const SWATCH_SINGLE_PAISE = 14900; // ₹149.00
export const SWATCH_BOX_5_PAISE = 59900; // ₹599.00 for 5 swatches
export const SWATCH_MIN_ELIGIBLE_CUT_DM = 20; // >= 2.0m cut yardage unlocks 100% swatch credit

export const DOMESTIC_FREE_SHIPPING_THRESHOLD_PAISE = 199900; // ₹1,999.00
export const DOMESTIC_FLAT_SHIPPING_PAISE = 14900; // ₹149.00
export const DOMESTIC_SWATCH_ONLY_SHIPPING_PAISE = 4900; // ₹49.00

export const INTL_FREE_SHIPPING_THRESHOLD_USD_CENTS = 25000; // $250.00
export const INTL_DHL_FLAT_USD_CENTS = 2800; // $28.00
export const COUTURE_OPEN_WIDTH_TUBE_PAISE = 250000; // ₹2,500 carrier oversize upgrade

export const DEFAULT_USD_INR_EFFECTIVE_RATE = 88.6625; // 86.50 mid * 1.025 (250 bps buffer)
export const METERS_TO_YARDS = 1.0936133;
export const SUPPLIER_STATE_CODE = "07"; // Delhi (07AGUPM2548P1ZH)

export interface PricingLineInput {
  id: string;
  productId: string;
  title: string;
  pricePerMeterPaise: number; // Canonical INR paise per meter (for cuts/remnants)
  lengthDm: number; // Integer decimeters (1 dm = 0.1m); ignored when isSwatch=true
  isSwatch: boolean;
  isRemnant?: boolean;
  remnantDiscountPct?: number;
  hsnCode?: string;
}

export interface OrderPricingInput {
  items: PricingLineInput[];
  destinationCountry: string; // ISO-2 e.g. 'IN', 'US', 'DE', 'GB', 'AE'
  destinationStateCode?: string; // 2-digit Indian GST state code e.g. '07' Delhi, '27' Maharashtra
  packagingMode?: "standard_boxed_core" | "couture_open_width_tube";
  availableSwatchCreditPaise?: number;
  currency?: SupportedCurrency;
  effectiveInrPerUsd?: number;
}

export interface PricedLineOutput {
  id: string;
  productId: string;
  title: string;
  isSwatch: boolean;
  isRemnant: boolean;
  lengthDm: number;
  grossPaise: number;
  tradeDiscountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  hsnCode: string;
}

export interface OrderQuote {
  lines: PricedLineOutput[];
  totalCutDm: number;
  swatchCount: number;
  qualifiesForVolumeTier: boolean;
  remainingDmForVolumeTier: number;
  qualifiesForSwatchCredit: boolean;
  remainingDmForSwatchCredit: number;
  cutGrossPaise: number;
  swatchGrossPaise: number;
  grossSubtotalPaise: number;
  tradeDiscountPaise: number;
  taxableGoodsPaise: number;
  shippingPaise: number;
  openWidthSurchargePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalTaxPaise: number;
  invoiceTotalBeforeCreditPaise: number;
  appliedSwatchCreditPaise: number;
  netPayablePaise: number;
  isExportLut: boolean;
  supplyClassification: "INTRA_STATE_DELHI" | "INTER_STATE_INDIA" | "EXPORT_LUT_ZERO_RATED";
  displayCurrency: SupportedCurrency;
  effectiveInrPerUsd: number;
  payableMinorUnits: number; // Paise when INR; USD cents when USD
}

export function metersToDecimeters(meters: number): number {
  return Math.round(meters * 10);
}

export function decimetersToMeters(lengthDm: number): number {
  return Math.round(lengthDm) / 10;
}

export function clampRetailCutDm(lengthDm: number, maxBoltDm?: number): number {
  const cap =
    maxBoltDm !== undefined
      ? Math.min(B2C_MAX_CUT_DM, Math.max(B2C_MIN_CUT_DM, Math.floor(maxBoltDm)))
      : B2C_MAX_CUT_DM;
  return Math.min(cap, Math.max(B2C_MIN_CUT_DM, Math.round(lengthDm)));
}

export function formatLengthFromDm(
  lengthDm: number,
  unit: LengthUnit = "m"
): string {
  const meters = decimetersToMeters(lengthDm);
  if (unit === "yd") {
    const yards = meters * METERS_TO_YARDS;
    return `${yards.toFixed(2)} yd`;
  }
  return `${meters.toFixed(1)} m`;
}

export function formatRateUnitLabel(unit: LengthUnit = "m"): string {
  return unit === "yd" ? "/ yd" : "/ m";
}

export function convertRatePerMeterToUnitPaise(
  pricePerMeterPaise: number,
  unit: LengthUnit = "m"
): number {
  if (unit === "yd") {
    // 1 yard = 0.9144 meters -> price per yard = price per meter / 1.0936133
    return Math.round(pricePerMeterPaise / METERS_TO_YARDS);
  }
  return Math.round(pricePerMeterPaise);
}

export function convertPaiseToUsdCents(
  paise: number,
  effectiveInrPerUsd: number = DEFAULT_USD_INR_EFFECTIVE_RATE
): number {
  const safeRate =
    effectiveInrPerUsd > 0 ? effectiveInrPerUsd : DEFAULT_USD_INR_EFFECTIVE_RATE;
  // paise / 100 = INR; INR / rate = USD; USD * 100 = USD cents -> paise / rate
  return Math.max(0, Math.round(paise / safeRate));
}

export function formatMoneyFromPaise(
  paise: number,
  currency: SupportedCurrency = "INR",
  effectiveInrPerUsd: number = DEFAULT_USD_INR_EFFECTIVE_RATE
): string {
  if (currency === "USD") {
    const cents = convertPaiseToUsdCents(paise, effectiveInrPerUsd);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(cents / 100);
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.round(paise) / 100);
}

export function calculateSwatchBundlePaise(swatchCount: number): number {
  if (swatchCount <= 0) return 0;
  const boxesOfFive = Math.floor(swatchCount / 5);
  const remainder = swatchCount % 5;
  const remainderCost = Math.min(
    remainder * SWATCH_SINGLE_PAISE,
    SWATCH_BOX_5_PAISE
  );
  return boxesOfFive * SWATCH_BOX_5_PAISE + remainderCost;
}

export function calculateOrderQuote(input: OrderPricingInput): OrderQuote {
  const country = (input.destinationCountry || "IN").trim().toUpperCase();
  const stateCode = (input.destinationStateCode || SUPPLIER_STATE_CODE).trim();
  const isExportLut = country !== "IN";
  const isIntraStateDelhi = !isExportLut && stateCode === SUPPLIER_STATE_CODE;
  const supplyClassification = isExportLut
    ? "EXPORT_LUT_ZERO_RATED"
    : isIntraStateDelhi
      ? "INTRA_STATE_DELHI"
      : "INTER_STATE_INDIA";

  const displayCurrency: SupportedCurrency = input.currency || "INR";
  const effectiveInrPerUsd =
    input.effectiveInrPerUsd && input.effectiveInrPerUsd > 0
      ? input.effectiveInrPerUsd
      : DEFAULT_USD_INR_EFFECTIVE_RATE;

  const cutItems = input.items.filter((i) => !i.isSwatch);
  const swatchItems = input.items.filter((i) => i.isSwatch);

  const totalCutDm = cutItems.reduce(
    (sum, item) => sum + Math.max(0, Math.round(item.lengthDm)),
    0
  );
  const swatchCount = swatchItems.length;

  // Automatic 15% off applies to non-remnant continuous cuts when total cut meterage >= 10.0m (100 dm)
  const regularCutDm = cutItems
    .filter((i) => !i.isRemnant)
    .reduce((sum, item) => sum + Math.max(0, Math.round(item.lengthDm)), 0);
  const qualifiesForVolumeTier = regularCutDm >= B2C_VOLUME_TIER_DM;
  const remainingDmForVolumeTier = Math.max(0, B2C_VOLUME_TIER_DM - regularCutDm);

  const qualifiesForSwatchCredit = totalCutDm >= SWATCH_MIN_ELIGIBLE_CUT_DM;
  const remainingDmForSwatchCredit = Math.max(
    0,
    SWATCH_MIN_ELIGIBLE_CUT_DM - totalCutDm
  );

  const lines: PricedLineOutput[] = [];
  let cutGrossPaise = 0;
  let tradeDiscountPaise = 0;
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;

  for (const item of cutItems) {
    const dm = Math.max(1, Math.round(item.lengthDm));
    if (!item.isRemnant && (dm < B2C_MIN_CUT_DM || dm > B2C_MAX_CUT_DM)) {
      throw new Error(
        `Retail cut length ${decimetersToMeters(dm)}m must be between 0.5m and 19.9m`
      );
    }

    const baseLinePaise = Math.round((item.pricePerMeterPaise * dm) / 10);
    const pct =
      item.isRemnant && item.remnantDiscountPct
        ? Math.min(80, Math.max(0, Math.round(item.remnantDiscountPct)))
        : 0;
    const grossPaise =
      pct > 0 ? Math.round((baseLinePaise * (100 - pct)) / 100) : baseLinePaise;

    const lineDiscountPaise =
      !item.isRemnant && qualifiesForVolumeTier
        ? Math.round((grossPaise * B2C_VOLUME_DISCOUNT_PCT) / 100)
        : 0;

    const taxablePaise = Math.max(0, grossPaise - lineDiscountPaise);
    let lineCgst = 0;
    let lineSgst = 0;
    let lineIgst = 0;

    if (!isExportLut) {
      // Uniform 5% GST 2.0 rate on unstitched fabrics (Chapters 50-60)
      const totalLineGst = Math.round((taxablePaise * 5) / 100);
      if (isIntraStateDelhi) {
        lineCgst = Math.floor(totalLineGst / 2);
        lineSgst = totalLineGst - lineCgst;
      } else {
        lineIgst = totalLineGst;
      }
    }

    cutGrossPaise += grossPaise;
    tradeDiscountPaise += lineDiscountPaise;
    cgstPaise += lineCgst;
    sgstPaise += lineSgst;
    igstPaise += lineIgst;

    lines.push({
      id: item.id,
      productId: item.productId,
      title: item.title,
      isSwatch: false,
      isRemnant: Boolean(item.isRemnant),
      lengthDm: dm,
      grossPaise,
      tradeDiscountPaise: lineDiscountPaise,
      taxablePaise,
      cgstPaise: lineCgst,
      sgstPaise: lineSgst,
      igstPaise: lineIgst,
      hsnCode: item.hsnCode || "52081200",
    });
  }

  // Bundle swatch pricing: ₹149 single / ₹599 per 5-swatch box
  const swatchGrossPaise = calculateSwatchBundlePaise(swatchCount);
  if (swatchCount > 0) {
    let allocatedSwatchPaise = 0;
    swatchItems.forEach((item, idx) => {
      const share =
        idx === swatchCount - 1
          ? swatchGrossPaise - allocatedSwatchPaise
          : Math.floor(swatchGrossPaise / swatchCount);
      allocatedSwatchPaise += share;

      let sCgst = 0;
      let sSgst = 0;
      let sIgst = 0;
      if (!isExportLut) {
        const sTax = Math.round((share * 5) / 100);
        if (isIntraStateDelhi) {
          sCgst = Math.floor(sTax / 2);
          sSgst = sTax - sCgst;
        } else {
          sIgst = sTax;
        }
      }
      cgstPaise += sCgst;
      sgstPaise += sSgst;
      igstPaise += sIgst;

      lines.push({
        id: item.id,
        productId: item.productId,
        title: item.title,
        isSwatch: true,
        isRemnant: false,
        lengthDm: 1,
        grossPaise: share,
        tradeDiscountPaise: 0,
        taxablePaise: share,
        cgstPaise: sCgst,
        sgstPaise: sSgst,
        igstPaise: sIgst,
        hsnCode: item.hsnCode || "52081200",
      });
    });
  }

  const grossSubtotalPaise = cutGrossPaise + swatchGrossPaise;
  const taxableGoodsPaise = Math.max(0, grossSubtotalPaise - tradeDiscountPaise);

  // Shipping fee calculation
  let baseShippingPaise = 0;
  if (input.items.length > 0) {
    if (!isExportLut) {
      if (taxableGoodsPaise >= DOMESTIC_FREE_SHIPPING_THRESHOLD_PAISE) {
        baseShippingPaise = 0;
      } else if (cutItems.length === 0 && swatchCount > 0) {
        baseShippingPaise = DOMESTIC_SWATCH_ONLY_SHIPPING_PAISE;
      } else {
        baseShippingPaise = DOMESTIC_FLAT_SHIPPING_PAISE;
      }
    } else {
      const goodsUsdCents = convertPaiseToUsdCents(
        taxableGoodsPaise,
        effectiveInrPerUsd
      );
      if (goodsUsdCents >= INTL_FREE_SHIPPING_THRESHOLD_USD_CENTS) {
        baseShippingPaise = 0;
      } else {
        baseShippingPaise = Math.round(
          INTL_DHL_FLAT_USD_CENTS * effectiveInrPerUsd
        );
      }
    }
  }

  const openWidthSurchargePaise =
    input.packagingMode === "couture_open_width_tube" && totalCutDm > 30
      ? COUTURE_OPEN_WIDTH_TUBE_PAISE
      : 0;

  const shippingPaise = baseShippingPaise + openWidthSurchargePaise;

  // Composite supply rule under CGST Sec. 8: freight follows principal textile supply rate (5% domestic, 0% export LUT)
  if (!isExportLut && shippingPaise > 0) {
    const shipGst = Math.round((shippingPaise * 5) / 100);
    if (isIntraStateDelhi) {
      const sCgst = Math.floor(shipGst / 2);
      cgstPaise += sCgst;
      sgstPaise += shipGst - sCgst;
    } else {
      igstPaise += shipGst;
    }
  }

  const totalTaxPaise = cgstPaise + sgstPaise + igstPaise;
  const invoiceTotalBeforeCreditPaise =
    taxableGoodsPaise + shippingPaise + totalTaxPaise;

  // Post-tax Swatch Credit deduction (strictly requires >= 2.0m = 20 dm cut yardage)
  const requestedCredit = Math.max(
    0,
    Math.round(input.availableSwatchCreditPaise || 0)
  );
  const appliedSwatchCreditPaise = qualifiesForSwatchCredit
    ? Math.min(requestedCredit, invoiceTotalBeforeCreditPaise)
    : 0;

  const netPayablePaise = Math.max(
    0,
    invoiceTotalBeforeCreditPaise - appliedSwatchCreditPaise
  );

  const payableMinorUnits =
    displayCurrency === "USD"
      ? convertPaiseToUsdCents(netPayablePaise, effectiveInrPerUsd)
      : netPayablePaise;

  return {
    lines,
    totalCutDm,
    swatchCount,
    qualifiesForVolumeTier,
    remainingDmForVolumeTier,
    qualifiesForSwatchCredit,
    remainingDmForSwatchCredit,
    cutGrossPaise,
    swatchGrossPaise,
    grossSubtotalPaise,
    tradeDiscountPaise,
    taxableGoodsPaise,
    shippingPaise,
    openWidthSurchargePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    totalTaxPaise,
    invoiceTotalBeforeCreditPaise,
    appliedSwatchCreditPaise,
    netPayablePaise,
    isExportLut,
    supplyClassification,
    displayCurrency,
    effectiveInrPerUsd,
    payableMinorUnits,
  };
}
