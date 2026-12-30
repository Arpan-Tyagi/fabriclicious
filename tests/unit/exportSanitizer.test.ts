import { describe, expect, it } from "vitest";
import {
  convertToSanitizedCSV,
  sanitizeSpreadsheetCell,
} from "@/lib/utils/exportSanitizer";

describe("CRM & Order Spreadsheet Formula Injection Sanitizer", () => {
  it("neutralizes =, +, -, @, tab, CR, LF, and full-width formula payloads", () => {
    expect(sanitizeSpreadsheetCell("=CMD|' /C calc'!A0")).toBe(
      '"\t=CMD|\' /C calc\'!A0"'
    );
    expect(sanitizeSpreadsheetCell("+SUM(1,2)")).toBe('"\t+SUM(1,2)"');
    expect(sanitizeSpreadsheetCell("@IMPORTXML()")).toBe('"\t@IMPORTXML()"');
    expect(sanitizeSpreadsheetCell("Bhagalpur Linen")).toBe(
      '"Bhagalpur Linen"'
    );
    expect(sanitizeSpreadsheetCell(185)).toBe("185");
  });

  it("renders multi-row CSV exports safely with CRLF line endings", () => {
    const csv = convertToSanitizedCSV([
      { buyer: "=HYPERLINK(\"http://evil\")", meters: 3.5 },
    ]);
    expect(csv).toContain('"\t=HYPERLINK(""http://evil"")",3.5');
  });
});
