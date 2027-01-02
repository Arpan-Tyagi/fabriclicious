import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AtelierHeroSection } from "@/components/AtelierHeroSection";
import { EditorialFaq } from "@/components/EditorialFaq";
import {
  EffectiveFxHydrator,
  HomeAtelierProcessSection,
  StockedBoltCard,
  SwatchPricingBanner,
} from "@/components/HomeMotionSection";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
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

      {/* 1. Asymmetric Split Hero (bg-canvas #E6E2D8) */}
      <AtelierHeroSection
        openBoltCount={openBoltCount}
        stockedProductCount={fabrics.length}
      />

      {/* 2. FIRST SHOWCASE SECTION: Our Range of Fabrics — 11 Categories in Zero-Orphan 12-Cell Framed Matting Grid (bg-surface #DDD8CD) */}
      <section
        id="fabric-categories"
        className="py-20 px-6 sm:px-10 lg:px-12 bg-surface border-b border-[#CBC4B5]"
      >
        <div className="max-w-[1400px] mx-auto space-y-10">
          {/* Section Header — Exact Typography & Link Grammar Used Across Storefront */}
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-eyebrow uppercase tracking-[0.14em] text-pine font-medium block">
                Browse by Weave &amp; Fiber Family • {fabricCategories.length}{" "}
                Dedicated Category Pages
              </span>
              <h2 className="font-serif text-fluid-h2 text-[#1C1A18]">
                Our Range of Fabrics
              </h2>
              <p className="font-sans text-sm md:text-base text-[#544E46] max-w-2xl leading-relaxed">
                Every textile discipline below opens its own dedicated studio
                page with calibrated GSM windows, cutter buying notes, and
                single-bolt continuous cuts from 0.5m to 19.9m.
              </p>
            </div>

            <Link
              href="/fabrics"
              className="min-h-[44px] inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-pine hover:text-pineHover pb-1 border-b border-pine w-fit transition-colors"
            >
              <span>Filter All {fabrics.length} Stocked Cloths</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </ScrollReveal>

          {/* 12-Cell Balanced Grid: Card 01 spans 2 columns (2 + 10 = 12 cells -> 6x2 on sm, 4x3 on md, 3x4 on lg with zero orphan gaps) */}
          <ScrollReveal
            staggerSelector="a"
            stagger={0.04}
            yOffset={16}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          >
            {fabricCategories.map((cat, idx) => {
              const indexTag = String(idx + 1).padStart(2, "0");
              const isLeadCard = idx === 0;

              if (isLeadCard) {
                return (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className="sm:col-span-2 group rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch hover-lift"
                  >
                    <div className="md:col-span-6 aspect-[4/3] md:aspect-auto md:min-h-[260px] rounded-xl overflow-hidden bg-[#DDD8CD] border border-[#CBC4B5] relative">
                      <img
                        src={cat.heroImage}
                        alt={`${cat.title} — ${cat.label} Fabrics`}
                        width={1200}
                        height={896}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#EAE6DD]/95 border border-[#CBC4B5] font-mono text-[11px] uppercase tracking-[0.06em] text-[#1C1A18] tabular-nums">
                        {indexTag} • {cat.gsmRange}
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#1C1A18]/85 text-[#E6E2D8] font-mono text-[11px] flex items-center justify-between gap-2 tabular-nums">
                        <span className="truncate">Flagship Weave</span>
                        <span className="shrink-0">
                          {cat.activeBoltCount}{" "}
                          {cat.activeBoltCount === 1 ? "Bolt" : "Bolts"} Open
                        </span>
                      </div>
                    </div>

                    <div className="md:col-span-6 flex flex-col justify-between py-1 px-0.5 space-y-4">
                      <div className="space-y-2.5">
                        <span className="inline-block font-mono text-[11px] uppercase tracking-[0.16em] text-pine bg-[#D9D2C4] border border-pine/20 px-2.5 py-0.5 rounded-md">
                          {cat.label} Discipline • 0.5m–19.9m
                        </span>
                        <h3 className="font-serif text-2xl sm:text-3xl text-[#1C1A18] group-hover:text-pine transition-colors leading-tight">
                          {cat.title}
                        </h3>
                        <p className="font-sans text-sm text-[#544E46] leading-relaxed">
                          {cat.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#CBC4B5]">
                        <p className="font-mono text-[11px] text-[#544E46] leading-snug">
                          <strong className="text-[#1C1A18] font-medium">
                            Recommended:
                          </strong>{" "}
                          {cat.usage}
                        </p>
                        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-pine font-medium">
                          <span>
                            Open {cat.label} Page ({cat.activeProductCount}{" "}
                            {cat.activeProductCount === 1 ? "Cloth" : "Cloths"})
                          </span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              }

              return (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="group rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-3.5 flex flex-col justify-between hover-lift"
                >
                  <div>
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#DDD8CD] border border-[#CBC4B5] relative mb-4">
                      <img
                        src={cat.heroImage}
                        alt={`${cat.title} — ${cat.label} Fabrics`}
                        width={1200}
                        height={896}
                        loading={idx < 4 ? "eager" : "lazy"}
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-200 ease-atelier-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#EAE6DD]/95 border border-[#CBC4B5] font-mono text-[11px] uppercase tracking-[0.06em] text-[#1C1A18] tabular-nums">
                        {indexTag} • {cat.gsmRange}
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#1C1A18]/85 text-[#E6E2D8] font-mono text-[11px] flex items-center justify-between tabular-nums">
                        <span>{cat.label}</span>
                        <span>
                          {cat.activeBoltCount}{" "}
                          {cat.activeBoltCount === 1 ? "Bolt" : "Bolts"} Open
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 px-0.5">
                      <h3 className="font-serif text-xl text-[#1C1A18] group-hover:text-pine transition-colors leading-snug">
                        {cat.title}
                      </h3>
                      <p className="font-sans text-xs text-[#544E46] leading-relaxed line-clamp-2">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 mt-3 border-t border-[#CBC4B5] px-0.5 flex items-center justify-between font-mono text-[11px] text-[#59534B]">
                    <span className="tabular-nums">
                      {cat.activeProductCount}{" "}
                      {cat.activeProductCount === 1 ? "Cloth" : "Cloths"} Ready
                    </span>
                    <span className="text-pine font-medium inline-flex items-center gap-1">
                      Open {cat.label} <ArrowUpRight size={13} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Stocked Continuous Bolts Gallery (bg-canvas #E6E2D8) */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 border-b border-[#CBC4B5] bg-canvas">
        <div className="max-w-[1400px] mx-auto space-y-10">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-eyebrow uppercase tracking-[0.14em] text-pine font-medium">
                Ready on the Okhla Cutting Table • 0.5m to 19.9m
              </span>
              <h2 className="font-serif text-fluid-h2 text-[#1C1A18]">
                Featured Single-Dye-Lot Bolts
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/remnants"
                className="min-h-[44px] inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#544E46] hover:text-pine"
              >
                <span>End-of-Bolt Remnants (&lt; 0.8m)</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              <Link
                href="/fabrics"
                className="min-h-[44px] inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-pine hover:text-pineHover pb-1 border-b border-pine w-fit"
              >
                <span>Filter All {fabrics.length} Stocked Fabrics</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal
            staggerSelector=".bolt-card"
            stagger={0.06}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {featuredBolts.map((fabric) => (
              <StockedBoltCard key={fabric.id} fabric={fabric} />
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Cutting-Table Discipline (bg-surface #DDD8CD) */}
      <HomeAtelierProcessSection />

      {/* 5. Daylight Swatch Discovery Box (Dark Umber #1C1A18) */}
      <ScrollReveal yOffset={16}>
        <SwatchPricingBanner />
      </ScrollReveal>

      {/* 6. Retail (0.5m–19.9m) vs. Mithila Enterprises Wholesale (20m+) (bg-canvas #E6E2D8) */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 bg-canvas border-b border-[#CBC4B5]">
        <div className="max-w-[1400px] mx-auto space-y-10">
          <ScrollReveal className="max-w-2xl space-y-2.5">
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
          </ScrollReveal>

          <ScrollReveal
            staggerSelector="> div"
            stagger={0.07}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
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
          </ScrollReveal>
        </div>
      </section>

      {/* 7. Cutting-Table FAQ & Tailoring Journal (bg-surface #DDD8CD) */}
      <section className="py-20 px-6 sm:px-10 lg:px-12 bg-surface">
        <ScrollReveal
          staggerSelector="> div"
          stagger={0.09}
          className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12"
        >
          <div className="lg:col-span-6">
            <EditorialFaq
              eyebrow="Direct Answers"
              heading="Cutting & Dispatch Standards"
              compact
              items={[
                {
                  question:
                    "How do you guarantee continuous yardage without roll breaks?",
                  defaultOpen: true,
                  answer: (
                    <p>
                      Every cut order reserves integer decimeters against one
                      specific open bolt in our Okhla warehouse using row-level
                      database locking. We never splice two shorter pieces
                      together without your written approval.
                    </p>
                  ),
                },
                {
                  question: "How does the ₹149 / ₹599 swatch credit work?",
                  answer: (
                    <p>
                      Order single 10×10 cm daylight swatches for ₹149 or a
                      5-Swatch Discovery Box for ₹599. Once delivered, 100% of
                      your swatch spend credits back post-tax on your next
                      continuous fabric order of 2.0 meters or more.
                    </p>
                  ),
                },
                {
                  question:
                    "When do I get 15% off vs. 20m+ wholesale roll pricing?",
                  answer: (
                    <p>
                      Orders of 10.0m–19.9m across regular continuous cuts
                      unlock <strong>15% off automatically</strong> at checkout.
                      For 20.0m+ fresh factory-sealed rolls or export surplus
                      lots, visit our parent company{" "}
                      <a
                        href="https://mithilaenterprises.co.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 text-[#1C1A18] hover:text-pine"
                      >
                        mithilaenterprises.co.in
                      </a>
                      .
                    </p>
                  ),
                },
                {
                  question:
                    "Can I cancel or modify a custom-cut fabric order?",
                  answer: (
                    <p>
                      Yes — any time before our master cutter transitions your
                      order to <strong>Cut in Progress</strong> on the table.
                      Once physically sheared from the bolt, returns apply to
                      verified mill defects, length/GSM variance beyond ±5%, or
                      wrong dye-lot dispatch within 14 days.
                    </p>
                  ),
                },
                {
                  question: "How are GST and international exports billed?",
                  answer: (
                    <p>
                      Unstitched fabrics (Chapters 50–60) carry flat{" "}
                      <strong>5% GST</strong> with CGST Rule 46 invoices for
                      input-tax credit. International orders bill at{" "}
                      <strong>0% IGST under Form RFD-11 LUT</strong> via DHL
                      Express.
                    </p>
                  ),
                },
              ]}
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="font-mono text-eyebrow uppercase tracking-[0.14em] text-pine">
                  Technical Tailoring Archive
                </span>
                <h2 className="font-serif text-fluid-h3 text-[#1C1A18]">
                  From the Cutting Journal
                </h2>
              </div>
              <Link
                href="/journal"
                className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.14em] text-pine hover:underline underline-offset-4"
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
        </ScrollReveal>
      </section>
    </div>
  );
}
