import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AtelierHeroSection } from "@/components/AtelierHeroSection";
import {
  EffectiveFxHydrator,
  HomeAtelierProcessSection,
  StockedBoltCard,
  SwatchPricingBanner,
} from "@/components/HomeMotionSection";
import {
  getEffectiveUsdInrRate,
  listActiveCategoriesWithStock,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
import { listPublishedJournalArticles } from "@/lib/domain/journalArchive";

export default async function HomePage() {
  const [fabrics, activeCategories, effectiveUsdRate, allArticles] =
    await Promise.all([
      listPublishedFabrics({ sort: "featured" }),
      listActiveCategoriesWithStock(),
      getEffectiveUsdInrRate(),
      listPublishedJournalArticles(),
    ]);

  const featuredBolts = fabrics.slice(0, 8);
  const openBoltCount = fabrics.reduce(
    (sum, f) => sum + f.activeBolts.length,
    0
  );
  const latestArticles = allArticles.slice(0, 3);

  return (
    <div className="bg-canvas text-umber">
      <EffectiveFxHydrator rate={effectiveUsdRate} />

      {/* 1. Asymmetric Atelier Loom & Limestone Split Hero */}
      <AtelierHeroSection
        openBoltCount={openBoltCount}
        stockedProductCount={fabrics.length}
      />

      {/* 2. Stocked Continuous Bolts Gallery (3:4 Tactile Cards) */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 border-b border-[#DFDAD0]">
        <div className="max-w-[1400px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine font-medium">
                Ready on the Okhla Cutting Table • 0.5m to 19.9m
              </span>
              <h2 className="font-serif text-fluid-h2 text-[#1F1D1A]">
                Open Single-Dye-Lot Bolts
              </h2>
            </div>
            <Link
              href="/fabrics"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-pine hover:text-pineHover pb-1 border-b border-pine w-fit"
            >
              <span>Filter All {fabrics.length} Stocked Fabrics</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBolts.map((fabric) => (
              <StockedBoltCard key={fabric.id} fabric={fabric} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Cutting-Table Discipline (Desktop-Gated Motion) */}
      <HomeAtelierProcessSection />

      {/* 4. Active Categories Showcase (Zero-Stock Categories Auto-Hidden per F-04) */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 bg-canvas border-b border-[#DFDAD0]">
        <div className="max-w-[1400px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-[#69645B]">
                Browse by Weave &amp; Fiber Family
              </span>
              <h2 className="font-serif text-fluid-h2 text-[#1F1D1A]">
                Stocked Textile Disciplines
              </h2>
            </div>
            <Link
              href="/remnants"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#524E47] hover:text-pine"
            >
              <span>View End-of-Bolt Remnants (&lt; 0.8m)</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="group rounded-2xl bg-[#FCFAF6] border border-[#DFDAD0] overflow-hidden flex flex-col hover-lift"
              >
                <div className="aspect-[16/10] bg-[#EFECE4] overflow-hidden relative border-b border-[#DFDAD0]">
                  <img
                    src={cat.heroImage}
                    alt={cat.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#FCFAF6]/95 border border-[#DFDAD0] font-mono text-[10px] uppercase tracking-wider text-[#1F1D1A] tabular-nums">
                    {cat.activeBoltCount}{" "}
                    {cat.activeBoltCount === 1 ? "bolt" : "bolts"} open
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-fluid-h4 text-[#1F1D1A] group-hover:text-pine transition-colors">
                      {cat.title}
                    </h3>
                    <p className="font-sans text-xs text-[#524E47] leading-relaxed">
                      {cat.subtitle}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#DFDAD0] flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-pine font-medium">
                    <span>
                      Explore {cat.activeProductCount}{" "}
                      {cat.activeProductCount === 1 ? "Cloth" : "Cloths"}
                    </span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Daylight Swatch Discovery Box (₹149 / ₹599, 100% Credited on 2m+) */}
      <SwatchPricingBanner />

      {/* 6. Retail (0.5m–19.9m) vs. Mithila Enterprises Wholesale (20m+) Channel Architecture */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 bg-canvas border-b border-[#DFDAD0]">
        <div className="max-w-[1400px] mx-auto space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine font-medium">
              Fabriclicious × Mithila Enterprises (Est. 1984)
            </span>
            <h2 className="font-serif text-fluid-h2 text-[#1F1D1A]">
              Transparent Pricing Across Every Yardage Tier
            </h2>
            <p className="font-sans text-sm md:text-base text-[#524E47] leading-relaxed">
              Fabriclicious is the retail cutting studio of Mithila Enterprises.
              Buy exact garment yardage here without roll minimums, or step
              directly into factory-sealed wholesale rolls when scaling
              production.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#FCFAF6] border border-[#DFDAD0] p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#69645B]">
                  Tier 01 • Bespoke &amp; Individual Cuts
                </span>
                <h3 className="font-serif text-3xl text-[#1F1D1A] tabular-nums">
                  0.5m – 9.9m
                </h3>
                <p className="font-sans text-sm text-[#524E47] leading-relaxed">
                  Precision 0.1m increments cut from one continuous dye lot for
                  shirts, trousers, kurtas, blouses, and custom tailoring.
                </p>
              </div>
              <Link
                href="/fabrics"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#8B8478] px-6 font-mono text-xs uppercase tracking-[0.14em] text-[#1F1D1A] hover:bg-[#EFECE4] transition-colors"
              >
                Shop Retail Cuts
              </Link>
            </div>

            <div className="rounded-2xl bg-[#E5ECE8] border border-pine/30 p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="inline-block font-mono text-[11px] uppercase tracking-wider bg-pine text-[#FCFAF6] px-3 py-1 rounded-full">
                  Tier 02 • Boutique Volume • Auto 15% Off
                </span>
                <h3 className="font-serif text-3xl text-[#1F1D1A] tabular-nums">
                  10.0m – 19.9m
                </h3>
                <p className="font-sans text-sm text-[#1F1D1A]/85 leading-relaxed">
                  Combine 10 meters or more across regular continuous cuts to
                  receive <strong>15% off automatically</strong> at checkout
                  with full GST input-tax credit invoicing.
                </p>
              </div>
              <Link
                href="/fabrics"
                className="luxury-button text-xs font-mono uppercase tracking-[0.14em]"
              >
                Unlock 15% Boutique Tier
              </Link>
            </div>

            <div className="rounded-2xl bg-[#1C1B18] text-[#F4F1EA] border border-[#272521] p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#CFE0D7]">
                  Tier 03 • Mithila Enterprises Wholesale
                </span>
                <h3 className="font-serif text-3xl text-[#F4F1EA] tabular-nums">
                  20.0m+ Sealed Rolls
                </h3>
                <p className="font-sans text-sm text-[#C9C3B8] leading-relaxed">
                  Sourcing full factory rolls, multi-roll dye lots, or export
                  surplus lots for production runs? Buy directly from our parent
                  wholesale house.
                </p>
              </div>
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#8B8478] px-6 font-mono text-xs uppercase tracking-[0.14em] text-[#F4F1EA] hover:bg-[#272521] transition-colors"
              >
                Visit mithilaenterprises.co.in ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Cutting-Table FAQ & Tailoring Journal */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 bg-surface">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left: Concise High-Trust FAQ */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-[#69645B]">
                Direct Answers
              </span>
              <h2 className="font-serif text-fluid-h3 text-[#1F1D1A]">
                Cutting &amp; Dispatch Standards
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  q: "How do you guarantee continuous yardage without roll breaks?",
                  a: "Every cut order reserves integer decimeters against one specific B2C open bolt in our Okhla warehouse using row-level database locking. We never splice two shorter pieces together.",
                },
                {
                  q: "How does the ₹149 / ₹599 swatch credit work?",
                  a: "Order single 10×10 cm swatches for ₹149 or a 5-Swatch Discovery Box for ₹599. Once delivered, 100% of your swatch spend automatically credits against your next continuous fabric order of 2.0 meters or more.",
                },
                {
                  q: "Can I cancel or modify a custom-cut fabric order?",
                  a: "Yes — any time before our master cutter transitions your order to Cut In Progress on the table. Once custom length is physically sheared from the bolt, returns apply strictly to verified weave defects or transit damage.",
                },
              ].map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl bg-[#FCFAF6] border border-[#DFDAD0] p-5 space-y-2"
                >
                  <h3 className="font-serif text-lg text-[#1F1D1A]">{item.q}</h3>
                  <p className="font-sans text-sm text-[#524E47] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Latest Tailoring Journal Articles */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine">
                  Technical Tailoring Archive
                </span>
                <h2 className="font-serif text-fluid-h3 text-[#1F1D1A]">
                  From the Cutting Journal
                </h2>
              </div>
              <Link
                href="/journal"
                className="font-mono text-xs uppercase tracking-[0.14em] text-pine hover:underline underline-offset-4"
              >
                All Guides →
              </Link>
            </div>

            <div className="space-y-4">
              {latestArticles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/journal/${article.slug}`}
                  className="group block rounded-xl bg-[#FCFAF6] border border-[#DFDAD0] p-5 hover-lift space-y-2"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#69645B] tabular-nums">
                    <span>{article.category}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="font-serif text-xl text-[#1F1D1A] group-hover:text-pine transition-colors">
                    {article.title}
                  </h3>
                  <p className="font-sans text-sm text-[#524E47] line-clamp-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
