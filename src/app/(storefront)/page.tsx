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
  const [fabrics, fabricCategories, effectiveUsdRate, allArticles] =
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

      {/* 1. Asymmetric Split Hero */}
      <AtelierHeroSection
        openBoltCount={openBoltCount}
        stockedProductCount={fabrics.length}
      />

      {/* 2. FIRST SHOWCASE SECTION: Our Range of Fabrics (All 11 Dedicated Category Pages) */}
      <section
        id="fabric-categories"
        className="py-20 md:py-28 px-6 sm:px-10 lg:px-12 bg-canvas border-b border-[#CBC4B5]"
      >
        <div className="max-w-[1400px] mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5">
              <span className="font-mono text-eyebrow uppercase tracking-[0.22em] text-pine font-medium block">
                The Curated Range • {fabricCategories.length} Dedicated Fabric
                Categories
              </span>
              <h2 className="font-serif text-fluid-h2 text-[#1C1A18] tracking-tight">
                Our Range of Fabrics
              </h2>
              <p className="font-sans text-sm md:text-base text-[#544E46] max-w-2xl leading-relaxed">
                Select any textile discipline below to open its dedicated
                category page with tailoring guides, calibrated GSM specs, and
                live single-bolt yardage from 0.5m to 19.9m.
              </p>
            </div>
            <Link
              href="/fabrics"
              className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#1C1A18] hover:text-pine pb-1 border-b border-[#7A7165] w-fit transition-colors"
            >
              <span>View All Continuous Yardage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Quick Category Pill Strip for Instant Direct Access */}
          <nav
            aria-label="Fabric categories quick jump"
            className="flex flex-wrap items-center gap-2"
          >
            {fabricCategories.map((cat) => (
              <Link
                key={`pill-${cat.slug}`}
                href={`/category/${cat.slug}`}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EAE6DD] border border-[#7A7165] font-mono text-xs text-[#1C1A18] hover:bg-[#1C1A18] hover:text-[#E6E2D8] transition-colors duration-150"
              >
                <span>{cat.label}</span>
                <span className="text-[10px] opacity-70 tabular-nums">
                  ({cat.activeBoltCount})
                </span>
              </Link>
            ))}
          </nav>

          {/* Asymmetric Editorial Bento Grid — All 11 Dedicated Category Pages */}
          <div className="flex overflow-x-auto snap-x snap-mandatory md:grid md:grid-cols-3 lg:grid-cols-4 gap-6 pb-4 md:pb-0 hide-scrollbar">
            {fabricCategories.map((cat, idx) => {
              const isHeroFeature = idx === 0 || idx === 7;
              return (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className={`snap-center shrink-0 w-[84vw] sm:w-[70vw] md:w-auto group relative overflow-hidden rounded-2xl bg-[#DDD8CD] border border-[#CBC4B5] hover:border-[#8A7968] flex flex-col justify-end hover-lift ${
                    isHeroFeature
                      ? "md:col-span-2 md:row-span-2 min-h-[430px] md:min-h-[620px]"
                      : "min-h-[400px] md:min-h-[340px]"
                  }`}
                >
                  {/* Category Textile Photograph */}
                  <div className="absolute inset-0 w-full h-full overflow-hidden">
                    <img
                      src={cat.heroImage}
                      alt={`${cat.title} — ${cat.label} Fabrics`}
                      loading={idx < 4 ? "eager" : "lazy"}
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C1A18]/65 via-[#1C1A18]/15 to-transparent pointer-events-none" />
                  </div>

                  {/* Top Live Bolt Badge */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#EAE6DD]/95 border border-[#CBC4B5] font-mono text-[10px] uppercase tracking-[0.18em] text-[#1C1A18] font-medium">
                      {cat.label}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#1C1A18]/85 text-[#E6E2D8] font-mono text-[10px] uppercase tracking-wider tabular-nums">
                      {cat.gsmRange} • {cat.activeBoltCount}{" "}
                      {cat.activeBoltCount === 1 ? "Bolt" : "Bolts"}
                    </span>
                  </div>

                  {/* Bottom Warm Limestone Dossier Panel */}
                  <div className="relative z-10 w-full p-5 bg-[#EAE6DD]/95 backdrop-blur-md border-t border-[#CBC4B5] space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-2xl text-[#1C1A18] leading-tight group-hover:text-pine transition-colors">
                        {cat.title}
                      </h3>
                      <ArrowUpRight
                        size={17}
                        className="text-pine shrink-0 mt-1"
                      />
                    </div>

                    <p className="font-sans text-xs text-[#544E46] leading-relaxed line-clamp-2">
                      {cat.subtitle}
                    </p>

                    <div className="pt-2 border-t border-[#CBC4B5] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-pine font-medium">
                      <span className="truncate pr-2">
                        Best for: {cat.usage}
                      </span>
                      <span className="shrink-0 underline underline-offset-2">
                        Open Page →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Stocked Continuous Bolts Gallery (3:4 Tactile Cards) */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 border-b border-[#CBC4B5] bg-surface">
        <div className="max-w-[1400px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine font-medium">
                Ready on the Okhla Cutting Table • 0.5m to 19.9m
              </span>
              <h2 className="font-serif text-fluid-h2 text-[#1C1A18]">
                Featured Single-Dye-Lot Bolts
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/remnants"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#544E46] hover:text-pine"
              >
                <span>End-of-Bolt Remnants (&lt; 0.8m)</span>
                <ArrowUpRight size={14} />
              </Link>
              <Link
                href="/fabrics"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-pine hover:text-pineHover pb-1 border-b border-pine w-fit"
              >
                <span>Filter All {fabrics.length} Stocked Fabrics</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBolts.map((fabric) => (
              <StockedBoltCard key={fabric.id} fabric={fabric} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Cutting-Table Discipline (Desktop-Gated Motion) */}
      <HomeAtelierProcessSection />

      {/* 5. Daylight Swatch Discovery Box (₹149 / ₹599, 100% Credited on 2m+) */}
      <SwatchPricingBanner />

      {/* 6. Retail (0.5m–19.9m) vs. Mithila Enterprises Wholesale (20m+) Channel Architecture */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 bg-canvas border-b border-[#CBC4B5]">
        <div className="max-w-[1400px] mx-auto space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine font-medium">
              Fabriclicious × Mithila Enterprises (Est. 1984)
            </span>
            <h2 className="font-serif text-fluid-h2 text-[#1C1A18]">
              Transparent Pricing Across Every Yardage Tier
            </h2>
            <p className="font-sans text-sm md:text-base text-[#544E46] leading-relaxed">
              Fabriclicious is the retail cutting studio of Mithila Enterprises.
              Buy exact garment yardage here without roll minimums, or step
              directly into factory-sealed wholesale rolls when scaling
              production.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#59534B]">
                  Tier 01 • Bespoke &amp; Individual Cuts
                </span>
                <h3 className="font-serif text-3xl text-[#1C1A18] tabular-nums">
                  0.5m – 9.9m
                </h3>
                <p className="font-sans text-sm text-[#544E46] leading-relaxed">
                  Precision 0.1m increments cut from one continuous dye lot for
                  shirts, trousers, kurtas, blouses, and custom tailoring.
                </p>
              </div>
              <Link
                href="/fabrics"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#7A7165] px-6 font-mono text-xs uppercase tracking-[0.14em] text-[#1C1A18] hover:bg-[#DDD8CD] transition-colors"
              >
                Shop Retail Cuts
              </Link>
            </div>

            <div className="rounded-2xl bg-[#D9D2C4] border border-pine/30 p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="inline-block font-mono text-[11px] uppercase tracking-wider bg-pine text-[#EAE6DD] px-3 py-1 rounded-full">
                  Tier 02 • Boutique Volume • Auto 15% Off
                </span>
                <h3 className="font-serif text-3xl text-[#1C1A18] tabular-nums">
                  10.0m – 19.9m
                </h3>
                <p className="font-sans text-sm text-[#1C1A18]/85 leading-relaxed">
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

            <div className="rounded-2xl bg-[#1C1A18] text-[#E6E2D8] border border-[#282522] p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#C8BCA9]">
                  Tier 03 • Mithila Enterprises Wholesale
                </span>
                <h3 className="font-serif text-3xl text-[#E6E2D8] tabular-nums">
                  20.0m+ Sealed Rolls
                </h3>
                <p className="font-sans text-sm text-[#CBC4B5] leading-relaxed">
                  Sourcing full factory rolls, multi-roll dye lots, or export
                  surplus lots for production runs? Buy directly from our parent
                  wholesale house.
                </p>
              </div>
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#7A7165] px-6 font-mono text-xs uppercase tracking-[0.14em] text-[#E6E2D8] hover:bg-[#282522] transition-colors"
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
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-[#59534B]">
                Direct Answers
              </span>
              <h2 className="font-serif text-fluid-h3 text-[#1C1A18]">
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
                  className="rounded-xl bg-[#EAE6DD] border border-[#CBC4B5] p-5 space-y-2"
                >
                  <h3 className="font-serif text-lg text-[#1C1A18]">{item.q}</h3>
                  <p className="font-sans text-sm text-[#544E46] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="font-mono text-eyebrow uppercase tracking-[0.2em] text-pine">
                  Technical Tailoring Archive
                </span>
                <h2 className="font-serif text-fluid-h3 text-[#1C1A18]">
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
                  className="group block rounded-xl bg-[#EAE6DD] border border-[#CBC4B5] p-5 hover-lift space-y-2"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#59534B] tabular-nums">
                    <span>{article.category}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="font-serif text-xl text-[#1C1A18] group-hover:text-pine transition-colors">
                    {article.title}
                  </h3>
                  <p className="font-sans text-sm text-[#544E46] line-clamp-2 leading-relaxed">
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
