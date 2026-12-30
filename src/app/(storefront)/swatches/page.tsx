import type { Metadata } from "next";
import {
  getEffectiveUsdInrRate,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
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
    <SwatchesClient
      fabrics={fabrics}
      effectiveInrPerUsd={effectiveInrPerUsd}
    />
  );
}
