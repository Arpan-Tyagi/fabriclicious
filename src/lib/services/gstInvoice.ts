/**
 * GST 2.0 (CGST Rule 46, Section 34 Credit Notes & Form RFD-11 Export LUT) Tax Engine
 *
 * Statutory Rules Enforced:
 * 1. Unstitched Fabrics (HSN Chapters 50-60), Sarees, Dress Materials: Flat 5% GST.
 * 2. Stitched Apparel (HSN Chapters 61-63): 5% if unit value <= ₹2,500; 18% if > ₹2,500.
 * 3. Upfront 10m+ (100-199 dm) 15% trade discount reduces taxable value before GST (CGST Sec 15(3)(a)).
 * 4. Swatch credits apply post-tax as a store-credit settlement adjustment.
 * 5. Consecutive FY Invoice Numbering: <= 16 chars (e.g., FL/26-27/00001).
 * 6. Intra-State Delhi (07): CGST 2.5% + SGST 2.5%; Inter-State: IGST 5.0%.
 * 7. International Commercial Export (Sec 16 IGST Act / Form RFD-11 LUT / CSB-V): 0.0% IGST + verbatim Rule 46 endorsement.
 * 8. Post-Invoice Refunds: Section 34 GST Credit Note linked to original invoice.
 */

export const SUPPLIER_LEGAL_NAME = "Mithila Enterprises (Trade Div: Fabriclicious)";
export const SUPPLIER_GSTIN = "07AGUPM2548P1ZH";
export const SUPPLIER_STATE_CODE = "07";
export const SUPPLIER_REGISTERED_ADDRESS =
  "X-3458/7, Street-1, Raghubar Pura-2, Gandhi Nagar, Delhi - 110031";
export const SUPPLIER_WAREHOUSE_ADDRESS =
  "TA-106, Okhla Estate Marg, Tughlakabad Extension, Alaknanda, New Delhi - 110019";

export const VERBATIM_RULE46_EXPORT_LUT_ENDORSEMENT =
  "SUPPLY MEANT FOR EXPORT/SUPPLY TO SEZ UNIT OR SEZ DEVELOPER FOR AUTHORISED OPERATIONS UNDER BOND OR LETTER OF UNDERTAKING WITHOUT PAYMENT OF INTEGRATED TAX";

export type HsnChapterCategory = "unstitched_fabric" | "stitched_apparel";

export interface InvoiceLineItemInput {
  description: string;
  hsnCode: string; // 4, 6, or 8 digits (8-digit ITC-HS mandatory on export LUT)
  categoryType: HsnChapterCategory;
  quantity: number; // meters, decimeters/10, or pieces
  unitOfMeasure: "MTR" | "PCS";
  unitTaxableValuePaise: number; // Net unit value after upfront trade discount, in paise
}

export interface ComputedTaxLine extends InvoiceLineItemInput {
  totalTaxablePaise: number;
  gstRatePercent: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  lineTotalWithTaxPaise: number;
}

export interface Rule46InvoicePayload {
  invoiceNumber: string; // <= 16 chars
  invoiceDateIso: string;
  financialYear: string; // e.g., "26-27"
  supplierGstin: string;
  supplierLegalName: string;
  supplierAddress: string;
  supplierStateCode: string;
  buyerName: string;
  buyerGstin?: string;
  buyerBillingAddress: string;
  placeOfSupplyStateCode: string;
  destinationCountry: string;
  isExportUnderLut: boolean;
  lutArn?: string;
  lutFilingDateIso?: string;
  exportEndorsement?: string;
  shippingBillMode?: "CSB-V" | "DOMESTIC";
  rule34FxInrRate?: number;
  reverseCharge: "No";
  lines: ComputedTaxLine[];
  totalTaxablePaise: number;
  totalCgstPaise: number;
  totalSgstPaise: number;
  totalIgstPaise: number;
  swatchCreditAdjustmentPaise: number;
  grandTotalPaise: number;
}

export interface Section34CreditNotePayload {
  creditNoteNumber: string; // <= 16 chars, e.g. CN/26-27/00001
  creditNoteDateIso: string;
  originalInvoiceNumber: string;
  originalInvoiceDateIso: string;
  reason: "cut_boundary_cancellation" | "post_delivery_defect_return" | "price_adjustment";
  supplierGstin: string;
  buyerName: string;
  placeOfSupplyStateCode: string;
  destinationCountry?: string;
  refundedLines: ComputedTaxLine[];
  reversedTaxablePaise: number;
  reversedCgstPaise: number;
  reversedSgstPaise: number;
  reversedIgstPaise: number;
  totalRefundPaise: number;
}

export function determineGstRate(
  categoryType: HsnChapterCategory,
  unitTaxableValuePaise: number,
  isExportUnderLut = false
): number {
  if (isExportUnderLut) {
    return 0;
  }
  if (categoryType === "unstitched_fabric") {
    return 5;
  }
  return unitTaxableValuePaise <= 250000 ? 5 : 18;
}

export function normalizeItcHs8Digit(hsnCode: string): string {
  const digits = (hsnCode || "").replace(/\D/g, "");
  if (digits.length >= 8) return digits.slice(0, 8);
  if (digits.length === 0) return "52081200";
  return digits.padEnd(8, "0");
}

export function getIndianFinancialYearShort(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const monthZeroIndexed = date.getUTCMonth(); // 0=Jan .. 3=Apr
  const startYear = monthZeroIndexed >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  return `${String(startYear % 100).padStart(2, "0")}-${String(endYear % 100).padStart(2, "0")}`;
}

export function formatRule46InvoiceNumber(
  prefix: "FL" | "FAB" | "CN",
  financialYearShort: string,
  sequenceNumber: number
): string {
  if (!/^\d{2}-\d{2}$/.test(financialYearShort)) {
    throw new Error(
      `Invalid FY format "${financialYearShort}". Expected YY-YY (e.g. 26-27).`
    );
  }
  const padWidth = prefix === "FAB" ? 6 : 5;
  const maxSeq = prefix === "FAB" ? 999999 : 99999;
  if (
    !Number.isInteger(sequenceNumber) ||
    sequenceNumber < 1 ||
    sequenceNumber > maxSeq
  ) {
    throw new Error(
      `Sequence number out of bounds for <=16 char Rule 46 limit.`
    );
  }
  const formatted = `${prefix}/${financialYearShort}/${String(sequenceNumber).padStart(padWidth, "0")}`;
  if (formatted.length > 16) {
    throw new Error(
      `CGST Rule 46 Violation: Invoice number "${formatted}" exceeds 16 characters.`
    );
  }
  return formatted;
}

export function computeItemTax(
  item: InvoiceLineItemInput,
  supplierStateCode: string,
  placeOfSupplyStateCode: string,
  destinationCountry = "IN"
): ComputedTaxLine {
  const isExport = destinationCountry.trim().toUpperCase() !== "IN";
  const rate = determineGstRate(
    item.categoryType,
    item.unitTaxableValuePaise,
    isExport
  );
  const totalTaxablePaise = Math.round(
    item.quantity * item.unitTaxableValuePaise
  );
  const totalTaxPaise = Math.round((totalTaxablePaise * rate) / 100);

  const isIntraState =
    !isExport && supplierStateCode.trim() === placeOfSupplyStateCode.trim();
  const cgstPaise = isExport
    ? 0
    : isIntraState
      ? Math.floor(totalTaxPaise / 2)
      : 0;
  const sgstPaise = isExport
    ? 0
    : isIntraState
      ? totalTaxPaise - cgstPaise
      : 0;
  const igstPaise = isExport || isIntraState ? 0 : totalTaxPaise;

  return {
    ...item,
    hsnCode: isExport ? normalizeItcHs8Digit(item.hsnCode) : item.hsnCode,
    totalTaxablePaise,
    gstRatePercent: rate,
    cgstPaise,
    sgstPaise,
    igstPaise,
    lineTotalWithTaxPaise: totalTaxablePaise + cgstPaise + sgstPaise + igstPaise,
  };
}

export function buildRule46Invoice(params: {
  financialYear: string;
  sequenceNumber: number;
  invoiceNumberOverride?: string;
  invoiceDateIso: string;
  supplierGstin?: string;
  supplierLegalName?: string;
  supplierAddress?: string;
  supplierStateCode?: string;
  buyerName: string;
  buyerGstin?: string;
  buyerBillingAddress: string;
  placeOfSupplyStateCode: string;
  destinationCountry?: string;
  lutArn?: string;
  lutFilingDateIso?: string;
  rule34FxInrRate?: number;
  swatchCreditAdjustmentPaise?: number;
  items: InvoiceLineItemInput[];
}): Rule46InvoicePayload {
  const destinationCountry = (params.destinationCountry || "IN")
    .trim()
    .toUpperCase();
  const isExportUnderLut = destinationCountry !== "IN";
  const supplierStateCode = params.supplierStateCode || SUPPLIER_STATE_CODE;

  const invoiceNumber =
    params.invoiceNumberOverride ||
    formatRule46InvoiceNumber(
      "FL",
      params.financialYear,
      params.sequenceNumber
    );

  if (invoiceNumber.length > 16) {
    throw new Error(
      `CGST Rule 46 Violation: Invoice number "${invoiceNumber}" exceeds 16 chars.`
    );
  }

  const lines = params.items.map((item) =>
    computeItemTax(
      item,
      supplierStateCode,
      params.placeOfSupplyStateCode,
      destinationCountry
    )
  );

  const totalTaxablePaise = lines.reduce(
    (acc, l) => acc + l.totalTaxablePaise,
    0
  );
  const totalCgstPaise = lines.reduce((acc, l) => acc + l.cgstPaise, 0);
  const totalSgstPaise = lines.reduce((acc, l) => acc + l.sgstPaise, 0);
  const totalIgstPaise = lines.reduce((acc, l) => acc + l.igstPaise, 0);
  const grossInvoicePaise =
    totalTaxablePaise + totalCgstPaise + totalSgstPaise + totalIgstPaise;
  const swatchCreditAdjustmentPaise = Math.min(
    Math.max(0, Math.round(params.swatchCreditAdjustmentPaise || 0)),
    grossInvoicePaise
  );

  return {
    invoiceNumber,
    invoiceDateIso: params.invoiceDateIso,
    financialYear: params.financialYear,
    supplierGstin: params.supplierGstin || SUPPLIER_GSTIN,
    supplierLegalName: params.supplierLegalName || SUPPLIER_LEGAL_NAME,
    supplierAddress: params.supplierAddress || SUPPLIER_REGISTERED_ADDRESS,
    supplierStateCode,
    buyerName: params.buyerName,
    buyerGstin: params.buyerGstin,
    buyerBillingAddress: params.buyerBillingAddress,
    placeOfSupplyStateCode: isExportUnderLut
      ? "96" // CBIC Other Country code
      : params.placeOfSupplyStateCode,
    destinationCountry,
    isExportUnderLut,
    lutArn: isExportUnderLut
      ? params.lutArn || process.env.EXPORT_LUT_ARN || "LUT-RFD11-FY26-27"
      : undefined,
    lutFilingDateIso: isExportUnderLut
      ? params.lutFilingDateIso || "2026-04-01"
      : undefined,
    exportEndorsement: isExportUnderLut
      ? VERBATIM_RULE46_EXPORT_LUT_ENDORSEMENT
      : undefined,
    shippingBillMode: isExportUnderLut ? "CSB-V" : "DOMESTIC",
    rule34FxInrRate: isExportUnderLut
      ? params.rule34FxInrRate || 86.5
      : undefined,
    reverseCharge: "No",
    lines,
    totalTaxablePaise,
    totalCgstPaise,
    totalSgstPaise,
    totalIgstPaise,
    swatchCreditAdjustmentPaise,
    grandTotalPaise: grossInvoicePaise - swatchCreditAdjustmentPaise,
  };
}

export function buildSection34CreditNote(params: {
  financialYear: string;
  sequenceNumber: number;
  creditNoteDateIso: string;
  originalInvoice: Rule46InvoicePayload;
  reason: Section34CreditNotePayload["reason"];
  refundItems: InvoiceLineItemInput[];
}): Section34CreditNotePayload {
  const creditNoteNumber = formatRule46InvoiceNumber(
    "CN",
    params.financialYear,
    params.sequenceNumber
  );

  const refundedLines = params.refundItems.map((item) =>
    computeItemTax(
      item,
      params.originalInvoice.supplierStateCode,
      params.originalInvoice.placeOfSupplyStateCode,
      params.originalInvoice.destinationCountry
    )
  );

  const reversedTaxablePaise = refundedLines.reduce(
    (acc, l) => acc + l.totalTaxablePaise,
    0
  );
  const reversedCgstPaise = refundedLines.reduce(
    (acc, l) => acc + l.cgstPaise,
    0
  );
  const reversedSgstPaise = refundedLines.reduce(
    (acc, l) => acc + l.sgstPaise,
    0
  );
  const reversedIgstPaise = refundedLines.reduce(
    (acc, l) => acc + l.igstPaise,
    0
  );

  return {
    creditNoteNumber,
    creditNoteDateIso: params.creditNoteDateIso,
    originalInvoiceNumber: params.originalInvoice.invoiceNumber,
    originalInvoiceDateIso: params.originalInvoice.invoiceDateIso,
    reason: params.reason,
    supplierGstin: params.originalInvoice.supplierGstin,
    buyerName: params.originalInvoice.buyerName,
    placeOfSupplyStateCode: params.originalInvoice.placeOfSupplyStateCode,
    destinationCountry: params.originalInvoice.destinationCountry,
    refundedLines,
    reversedTaxablePaise,
    reversedCgstPaise,
    reversedSgstPaise,
    reversedIgstPaise,
    totalRefundPaise:
      reversedTaxablePaise +
      reversedCgstPaise +
      reversedSgstPaise +
      reversedIgstPaise,
  };
}

export const generateTaxInvoice = buildRule46Invoice;
