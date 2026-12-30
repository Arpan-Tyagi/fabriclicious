import type { Metadata } from "next";
import {
  getEffectiveUsdInrRate,
  listDiscountedRemnants,
} from "@/lib/dal/catalog";
import { RemnantsClient } from "./RemnantsClient";

export const metadata: Metadata = {
  title: "End-of-Bolt Fabric Remnants (< 0.8m Zero-Waste Cuts)",
  description:
    "Discounted end-of-bolt fabric remnants (< 0.8m) from the Fabriclicious Okhla cutting table. Ideal for contrast collars, blouses, linings, and bespoke accessories.",
  alternates: { canonical: "/remnants" },
};

export default async function RemnantsPage() {
  const [remnants, effectiveInrPerUsd] = await Promise.all([
    listDiscountedRemnants(),
    getEffectiveUsdInrRate(),
  ]);

  return (
    <RemnantsClient
      remnants={remnants}
      effectiveInrPerUsd={effectiveInrPerUsd}
    />
  );
}
