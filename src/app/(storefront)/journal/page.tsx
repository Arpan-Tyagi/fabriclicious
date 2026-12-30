import type { Metadata } from "next";
import Link from "next/link";
import { listPublishedJournalArticles } from "@/lib/domain/journalArchive";

export const metadata: Metadata = {
  title: "Fabric Journal — GSM, Drape & Sewing Guides",
  description:
    "Plain-English sewing guides, GSM weight charts, needle pairings, shrinkage protocols, and fabric buying tutorials from the Fabriclicious Delhi cutting table.",
  alternates: { canonical: "/journal" },
};

interface JournalPageProps {
  searchParams?: Promise<{ category?: string }>;
}

export default async function StorefrontJournalPage({
  searchParams,
}: JournalPageProps) {
  const resolved = searchParams ? await searchParams : undefined;
  const activeCategory = resolved?.category;

  const allArticles = await listPublishedJournalArticles();
  const categories = [
    "All",
    ...Array.from(
      new Set(allArticles.map((a) => a.category).filter(Boolean))
    ),
  ];

  const filtered =
    activeCategory && activeCategory !== "All"
      ? allArticles.filter((a) => a.category === activeCategory)
      : allArticles;

  const featured =
    !activeCategory || activeCategory === "All" ? filtered[0] : null;
  const gridArticles = featured ? filtered.slice(1) : filtered;

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1F1D1A] py-14 md:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto space-y-12">
        {/* Header — Clean Brand Isolation */}
        <header className="border-b border-[#DFDAD0] pb-8 space-y-3 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[#69645B]">
            Fabriclicious Atelier Journal • Practical Tailoring &amp; Cloth Guides
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.06]">
            Plain-English Fabric &amp; Sewing Guides
          </h1>
          <p className="text-base text-[#524E47] leading-relaxed">
            Clear charts on GSM, usable panna width, needle sizes, bias drape,
            and pre-wash shrinkage so you choose the right bolt on the first
            try.
          </p>
        </header>

        {/* Featured Guide */}
        {featured && (
          <Link
            href={`/journal/${featured.slug}`}
            className="block bg-[#FCFAF6] border border-[#DFDAD0] hover:border-[#8B8478] transition-colors p-6 md:p-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#69645B] tabular-nums">
                  <span>{featured.publishDate}</span>
                  <span>•</span>
                  <span className="uppercase">{featured.category}</span>
                  <span>•</span>
                  <span>{featured.readTime}</span>
                </div>
                <h2 className="font-serif text-3xl md:text-4xl text-[#1F1D1A] leading-tight">
                  {featured.title}
                </h2>
                <p className="text-sm text-[#524E47] leading-relaxed max-w-2xl">
                  {featured.excerpt}
                </p>
                <span className="inline-block pt-2 font-mono text-xs uppercase tracking-wider text-[#2D4239]">
                  Read Full Guide &rarr;
                </span>
              </div>

              <div className="lg:col-span-4 bg-[#EFECE4] border border-[#DFDAD0] p-6 space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#69645B]">
                  Cutting Table Note
                </p>
                <p className="font-serif italic text-xl text-[#1F1D1A]">
                  &ldquo;Measure usable width inside the selvedges, pre-wash for
                  relaxation shrinkage, and match needle point to weave
                  density.&rdquo;
                </p>
              </div>
            </div>
          </Link>
        )}

        {/* Category Filter Bar */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDAD0] pb-3">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected =
                  (!activeCategory && cat === "All") || activeCategory === cat;
                return (
                  <Link
                    key={cat}
                    href={
                      cat === "All"
                        ? "/journal"
                        : `/journal?category=${encodeURIComponent(cat)}`
                    }
                    className={`min-h-[38px] px-3.5 py-2 font-mono text-xs uppercase tracking-wider border inline-flex items-center transition-colors ${
                      selected
                        ? "bg-[#2D4239] text-[#F7F5F0] border-[#2D4239]"
                        : "bg-[#FCFAF6] text-[#1F1D1A] border-[#DFDAD0] hover:border-[#8B8478]"
                    }`}
                  >
                    {cat}
                  </Link>
                );
              })}
            </div>
            <span className="font-mono text-xs text-[#69645B] tabular-nums">
              {filtered.length} Guides Published
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/journal/${article.slug}`}
                className="bg-[#FCFAF6] border border-[#DFDAD0] hover:border-[#8B8478] transition-colors p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#69645B] tabular-nums">
                    <span>{article.publishDate}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <span className="inline-block font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#EFECE4] text-[#524E47] border border-[#DFDAD0]">
                    {article.category}
                  </span>
                  <h3 className="font-serif text-xl text-[#1F1D1A] leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-[#524E47] leading-relaxed line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>

                <span className="pt-3 border-t border-[#DFDAD0] font-mono text-xs uppercase tracking-wider text-[#2D4239]">
                  Read Guide &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
