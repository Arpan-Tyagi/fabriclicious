import { Metadata } from "next";
import Link from "next/link";
import { CategoryEditorial } from "@/components/CategoryEditorial";
import { CatalogClient } from "@/components/CatalogClient";
import { EffectiveFxHydrator } from "@/components/HomeMotionSection";
import { CATEGORY_EDITORIAL_DATA } from "@/data/categoryEditorial";
import {
  getEffectiveUsdInrRate,
  listActiveCategoriesWithStock,
  listPublishedFabrics,
} from "@/lib/dal/catalog";

const PRIMARY_CATEGORY_SLUGS = [
  "linen",
  "cotton",
  "viscose",
  "flannel",
  "corduroy",
  "twill",
  "suede",
  "velvet",
  "wool",
  "fleece",
  "tweed",
];

export async function generateStaticParams() {
  return PRIMARY_CATEGORY_SLUGS.map((slug) => ({ slug }));
}

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lowerCat = slug.toLowerCase();
  const editorial = CATEGORY_EDITORIAL_DATA[lowerCat];

  const formattedName = slug.charAt(0).toUpperCase() + slug.slice(1);
  // Note: Do not append "| Fabriclicious" here because root layout applies template "%s | Fabriclicious"
  const title =
    editorial?.metaTitle || `Buy ${formattedName} Fabric Online by the Meter`;
  const description =
    editorial?.metaDescription ||
    `Buy continuous single-bolt ${formattedName} fabric online by the meter (0.5m–19.9m) with 15% off at 10m+ and 100% credited daylight swatches.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/category/${editorial?.slug || lowerCat}`,
    },
    openGraph: {
      title: `${title} | Fabriclicious`,
      description,
      url: `https://www.fabriclicious.com/category/${editorial?.slug || lowerCat}`,
      type: "website",
      images: [
        {
          url: editorial?.heroImage || `/cat_${lowerCat}.webp`,
          width: 1200,
          height: 630,
          alt: `${editorial?.title || formattedName} — Fabriclicious`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Fabriclicious`,
      description,
      images: [editorial?.heroImage || `/cat_${lowerCat}.webp`],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const lowerCat = slug.toLowerCase();
  const editorial = CATEGORY_EDITORIAL_DATA[lowerCat];
  const canonicalCategorySlug = editorial?.slug || lowerCat;
  const formattedName =
    editorial?.title || slug.charAt(0).toUpperCase() + slug.slice(1);

  const [filteredProducts, allCategories, effectiveUsdRate] = await Promise.all([
    listPublishedFabrics({
      categorySlug: canonicalCategorySlug,
      inStockOnly: true,
    }),
    listActiveCategoriesWithStock(),
    getEffectiveUsdInrRate(),
  ]);

  const currentEditorial = editorial || {
    slug: canonicalCategorySlug,
    title: formattedName,
    subtitle: `Continuous single-bolt ${lowerCat} yardage`,
    heroImage: `/cat_${lowerCat}.webp`,
    metaTitle: `Buy ${formattedName} Fabric Online by the Meter`,
    metaDescription: `Continuous single-bolt cuts of ${formattedName} from 0.5m to 19.9m.`,
    targetKeyword: `buy ${lowerCat} fabric online`,
    gsmRange: "Calibrated GSM",
    description: `Explore continuous single-bolt ${lowerCat} cloths rested and inspected at our Okhla cutting studio.`,
    usage: "Tailored shirts, trousers, kurtas, dresses, and structured outerwear.",
    whenToBuy: "Year-round single-dye-lot bolt availability.",
    feel: "Verified fiber composition with calibrated GSM and usable panna width.",
    buyingGuide:
      "Review calibrated GSM, usable width, and cold-wash shrinkage before cutting.",
    aeoAnswer: `${formattedName} is cut continuously from 0.5m to 19.9m from single dye-lot rolls at Fabriclicious.`,
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `https://www.fabriclicious.com/category/${canonicalCategorySlug}#webpage`,
        url: `https://www.fabriclicious.com/category/${canonicalCategorySlug}`,
        name: `${currentEditorial.metaTitle} | Fabriclicious`,
        description: currentEditorial.metaDescription,
        isPartOf: {
          "@type": "WebSite",
          "@id": "https://www.fabriclicious.com/#website",
        },
        breadcrumb: {
          "@id": `https://www.fabriclicious.com/category/${canonicalCategorySlug}#breadcrumb`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `https://www.fabriclicious.com/category/${canonicalCategorySlug}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.fabriclicious.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Fabrics",
            item: "https://www.fabriclicious.com/fabrics",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: currentEditorial.title,
            item: `https://www.fabriclicious.com/category/${canonicalCategorySlug}`,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `https://www.fabriclicious.com/category/${canonicalCategorySlug}#itemlist`,
        numberOfItems: filteredProducts.length,
        itemListElement: filteredProducts.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `https://www.fabriclicious.com/fabrics/${p.slug}`,
          name: p.title,
        })),
      },
    ],
  };

  return (
    <div className="w-full min-h-screen bg-canvas text-umber">
      <EffectiveFxHydrator rate={effectiveUsdRate} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      {/* Breadcrumb & Sibling Category Switcher Bar */}
      <div className="px-6 sm:px-10 lg:px-12 py-3.5 border-b border-[#CBC4B5] bg-[#EAE6DD]">
        <div className="max-w-[1400px] mx-auto flex flex-col gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#59534B]"
          >
            <Link href="/" className="hover:text-[#1C1A18] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/fabrics"
              className="hover:text-[#1C1A18] transition-colors"
            >
              Fabrics
            </Link>
            <span>/</span>
            <span className="text-[#1C1A18] font-medium">
              {currentEditorial.title}
            </span>
          </nav>

          <nav
            aria-label="Switch fabric category"
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            {allCategories.map((cat) => {
              const isCurrent = cat.slug === canonicalCategorySlug;
              return (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-mono text-xs transition-colors duration-150 ${
                    isCurrent
                      ? "bg-[#1C1A18] text-[#E6E2D8] border-[#1C1A18] font-medium"
                      : "bg-[#E6E2D8] text-[#1C1A18] border-[#7A7165] hover:bg-[#DDD8CD]"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className="text-[11px] opacity-75 tabular-nums">
                    ({cat.activeBoltCount})
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Category Specification Header */}
      <CategoryEditorial data={currentEditorial} />

      {/* Direct Tailoring & Sourcing Fact Block */}
      <section className="py-10 px-6 sm:px-10 lg:px-12 border-b border-[#CBC4B5] bg-canvas">
        <div className="max-w-[1400px] mx-auto rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-3">
          <span className="font-mono text-eyebrow uppercase tracking-[0.18em] text-pine font-medium">
            Tailor Specification Summary • {currentEditorial.gsmRange}
          </span>
          <h2 className="font-serif text-fluid-h3 text-[#1C1A18]">
            Ordering {currentEditorial.title} by the Continuous Meter
          </h2>
          <p className="font-sans text-sm md:text-base text-[#544E46] leading-relaxed max-w-4xl">
            {currentEditorial.aeoAnswer}
          </p>
          <div className="pt-2 flex flex-wrap gap-5 font-mono text-xs text-[#544E46] tabular-nums">
            <span>Single-bolt cuts: 0.5m–19.9m</span>
            <span className="text-[#4A5240] font-medium">
              10.0m+ Tier: Auto 15% Off
            </span>
            <span>Swatches: ₹149 single / ₹599 5-pack (100% credited on 2m+)</span>
            <a
              href="https://mithilaenterprises.co.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-pine underline underline-offset-2 font-medium"
            >
              20.0m+ Wholesale Rolls: Mithila Enterprises ↗
            </a>
          </div>
        </div>
      </section>

      {/* Stocked Bolts Grid */}
      <section className="px-6 sm:px-10 lg:px-12 py-14">
        <div className="max-w-[1400px] mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-baseline gap-4">
            <h2 className="font-serif text-fluid-h2 text-[#1C1A18]">
              Open {currentEditorial.title} Bolts
            </h2>
            <Link
              href="/swatches"
              className="font-mono text-xs uppercase tracking-wider text-pine underline underline-offset-4 hover:text-pineHover"
            >
              Order Daylight Swatches (₹149 / ₹599) →
            </Link>
          </div>

          {filteredProducts.length > 0 ? (
            <CatalogClient
              initialProducts={filteredProducts}
              lockedCategorySlug={canonicalCategorySlug}
            />
          ) : (
            <div className="rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-12 text-center space-y-4">
              <h3 className="font-serif text-2xl text-[#1C1A18]">
                Fresh {currentEditorial.title} Rolls Resting in Inspection
              </h3>
              <p className="font-sans text-sm text-[#544E46] max-w-md mx-auto">
                All open retail bolts in this weave are currently allocated.
                Contact our Okhla cutting desk to reserve from the next dye lot
                or browse other stocked natural fabrics.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  href="/fabrics"
                  className="luxury-button text-xs font-mono uppercase tracking-[0.14em]"
                >
                  Browse All Stocked Bolts
                </Link>
                <Link
                  href="/contact"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#7A7165] px-6 font-mono text-xs uppercase tracking-[0.14em] text-[#1C1A18] hover:bg-[#DDD8CD]"
                >
                  Request Mill Lot Notice
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
