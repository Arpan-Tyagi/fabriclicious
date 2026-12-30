import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPublishedJournalArticleBySlug,
  listPublishedJournalArticles,
  listStaticPublishedSlugsForBuild,
} from "@/lib/domain/journalArchive";

export async function generateStaticParams() {
  return listStaticPublishedSlugsForBuild().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedJournalArticleBySlug(slug);

  if (!article) {
    return {
      title: "Guide Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: article.title, // Root layout template appends " | Fabriclicious" cleanly once!
    description: article.excerpt,
    alternates: { canonical: `/journal/${slug}` },
    openGraph: {
      title: `${article.title} | Fabriclicious`,
      description: article.excerpt,
      url: `https://www.fabriclicious.com/journal/${slug}`,
      type: "article",
    },
  };
}

function renderFormattedText(text: string) {
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
      const match = part.match(/^\[(.*?)\]\((.*?)\)$/);
      if (match) {
        const [, label, url] = match;
        return (
          <Link
            key={i}
            href={url}
            className="text-[#2D4239] font-medium underline underline-offset-4 hover:text-[#1F1D1A]"
          >
            {label}
          </Link>
        );
      }
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-[#1F1D1A]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={i}
          className="font-mono text-xs bg-[#EFECE4] text-[#1F1D1A] px-1.5 py-0.5 border border-[#DFDAD0]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={i} className="italic text-[#1F1D1A]">
          {part.slice(1, -1)}
        </em>
      );
    }

    return part;
  });
}

export default async function JournalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allPublished] = await Promise.all([
    getPublishedJournalArticleBySlug(slug),
    listPublishedJournalArticles(),
  ]);

  if (!article) {
    notFound();
  }

  const relatedArticles = allPublished
    .filter((a) => a.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.category === article.category) -
        Number(a.category === article.category)
    )
    .slice(0, 3);

  const publishTimestamp = `${article.publishDate}T09:00:00+05:30`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    url: `https://www.fabriclicious.com/journal/${slug}`,
    datePublished: publishTimestamp,
    dateModified: publishTimestamp,
    author: {
      "@type": "Organization",
      name: "Fabriclicious Cutting Studio",
      url: "https://www.fabriclicious.com",
    },
    publisher: {
      "@type": "Organization",
      name: "Fabriclicious",
      logo: {
        "@type": "ImageObject",
        url: "https://www.fabriclicious.com/images/logo-horizontal.svg",
      },
    },
    articleSection: article.category,
  };

  return (
    <article className="min-h-screen bg-[#F7F5F0] text-[#1F1D1A] py-12 md:py-16 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <div className="max-w-3xl mx-auto space-y-10">
        <nav
          aria-label="Breadcrumb"
          className="font-mono text-xs text-[#69645B] flex flex-wrap items-center gap-2"
        >
          <Link href="/" className="hover:text-[#1F1D1A]">
            Home
          </Link>
          <span>/</span>
          <Link href="/journal" className="hover:text-[#1F1D1A]">
            Journal
          </Link>
          <span>/</span>
          <span className="text-[#1F1D1A] truncate max-w-xs">
            {article.title}
          </span>
        </nav>

        <header className="space-y-5 border-b border-[#DFDAD0] pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#69645B] tabular-nums">
            <span>{article.publishDate}</span>
            <span>•</span>
            <span className="uppercase">{article.category}</span>
            <span>•</span>
            <span>{article.readTime}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl tracking-tight leading-[1.1]">
            {article.title}
          </h1>

          {/* Clean hairline-framed summary — zero AI-slop thick border-l-2 side-tab */}
          <p className="font-serif italic text-lg sm:text-xl text-[#524E47] leading-relaxed bg-[#EFECE4] border border-[#DFDAD0] p-5">
            {article.excerpt}
          </p>
        </header>

        <div className="space-y-5 text-base text-[#1F1D1A] leading-relaxed">
          {article.content
            .trim()
            .split("\n\n")
            .map((paragraph: string, idx: number) => {
              const trimmed = paragraph.trim();

              if (trimmed === "---") {
                return (
                  <hr key={idx} className="border-t border-[#DFDAD0] my-8" />
                );
              }

              if (trimmed.startsWith("## ")) {
                return (
                  <h2
                    key={idx}
                    className="font-serif text-2xl md:text-3xl tracking-tight pt-6 border-b border-[#DFDAD0] pb-2"
                  >
                    {trimmed.replace("## ", "").trim()}
                  </h2>
                );
              }

              if (trimmed.startsWith("### ")) {
                return (
                  <h3
                    key={idx}
                    className="font-serif text-xl md:text-2xl tracking-tight pt-3"
                  >
                    {trimmed.replace("### ", "").trim()}
                  </h3>
                );
              }

              if (trimmed.startsWith("#### ")) {
                return (
                  <h4
                    key={idx}
                    className="font-serif text-lg font-medium pt-2"
                  >
                    {trimmed.replace("#### ", "").trim()}
                  </h4>
                );
              }

              if (trimmed.startsWith("# ")) {
                return null;
              }

              if (trimmed.startsWith("> ")) {
                const quoteText = trimmed.replace(/^>\s*/gm, "");
                return (
                  <blockquote
                    key={idx}
                    className="bg-[#EFECE4] border border-[#DFDAD0] p-5 my-5 font-serif italic text-[#524E47]"
                  >
                    {renderFormattedText(quoteText)}
                  </blockquote>
                );
              }

              if (trimmed.startsWith("- ")) {
                const listItems = trimmed
                  .split("\n- ")
                  .map((item: string) => item.replace(/^- /, "").trim());
                return (
                  <ul
                    key={idx}
                    className="list-disc pl-6 space-y-2 text-[#524E47]"
                  >
                    {listItems.map((it: string, i: number) => (
                      <li key={i}>{renderFormattedText(it)}</li>
                    ))}
                  </ul>
                );
              }

              if (/^\d+\.\s/.test(trimmed)) {
                const listItems = trimmed
                  .split(/\n(?=\d+\.\s)/)
                  .map((s) => s.replace(/^\d+\.\s*/, "").trim());
                return (
                  <ol
                    key={idx}
                    className="list-decimal pl-6 space-y-2 text-[#524E47]"
                  >
                    {listItems.map((it: string, i: number) => (
                      <li key={i}>{renderFormattedText(it)}</li>
                    ))}
                  </ol>
                );
              }

              if (trimmed.startsWith("|")) {
                const rows = trimmed
                  .split("\n")
                  .filter((r: string) => !r.includes("---"))
                  .map((r: string) =>
                    r
                      .split("|")
                      .map((c: string) => c.trim())
                      .filter(Boolean)
                  );
                if (rows.length === 0) return null;
                const headerRow = rows[0];
                const bodyRows = rows.slice(1);

                return (
                  <div
                    key={idx}
                    className="overflow-x-auto my-6 border border-[#DFDAD0] bg-[#FCFAF6]"
                  >
                    <table className="w-full text-left text-xs font-mono border-collapse">
                      <thead className="bg-[#EFECE4] border-b border-[#DFDAD0]">
                        <tr>
                          {headerRow.map((cell: string, cIdx: number) => (
                            <th key={cIdx} className="p-3 font-semibold">
                              {renderFormattedText(cell)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFDAD0]">
                        {bodyRows.map((row: string[], rIdx: number) => (
                          <tr key={rIdx}>
                            {row.map((cell: string, cIdx: number) => (
                              <td key={cIdx} className="p-3">
                                {renderFormattedText(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              return (
                <p key={idx} className="text-[#524E47] leading-relaxed">
                  {renderFormattedText(trimmed)}
                </p>
              );
            })}
        </div>

        {/* Swatch & Continuous Cut CTA */}
        <section className="bg-[#FCFAF6] border border-[#DFDAD0] p-7 space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-[#69645B]">
            Feel First, Then Cut From One Bolt
          </p>
          <h2 className="font-serif text-2xl">
            Order 10×10 cm daylight swatches (100% credited on 2.0m+ orders).
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/swatches"
              className="min-h-[44px] px-5 py-2.5 bg-[#2D4239] text-[#F7F5F0] font-mono text-xs uppercase tracking-wider inline-flex items-center"
            >
              Order Daylight Swatches
            </Link>
            <Link
              href="/fabrics"
              className="min-h-[44px] px-5 py-2.5 border border-[#8B8478] text-xs font-mono uppercase tracking-wider inline-flex items-center"
            >
              Browse Continuous Bolts
            </Link>
          </div>
          <p className="text-xs text-[#69645B]">
            Automatic 15% off on 10.0m–19.9m retail bags. For 20m+ sealed
            wholesale rolls, visit{" "}
            <a
              href="https://mithilaenterprises.co.in"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#1F1D1A]"
            >
              mithilaenterprises.co.in
            </a>
            .
          </p>
        </section>

        {relatedArticles.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-[#DFDAD0]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#69645B]">
              Related Cutting-Table Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/journal/${rel.slug}`}
                  className="bg-[#FCFAF6] border border-[#DFDAD0] hover:border-[#8B8478] p-4 space-y-2"
                >
                  <p className="font-mono text-[11px] text-[#69645B] tabular-nums">
                    {rel.publishDate} • {rel.readTime}
                  </p>
                  <h3 className="font-serif text-base text-[#1F1D1A] leading-snug">
                    {rel.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
