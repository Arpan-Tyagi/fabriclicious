import type { Metadata } from "next";
import {
  getEffectiveUsdInrRate,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
import { EditorialFaq } from "@/components/EditorialFaq";
import { SwatchesClient } from "./SwatchesClient";

export const metadata: Metadata = {
  title: "10×10 cm Daylight Fabric Swatches (100% Credited)",
  description:
    "Order calibrated 10×10 cm natural and cellulosic fabric swatches (₹149 single / ₹599 for 5 swatches) from our Okhla cutting studio, 100% credited on 2.0m+ orders.",
  alternates: { canonical: "/swatches" },
};

export default async function SwatchesPage() {
  const [fabrics, effectiveInrPerUsd] = await Promise.all([
    listPublishedFabrics({ inStockOnly: true }),
    getEffectiveUsdInrRate(),
  ]);

  return (
    <div className="bg-[#E6E2D8]">
      <SwatchesClient
        fabrics={fabrics}
        effectiveInrPerUsd={effectiveInrPerUsd}
      />
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <EditorialFaq
          eyebrow="Swatch Credit Ledger"
          heading="Common Swatch Questions"
          items={[
            {
              question: "How big is each swatch and how is it cut?",
              defaultOpen: true,
              answer: (
                <p>
                  Every specimen is pinking-sheared to <strong>10×10 cm</strong>{" "}
                  so edges do not unravel while you wash-test, pin-test, or
                  compare weave density under natural window daylight. Each card
                  is tagged with the exact SKU, GSM, usable width, and dye-lot
                  number.
                </p>
              ),
            },
            {
              question: "How does the 100% credit back work?",
              answer: (
                <p>
                  Your ₹149 single swatch or ₹599 5-Swatch Discovery Box fee is
                  added to your client Swatch Credit Ledger once delivered and
                  applies post-tax toward any continuous fabric order of{" "}
                  <strong>2.0 meters or more</strong>.
                </p>
              ),
            },
            {
              question: "How much is shipping for swatches only?",
              answer: (
                <p>
                  Swatches-only parcels inside India ship for a flat{" "}
                  <strong>₹49</strong> and leave our Okhla cutting desk within
                  24 business hours (transit: 2–4 business days). Free insured
                  shipping unlocks at ₹1,999.
                </p>
              ),
            },
            {
              question: "Do swatch credits guarantee the same dye lot later?",
              answer: (
                <p>
                  Open retail bolts rotate as tailors order cuts. When you find
                  a swatch you love, order your garment yardage promptly or{" "}
                  <a
                    href="/contact"
                    className="underline underline-offset-2 text-[#1C1A18] hover:text-pine"
                  >
                    message our Okhla desk
                  </a>{" "}
                  to confirm remaining continuous meterage on that dye lot.
                </p>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
