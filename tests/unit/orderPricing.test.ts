import { describe, expect, it } from "vitest";
import {
  SWATCH_BOX_5_PAISE,
  SWATCH_SINGLE_PAISE,
  calculateOrderQuote,
  calculateSwatchBundlePaise,
  clampRetailCutDm,
  convertPaiseToUsdCents,
  convertRatePerMeterToUnitPaise,
  formatLengthFromDm,
  metersToDecimeters,
} from "@/lib/domain/orderPricing";

describe("OrderPricing Deep Module — Integer Decimeter & Paise Invariants", () => {
  it("converts fractional meters to integer decimeters without IEEE-754 drift", () => {
    expect(metersToDecimeters(0.1 + 0.2)).toBe(3);
    expect(metersToDecimeters(2.7)).toBe(27);
    expect(clampRetailCutDm(2)).toBe(5); // 0.5m minimum
    expect(clampRetailCutDm(250)).toBe(199); // 19.9m retail maximum
    expect(clampRetailCutDm(120, 84)).toBe(84); // Clamped to bolt availability
  });

  it("prices swatches at ₹149 single and ₹599 for a 5-swatch discovery box", () => {
    expect(calculateSwatchBundlePaise(1)).toBe(SWATCH_SINGLE_PAISE);
    expect(calculateSwatchBundlePaise(3)).toBe(3 * SWATCH_SINGLE_PAISE);
    expect(calculateSwatchBundlePaise(4)).toBe(4 * SWATCH_SINGLE_PAISE); // ₹596 < ₹599
    expect(calculateSwatchBundlePaise(5)).toBe(SWATCH_BOX_5_PAISE); // ₹599 bundle!
    expect(calculateSwatchBundlePaise(6)).toBe(
      SWATCH_BOX_5_PAISE + SWATCH_SINGLE_PAISE
    );
  });

  it("applies automatic 15% pre-tax trade discount at >= 10.0m (100 dm) and excludes remnants from double discounting", () => {
    const quote = calculateOrderQuote({
      items: [
        {
          id: "linen-cut",
          productId: "p-linen",
          title: "Bhagalpur Pure Flax Linen",
          pricePerMeterPaise: 100000, // ₹1,000/m
          lengthDm: 100, // 10.0m => ₹10,000 gross
          isSwatch: false,
          hsnCode: "53091900",
        },
        {
          id: "remnant-1",
          productId: "p-wool",
          title: "Merino Remnant Piece",
          pricePerMeterPaise: 200000, // ₹2,000/m
          lengthDm: 6, // 0.6m => ₹1,200 gross -> 25% remnant off = ₹900
          isSwatch: false,
          isRemnant: true,
          remnantDiscountPct: 25,
          hsnCode: "51121100",
        },
      ],
      destinationCountry: "IN",
      destinationStateCode: "07", // Intra-state Delhi
    });

    expect(quote.qualifiesForVolumeTier).toBe(true);
    // 15% applies strictly to the ₹10,000 regular cut = ₹1,500 (150,000 paise)
    expect(quote.tradeDiscountPaise).toBe(150000);
    // Taxable goods = ₹8,500 + ₹900 = ₹9,400 (940,000 paise)
    expect(quote.taxableGoodsPaise).toBe(940000);
    // Free domestic shipping >= ₹1,999
    expect(quote.shippingPaise).toBe(0);
    // Intra-state Delhi 5% GST split equally: 2.5% CGST (₹235) + 2.5% SGST (₹235), 0 IGST
    expect(quote.cgstPaise).toBe(23500);
    expect(quote.sgstPaise).toBe(23500);
    expect(quote.igstPaise).toBe(0);
    expect(quote.netPayablePaise).toBe(987000);
  });

  it("unlocks 100% swatch credit post-tax only when cut yardage >= 2.0m (20 dm)", () => {
    const under2m = calculateOrderQuote({
      items: [
        {
          id: "cut-15dm",
          productId: "p1",
          title: "Cotton Poplin",
          pricePerMeterPaise: 90000,
          lengthDm: 15, // 1.5m (< 2.0m)
          isSwatch: false,
        },
      ],
      destinationCountry: "IN",
      destinationStateCode: "27", // Maharashtra (Inter-state IGST)
      availableSwatchCreditPaise: 59900,
    });
    expect(under2m.qualifiesForSwatchCredit).toBe(false);
    expect(under2m.appliedSwatchCreditPaise).toBe(0);
    expect(under2m.igstPaise).toBeGreaterThan(0);
    expect(under2m.cgstPaise).toBe(0);

    const at25dm = calculateOrderQuote({
      items: [
        {
          id: "cut-25dm",
          productId: "p1",
          title: "Cotton Poplin",
          pricePerMeterPaise: 90000,
          lengthDm: 25, // 2.5m => ₹2,250 (>= ₹1,999 free shipping & >= 2.0m swatch credit)
          isSwatch: false,
        },
      ],
      destinationCountry: "IN",
      destinationStateCode: "27",
      availableSwatchCreditPaise: 59900,
    });
    expect(at25dm.qualifiesForSwatchCredit).toBe(true);
    expect(at25dm.appliedSwatchCreditPaise).toBe(59900);
    expect(at25dm.netPayablePaise).toBe(
      at25dm.invoiceTotalBeforeCreditPaise - 59900
    );
  });

  it("zero-rates Indian IGST on international Export LUT orders and converts USD & Yards accurately", () => {
    const exportQuote = calculateOrderQuote({
      items: [
        {
          id: "linen-us",
          productId: "p-linen",
          title: "Flax Linen",
          pricePerMeterPaise: 150000,
          lengthDm: 40, // 4.0m => ₹6,000
          isSwatch: false,
        },
      ],
      destinationCountry: "US",
      currency: "USD",
      effectiveInrPerUsd: 88.6625,
    });

    expect(exportQuote.isExportLut).toBe(true);
    expect(exportQuote.supplyClassification).toBe("EXPORT_LUT_ZERO_RATED");
    expect(exportQuote.totalTaxPaise).toBe(0);
    expect(exportQuote.igstPaise).toBe(0);
    expect(formatLengthFromDm(10, "yd")).toBe("1.09 yd");
    expect(convertRatePerMeterToUnitPaise(109361, "yd")).toBe(100000);
    expect(convertPaiseToUsdCents(886625, 88.6625)).toBe(10000); // $100.00
  });
});
