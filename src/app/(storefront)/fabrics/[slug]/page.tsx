import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, ShieldCheck, Truck } from "lucide-react";
import {
  getEffectiveUsdInrRate,
  getFabricBySlug,
} from "@/lib/dal/catalog";
import { FabricCutSelector } from "@/components/FabricCutSelector";
import { EditorialFaq } from "@/components/EditorialFaq";
import {
  GarmentYardageEstimator,
  PdpVisualGallery,
} from "@/components/PdpInteractiveModules";

function buildCompactProductTitle(title: string): string {
  const maxSegment = 44; // + " | Fabriclicious" (16 chars) = 60 chars max
  if (title.length <= maxSegment) return title;
  const withoutColor = title.split(" — ")[0]?.trim() || title;
  if (withoutColor.length <= maxSegment) return withoutColor;
  const trimmed = withoutColor.slice(0, maxSegment);
  const lastSpace = trimmed.lastIndexOf(" ");
  return lastSpace > 20 ? trimmed.slice(0, lastSpace) : trimmed;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fabric = await getFabricBySlug(slug);
  if (!fabric) {
    return { title: "Fabric Not Found" };
  }

  const compactTitle = buildCompactProductTitle(fabric.title);
  const rawDesc = `${compactTitle}: ${fabric.compositionSummary}, ${fabric.gsm} GSM, ${fabric.usableWidthCm} cm width. Continuous 0.5–19.9m cuts (15% off 10m+) & ₹149 swatches.`;
  const description =
    rawDesc.length <= 158
      ? rawDesc
      : `${rawDesc.slice(0, 155).replace(/\s+\S*$/, "")}...`;
  const ogImage = fabric.heroImageUrl.startsWith("http")
    ? fabric.heroImageUrl
    : `https://www.fabriclicious.com${fabric.heroImageUrl}`;

  return {
    title: compactTitle,
    description,
    alternates: {
      canonical: `/fabrics/${slug}`,
    },
    openGraph: {
      title: `${compactTitle} | Fabriclicious`,
      description,
      url: `https://www.fabriclicious.com/fabrics/${slug}`,
      images: [ogImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [fabric, effectiveInrPerUsd] = await Promise.all([
    getFabricBySlug(slug),
    getEffectiveUsdInrRate(),
  ]);

  if (!fabric) {
    notFound();
  }

  const toAbsoluteUrl = (u: string) =>
    u.startsWith("http") ? u : `https://www.fabriclicious.com${u}`;
  const productImages = [
    fabric.heroImageUrl,
    fabric.macroWeaveUrl,
    fabric.drapeImageUrl,
    fabric.lifestyleImageUrl,
    fabric.secondaryLifestyleImageUrl,
    fabric.tertiaryLifestyleImageUrl,
  ]
    .filter((u): u is string => Boolean(u))
    .filter((u, idx, arr) => arr.indexOf(u) === idx)
    .map(toAbsoluteUrl);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fabric.title,
    sku: fabric.sku,
    description: fabric.description,
    image: productImages,
    brand: {
      "@type": "Brand",
      name: "Fabriclicious",
    },
    material: fabric.compositionSummary,
    offers: {
      "@type": "Offer",
      url: `https://www.fabriclicious.com/fabrics/${fabric.slug}`,
      priceCurrency: "INR",
      price: fabric.pricePerMeterInr,
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability: fabric.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 149,
          currency: "INR",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 2,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 2,
            maxValue: 6,
            unitCode: "DAY",
          },
        },
      },
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Fiber Composition",
        value: fabric.compositionSummary,
      },
      {
        "@type": "PropertyValue",
        name: "Measured GSM",
        value: `${fabric.gsm} GSM (±5%)`,
      },
      {
        "@type": "PropertyValue",
        name: "Usable Width (Panna)",
        value: `${fabric.usableWidthCm} cm (Total ${fabric.totalWidthCm} cm)`,
      },
      {
        "@type": "PropertyValue",
        name: "Expected Shrinkage",
        value: fabric.shrinkagePct,
      },
    ],
  };

  const categoryName =
    fabric.categorySlug.charAt(0).toUpperCase() + fabric.categorySlug.slice(1);
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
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
        name: categoryName,
        item: `https://www.fabriclicious.com/category/${fabric.categorySlug}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: fabric.title,
        item: `https://www.fabriclicious.com/fabrics/${fabric.slug}`,
      },
    ],
  };

  const whatsappVideoUrl = `https://wa.me/919818555220?text=${encodeURIComponent(
    `Hello Fabriclicious Okhla Cutting Studio — could you share a 15-second natural-daylight drape video of "${fabric.title}" (SKU ${fabric.sku}, Bolt ${fabric.primaryBolt?.rollCode || "Active"}) before I place my cut order?`
  )}`;

  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-10 md:py-14 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="max-w-[1360px] mx-auto">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 font-mono text-xs text-[#59534B] flex flex-wrap items-center gap-2"
        >
          <Link href="/" className="hover:text-[#1C1A18]">
            Home
          </Link>
          <span>/</span>
          <Link href="/fabrics" className="hover:text-[#1C1A18]">
            Fabrics
          </Link>
          <span>/</span>
          <Link
            href={`/category/${fabric.categorySlug}`}
            className="hover:text-[#1C1A18] capitalize"
          >
            {fabric.categorySlug}
          </Link>
          <span>/</span>
          <span className="text-[#1C1A18]">{fabric.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Module 1: Visual Gallery + Calibration Note */}
          <div className="lg:col-span-6 lg:sticky lg:top-[128px]">
            <PdpVisualGallery
              title={fabric.title}
              heroImageUrl={fabric.heroImageUrl}
              macroWeaveUrl={fabric.macroWeaveUrl}
              drapeImageUrl={fabric.drapeImageUrl}
              lifestyleImageUrl={fabric.lifestyleImageUrl}
              secondaryLifestyleImageUrl={fabric.secondaryLifestyleImageUrl}
              tertiaryLifestyleImageUrl={fabric.tertiaryLifestyleImageUrl}
              drapeVideoUrl={fabric.drapeVideoUrl}
              usableWidthCm={fabric.usableWidthCm}
              gsm={fabric.gsm}
            />
          </div>

          {/* Right Column: Modules 2..6 */}
          <div className="lg:col-span-6 space-y-8">
            {/* Title, Plain Fiber Disclosure & Description */}
            <header className="space-y-3 border-b border-[#CBC4B5] pb-6">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#59534B]">
                <span>{fabric.compositionSummary}</span>
                <span>•</span>
                <span className="tabular-nums">{fabric.gsm} GSM (±5%)</span>
                <span>•</span>
                <span className="tabular-nums">SKU {fabric.sku}</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl tracking-tight text-[#1C1A18] leading-[1.1]">
                {fabric.title}
              </h1>

              <p className="text-base text-[#544E46] leading-relaxed">
                {fabric.description}
              </p>
            </header>

            {/* Module 3: Single-Bolt Continuous Cut Selector */}
            <FabricCutSelector
              fabric={fabric}
              effectiveInrPerUsd={effectiveInrPerUsd}
            />

            {/* Module 6A: Live Daylight WhatsApp Video Inspection CTA */}
            <div className="bg-[#DDD8CD] border border-[#CBC4B5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-mono text-xs uppercase tracking-wider text-[#1C1A18] font-semibold">
                  Want to check shade &amp; fall in real daylight before cutting?
                </p>
                <p className="text-xs text-[#544E46]">
                  Our Okhla cutting table sends a live 15-second natural-window
                  drape video of Bolt{" "}
                  <span className="font-mono">
                    {fabric.primaryBolt?.rollCode || "Active"}
                  </span>{" "}
                  on WhatsApp.
                </p>
              </div>
              <a
                href={whatsappVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 bg-[#EAE6DD] border border-[#7A7165] text-[#1C1A18] font-mono text-xs uppercase tracking-wider hover:border-[#1C1A18] transition-colors inline-flex items-center gap-2 shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#5C4D3E]" />
                Request Bolt Video
              </a>
            </div>

            {/* Module 2: Standardized Truth Spec Table (IBM Plex Mono tabular-nums) */}
            <section
              aria-labelledby="spec-heading"
              className="bg-[#EAE6DD] border border-[#CBC4B5]"
            >
              <div className="px-5 py-3.5 border-b border-[#CBC4B5] bg-[#DDD8CD] flex items-center justify-between">
                <h2
                  id="spec-heading"
                  className="font-serif text-lg text-[#1C1A18]"
                >
                  Calibrated Textile Specification Sheet
                </h2>
                <span className="font-mono text-[11px] text-[#59534B] tabular-nums">
                  HSN {fabric.hsnCode}
                </span>
              </div>

              <dl className="divide-y divide-[#CBC4B5] text-xs">
                {[
                  ["Exact Fiber Disclosure", fabric.compositionSummary],
                  [
                    "Fiber Classification",
                    fabric.fiberClass.replace(/_/g, " ").toUpperCase(),
                  ],
                  ["Calibrated Weight", `${fabric.gsm} GSM (±5% mill tolerance)`],
                  [
                    "Total Roll Width",
                    `${fabric.totalWidthCm} cm (${(fabric.totalWidthCm / 2.54).toFixed(1)} in)`,
                  ],
                  [
                    "Usable Stitchable Width (Panna)",
                    `${fabric.usableWidthCm} cm (${(fabric.usableWidthCm / 2.54).toFixed(1)} in — selvedges excluded)`,
                  ],
                  ["Weave Construction", fabric.weave],
                  ["Opacity & Lining", fabric.opacity],
                  ["Expected Relaxation Shrinkage", fabric.shrinkagePct],
                  ["Wash & Pressing Protocol", fabric.careInstructions],
                  ["Verified Mill / Cluster Origin", fabric.origin],
                  [
                    "Recommended Garments",
                    fabric.bestSuitedFor.join(" • "),
                  ],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="px-5 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
                  >
                    <dt className="sm:col-span-5 font-mono text-[#59534B]">
                      {label}
                    </dt>
                    <dd className="sm:col-span-7 font-mono text-[#1C1A18] tabular-nums">
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Module 4: Inline Garment Yardage Calculator */}
            <GarmentYardageEstimator usableWidthCm={fabric.usableWidthCm} />

            {/* Module 5: Refined Shipping, 2026 Customs & Cut-Goods Return Accordion */}
            <EditorialFaq
              hideNumbers
              items={[
                {
                  id: "shipping-customs",
                  icon: <Truck className="w-4 h-4" />,
                  question: "Archival Packaging, Shipping Rates & 2026 Customs",
                  answer: (
                    <>
                      <p>
                        <strong>Domestic India:</strong> Free insured delivery on
                        orders &ge; ₹1,999 (₹149 below ₹1,999; ₹49 swatches-only).
                        Dispatched from Okhla, New Delhi in 24–48 business hours
                        (transit: 2–4 business days).
                      </p>
                      <p>
                        <strong>84–85 cm Double-Fold Boxed Core (&gt; 3.0m):</strong>{" "}
                        Cuts above 3.0 meters are book-folded once along the center
                        grain onto an 84–85 cm kraft core inside a square outer carton
                        (&le; 100 cm), preventing hard creases while eliminating DHL
                        Express &gt; 100 cm Oversize fees.
                      </p>
                      <p>
                        <strong>International Export (0% Indian IGST under LUT):</strong>{" "}
                        $28 flat DHL Express (Free &ge; $250). Destination import
                        VAT/customs duties apply under 2026 US, EU (€3/item duty
                        &le; €150), UK (&gt; £135), and UAE rules.{" "}
                        <Link href="/shipping" className="underline text-[#1C1A18] hover:text-pine">
                          View full shipping &amp; customs table &rarr;
                        </Link>
                      </p>
                    </>
                  ),
                },
                {
                  id: "returns-guarantee",
                  icon: <ShieldCheck className="w-4 h-4" />,
                  question: "Cut-Goods Cancellation & 14-Day Defect Guarantee",
                  answer: (
                    <>
                      <p>
                        <strong>Before Cutting:</strong> Full 100% cancellation
                        and refund with zero restocking fee before shears touch
                        your reserved bolt.
                      </p>
                      <p>
                        <strong>After Delivery (14-Day Inspection Window):</strong>{" "}
                        Because custom meterage is cut specifically to your pattern
                        length, post-cut returns apply to verified weave flaws,
                        stains, GSM/width variance beyond ±5%, or wrong dye-lot
                        dispatch — resolved with free pickup and a 100% replacement
                        or Section 34 GST refund.{" "}
                        <Link href="/returns" className="underline text-[#1C1A18] hover:text-pine">
                          Read full return policy &rarr;
                        </Link>
                      </p>
                    </>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
