import { describe, expect, it } from "vitest";
import {
  calculateParcelVolumetricProfile,
  getCustomsRegimeDisclosure,
} from "@/lib/domain/textileLogistics";

describe("Textile Volumetric Logistics & 2026 Global Customs Engine", () => {
  it("packs > 3.0m cuts in an 84–85 cm double-fold boxed kraft core under DHL's 100 cm oversize limit", () => {
    const stdBoxedCore = calculateParcelVolumetricProfile(
      [{ gsm: 240, widthCm: 150, lengthDm: 80 }], // 8.0m suiting
      "standard_boxed_core"
    );

    expect(stdBoxedCore.lengthCm).toBe(85);
    expect(stdBoxedCore.lengthCm).toBeLessThanOrEqual(100);
    expect(stdBoxedCore.triggersDhlOversizeSurcharge).toBe(false);
    expect(stdBoxedCore.triggersNonConveyableSurcharge).toBe(false);

    const openTube = calculateParcelVolumetricProfile(
      [{ gsm: 360, widthCm: 148, lengthDm: 60 }], // 6.0m heavy velvet on open-width tube
      "couture_open_width_tube"
    );
    expect(openTube.lengthCm).toBe(155);
    expect(openTube.triggersDhlOversizeSurcharge).toBe(true);
  });

  it("enforces accurate 2026 customs disclosures for US, EU (3-PID & €3 rule), UK (£135 NETP gate), and UAE", () => {
    const us = getCustomsRegimeDisclosure({
      countryCode: "US",
      goodsSubtotalPaise: 900000,
    });
    expect(us.requiresBuyerAck).toBe(true);
    expect(us.headline).toContain("$800 De Minimis Suspended");

    const de = getCustomsRegimeDisclosure({
      countryCode: "DE",
      goodsSubtotalPaise: 900000,
    });
    expect(de.euThreePidRequired).toBe(true);
    expect(de.regulatoryNotice).toContain("€3 flat customs duty");

    const ukUnder135 = getCustomsRegimeDisclosure({
      countryCode: "GB",
      goodsSubtotalPaise: 800000, // < £135 (~₹14,770) without GB VAT ID
    });
    expect(ukUnder135.blockedForDirectRetail).toBe(true);

    const ukB2b = getCustomsRegimeDisclosure({
      countryCode: "GB",
      goodsSubtotalPaise: 800000,
      buyerTaxId: "GB123456789",
    });
    expect(ukB2b.blockedForDirectRetail).toBe(false);

    const uae = getCustomsRegimeDisclosure({
      countryCode: "AE",
      goodsSubtotalPaise: 900000,
    });
    expect(uae.headline).toContain("Notice 16/2026");
  });
});
