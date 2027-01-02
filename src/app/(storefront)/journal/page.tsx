import type { Metadata } from "next";
import Link from "next/link";
import { JournalCover } from "@/components/JournalCover";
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
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-8 md:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto space-y-6 md:space-y-8">
        {/* Header — Clean Brand Isolation */}
        <header className="border-b border-[#CBC4B5] pb-5 space-y-2 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Fabriclicious Journal • Practical Tailoring &amp; Cloth Guides
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.06]">
            Plain-English Fabric &amp; Sewing Guides
          </h1>
          <p className="text-sm sm:text-base text-[#544E46] leading-relaxed">
            Clear charts on GSM, usable panna width, needle sizes, bias drape,
            and pre-wash shrinkage so you choose the right bolt on the first
            try.
          </p>
        </header>

        {/* Featured Guide */}
        {featured && (
          <Link
            href={`/journal/${featured.slug}`}
            className="group block bg-[#EAE6DD] border border-[#CBC4B5] hover:border-[#7A7165] transition-colors duration-200 ease-atelier-out p-4 sm:p-5 md:p-6 rounded-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <JournalCover
                  slug={featured.slug}
                  title={featured.title}
                  category={featured.category}
                  readTime={featured.readTime}
                  coverImageUrl={featured.coverImageUrl}
                  variant="featured"
                />
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#59534B] tabular-nums">
                  <span>{featured.publishDate}</span>
                  <span>•</span>
                  <span className="uppercase">{featured.category}</span>
                  <span>•</span>
                  <span>{featured.readTime}</span>
                </div>
                <h2 className="font-serif text-3xl md:text-4xl text-[#1C1A18] leading-tight">
                  {featured.title}
                </h2>
                <p className="text-sm text-[#544E46] leading-relaxed max-w-2xl">
                  {featured.excerpt}
                </p>
                <span className="inline-block pt-2 font-mono text-xs uppercase tracking-wider text-[#5C4D3E] font-medium">
                  Read Full Guide &rarr;
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Category Filter Bar */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CBC4B5] pb-3">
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
                        ? "bg-[#5C4D3E] text-[#E6E2D8] border-[#5C4D3E]"
                        : "bg-[#EAE6DD] text-[#1C1A18] border-[#CBC4B5] hover:border-[#7A7165]"
                    }`}
                  >
                    {cat}
                  </Link>
                );
              })}
            </div>
            <span className="font-mono text-xs text-[#59534B] tabular-nums">
              {filtered.length} Guides Published
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/journal/${article.slug}`}
                className="group bg-[#EAE6DD] border border-[#CBC4B5] hover:border-[#7A7165] transition-colors p-4 rounded-2xl flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <JournalCover
                    slug={article.slug}
                    title={article.title}
                    category={article.category}
                    readTime={article.readTime}
                    coverImageUrl={article.coverImageUrl}
                    variant="card"
                  />
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#59534B] tabular-nums">
                    <span>{article.publishDate}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="font-serif text-xl text-[#1C1A18] group-hover:text-pine transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-[#544E46] leading-relaxed line-clamp-2">
                    {article.excerpt}
                  </p>
                </div>

                <span className="pt-3 border-t border-[#CBC4B5] font-mono text-xs uppercase tracking-wider text-[#5C4D3E]">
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
