import type { Metadata } from "next";
import Link from "next/link";
import { CatalogClient } from "@/components/CatalogClient";
import { CategoryEditorial } from "@/components/CategoryEditorial";
import { EffectiveFxHydrator } from "@/components/HomeMotionSection";
import { CATEGORY_EDITORIAL_DATA } from "@/data/categoryEditorial";
import {
  getEffectiveUsdInrRate,
  listPublishedFabrics,
} from "@/lib/dal/catalog";

export const metadata: Metadata = {
  title: "Buy Retail Fabrics Online by the Meter (15% Off 10m+)",
  description:
    "Shop pure flax linen, combed long-staple cotton, merino suiting wool, viscose twill, tweed, velvet, corduroy, and flannel from 0.5m to 19.9m. Automatic 15% off on 10m+ orders.",
  alternates: {
    canonical: "/fabrics",
  },
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function FabricsPage({ searchParams }: Props) {
  const resolvedParams = await searchParams;
  const categoryParam =
    typeof resolvedParams.category === "string"
      ? resolvedParams.category.toLowerCase()
      : undefined;
  const queryParam =
    typeof resolvedParams.q === "string" ? resolvedParams.q : "";

  const [allFabrics, effectiveUsdRate] = await Promise.all([
    listPublishedFabrics({ inStockOnly: true }),
    getEffectiveUsdInrRate(),
  ]);

  const currentEditorial =
    categoryParam && CATEGORY_EDITORIAL_DATA[categoryParam]
      ? CATEGORY_EDITORIAL_DATA[categoryParam]
      : null;

  return (
    <div className="w-full bg-canvas text-umber">
      <EffectiveFxHydrator rate={effectiveUsdRate} />

      {currentEditorial ? (
        <CategoryEditorial data={currentEditorial} />
      ) : (
        <section className="px-6 sm:px-10 lg:px-12 pt-14 pb-12 border-b border-[#DFDAD0] bg-surface">
          <div className="max-w-[1400px] mx-auto space-y-5">
            <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine font-medium">
              Okhla Cutting Studio • Single-Bolt Retail Ledger
            </span>
            <h1 className="font-serif text-display leading-[1.06] tracking-[-0.02em] text-[#1F1D1A]">
              Continuous Bolts Catalog
            </h1>
            <p className="font-sans text-lead text-[#524E47] max-w-2xl leading-relaxed">
              Every listed bolt is physically in stock on our New Delhi cutting
              tables. Order continuous cuts from 0.5m to 19.9m in 0.1m steps,
              unlock <strong>15% off automatically at 10m+</strong>, or inspect{" "}
              <Link
                href="/remnants"
                className="text-pine underline underline-offset-4 font-medium"
              >
                discounted end-of-bolt remnants
              </Link>
              .
            </p>
            <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-xl bg-[#FCFAF6] border border-[#DFDAD0] text-xs font-mono text-[#1F1D1A] tabular-nums">
              <span>0.5m–9.9m: Retail Cut</span>
              <span className="text-[#8B8478]">•</span>
              <span className="text-[#2C5A43] font-medium">
                10.0m–19.9m: Auto 15% Off
              </span>
              <span className="text-[#8B8478]">•</span>
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-pine underline underline-offset-2 font-medium"
              >
                20.0m+ Sealed Wholesale Rolls: Mithila Enterprises ↗
              </a>
            </div>
          </div>
        </section>
      )}

      <section className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-12 py-12">
        <CatalogClient
          initialProducts={allFabrics}
          initialQuery={queryParam}
          lockedCategorySlug={categoryParam}
        />
      </section>
    </div>
  );
}
