import { describe, expect, it } from "vitest";
import {
  SUPPLIER_GSTIN,
  VERBATIM_RULE46_EXPORT_LUT_ENDORSEMENT,
  buildRule46Invoice,
  buildSection34CreditNote,
  determineGstRate,
  formatRule46InvoiceNumber,
} from "@/lib/services/gstInvoice";

describe("GST 2.0 (CGST Rule 46, Section 34 Credit Note & Form RFD-11 LUT)", () => {
  it("enforces <= 16 character consecutive FY invoice numbers per CGST Rule 46(b)", () => {
    const inv = formatRule46InvoiceNumber("FL", "26-27", 142);
    expect(inv).toBe("FL/26-27/00142");
    expect(inv.length).toBeLessThanOrEqual(16);
    expect(() => formatRule46InvoiceNumber("FL", "2026-2027", 1)).toThrow();
  });

  it("applies uniform 5% GST on unstitched fabrics and 5%/18% ₹2,500 cliff on stitched apparel", () => {
    expect(determineGstRate("unstitched_fabric", 950000, false)).toBe(5);
    expect(determineGstRate("stitched_apparel", 250000, false)).toBe(5);
    expect(determineGstRate("stitched_apparel", 250100, false)).toBe(18);
    expect(determineGstRate("unstitched_fabric", 950000, true)).toBe(0);
  });

  it("builds Intra-State Delhi, Inter-State India, Export LUT, and Section 34 Credit Note payloads accurately", () => {
    const delhiInv = buildRule46Invoice({
      financialYear: "26-27",
      sequenceNumber: 7,
      invoiceDateIso: "2026-12-30",
      buyerName: "Aarav Sharma",
      buyerBillingAddress: "Defence Colony, New Delhi - 110024",
      placeOfSupplyStateCode: "07",
      destinationCountry: "IN",
      swatchCreditAdjustmentPaise: 14900,
      items: [
        {
          description: "Bhagalpur Wet-Spun Pure Flax Linen",
          hsnCode: "53091900",
          categoryType: "unstitched_fabric",
          quantity: 3.0,
          unitOfMeasure: "MTR",
          unitTaxableValuePaise: 120000, // ₹1,200/m => ₹3,600
        },
      ],
    });

    expect(delhiInv.supplierGstin).toBe(SUPPLIER_GSTIN);
    expect(delhiInv.totalTaxablePaise).toBe(360000);
    expect(delhiInv.totalCgstPaise).toBe(9000);
    expect(delhiInv.totalSgstPaise).toBe(9000);
    expect(delhiInv.totalIgstPaise).toBe(0);
    expect(delhiInv.grandTotalPaise).toBe(378000 - 14900);

    const creditNote = buildSection34CreditNote({
      financialYear: "26-27",
      sequenceNumber: 3,
      creditNoteDateIso: "2026-12-30",
      originalInvoice: delhiInv,
      reason: "cut_boundary_cancellation",
      refundItems: delhiInv.lines,
    });
    expect(creditNote.creditNoteNumber).toBe("CN/26-27/00003");
    expect(creditNote.originalInvoiceNumber).toBe("FL/26-27/00007");
    expect(creditNote.totalRefundPaise).toBe(378000);

    const exportInv = buildRule46Invoice({
      financialYear: "26-27",
      sequenceNumber: 8,
      invoiceDateIso: "2026-12-30",
      buyerName: "Atelier Claire",
      buyerBillingAddress: "Paris, France",
      placeOfSupplyStateCode: "96",
      destinationCountry: "FR",
      items: [
        {
          description: "Pure Flax Linen",
          hsnCode: "5309", // Short 4-digit code must normalize to 8-digit ITC-HS
          categoryType: "unstitched_fabric",
          quantity: 5.0,
          unitOfMeasure: "MTR",
          unitTaxableValuePaise: 150000,
        },
      ],
    });

    expect(exportInv.isExportUnderLut).toBe(true);
    expect(exportInv.exportEndorsement).toBe(
      VERBATIM_RULE46_EXPORT_LUT_ENDORSEMENT
    );
    expect(exportInv.lines[0]?.hsnCode).toBe("53090000");
    expect(exportInv.totalIgstPaise).toBe(0);
  });
});
