import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JournalCover } from "@/components/JournalCover";
import { resolveJournalCoverTheme } from "@/lib/domain/journalCover";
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

  const coverTheme = resolveJournalCoverTheme(
    article.title,
    article.category,
    slug
  );
  const ogCardUrl = article.coverImageUrl
    ? article.coverImageUrl
    : `https://www.fabriclicious.com/images/journal/og/${slug}.jpg`;

  return {
    title: article.title, // Root layout template appends " | Fabriclicious" cleanly once!
    description: article.excerpt,
    alternates: { canonical: `/journal/${slug}` },
    openGraph: {
      title: `${article.title} | Fabriclicious`,
      description: article.excerpt,
      url: `https://www.fabriclicious.com/journal/${slug}`,
      type: "article",
      images: [
        {
          url: ogCardUrl,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: `${article.title} — ${coverTheme.takeawayLine}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} | Fabriclicious`,
      description: article.excerpt,
      images: [ogCardUrl],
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
            className="text-[#5C4D3E] font-medium underline underline-offset-4 hover:text-[#1C1A18]"
          >
            {label}
          </Link>
        );
      }
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-[#1C1A18]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={i}
          className="font-mono text-xs bg-[#DDD8CD] text-[#1C1A18] px-1.5 py-0.5 border border-[#CBC4B5]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={i} className="italic text-[#1C1A18]">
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
  const coverTheme = resolveJournalCoverTheme(
    article.title,
    article.category,
    slug
  );
  const coverAbsoluteUrl = article.coverImageUrl
    ? article.coverImageUrl
    : `https://www.fabriclicious.com${coverTheme.coverImage}`;
  const ogCardUrl = article.coverImageUrl
    ? article.coverImageUrl
    : `https://www.fabriclicious.com/images/journal/og/${slug}.jpg`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image:
      coverAbsoluteUrl === ogCardUrl
        ? [coverAbsoluteUrl]
        : [coverAbsoluteUrl, ogCardUrl],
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
        url: "https://www.fabriclicious.com/images/logo-horizontal.png?v=2",
      },
    },
    articleSection: article.category,
  };

  return (
    <article className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-8 md:py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <div className="max-w-3xl mx-auto space-y-7">
        <nav
          aria-label="Breadcrumb"
          className="font-mono text-xs text-[#59534B] flex flex-wrap items-center gap-2"
        >
          <Link href="/" className="hover:text-[#1C1A18]">
            Home
          </Link>
          <span>/</span>
          <Link href="/journal" className="hover:text-[#1C1A18]">
            Journal
          </Link>
          <span>/</span>
          <span className="text-[#1C1A18] truncate max-w-xs">
            {article.title}
          </span>
        </nav>

        <header className="space-y-4 border-b border-[#CBC4B5] pb-6">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#59534B] tabular-nums">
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
          <p className="font-serif italic text-lg sm:text-xl text-[#544E46] leading-relaxed bg-[#DDD8CD] border border-[#CBC4B5] p-5">
            {article.excerpt}
          </p>

          <JournalCover
            slug={article.slug}
            title={article.title}
            category={article.category}
            readTime={article.readTime}
            coverImageUrl={article.coverImageUrl}
            variant="hero"
          />
        </header>

        <div className="space-y-5 text-base text-[#1C1A18] leading-relaxed">
          {article.content
            .trim()
            .split("\n\n")
            .map((paragraph: string, idx: number) => {
              const trimmed = paragraph.trim();

              if (trimmed === "---") {
                return (
                  <hr key={idx} className="border-t border-[#CBC4B5] my-8" />
                );
              }

              if (trimmed.startsWith("## ")) {
                return (
                  <h2
                    key={idx}
                    className="font-serif text-2xl md:text-3xl tracking-tight pt-6 border-b border-[#CBC4B5] pb-2"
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
                    className="bg-[#DDD8CD] border border-[#CBC4B5] p-5 my-5 font-serif italic text-[#544E46]"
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
                    className="list-disc pl-6 space-y-2 text-[#544E46]"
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
                    className="list-decimal pl-6 space-y-2 text-[#544E46]"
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
                    className="overflow-x-auto my-6 border border-[#CBC4B5] bg-[#EAE6DD]"
                  >
                    <table className="w-full text-left text-xs font-mono border-collapse">
                      <thead className="bg-[#DDD8CD] border-b border-[#CBC4B5]">
                        <tr>
                          {headerRow.map((cell: string, cIdx: number) => (
                            <th key={cIdx} className="p-3 font-semibold">
                              {renderFormattedText(cell)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#CBC4B5]">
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
                <p key={idx} className="text-[#544E46] leading-relaxed">
                  {renderFormattedText(trimmed)}
                </p>
              );
            })}
        </div>

        {/* Swatch & Continuous Cut CTA */}
        <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-7 space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Feel First, Then Cut From One Bolt
          </p>
          <h2 className="font-serif text-2xl">
            Order 10×10 cm daylight swatches (100% credited on 2.0m+ orders).
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/swatches"
              className="min-h-[44px] px-5 py-2.5 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-wider inline-flex items-center"
            >
              Order Daylight Swatches
            </Link>
            <Link
              href="/fabrics"
              className="min-h-[44px] px-5 py-2.5 border border-[#7A7165] text-xs font-mono uppercase tracking-wider inline-flex items-center"
            >
              Browse Continuous Bolts
            </Link>
          </div>
          <p className="text-xs text-[#59534B]">
            Automatic 15% off on 10.0m–19.9m retail bags. For 20m+ sealed
            wholesale rolls, visit{" "}
            <a
              href="https://mithilaenterprises.co.in"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#1C1A18]"
            >
              mithilaenterprises.co.in
            </a>
            .
          </p>
        </section>

        {relatedArticles.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-[#CBC4B5]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
              Related Cutting-Table Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/journal/${rel.slug}`}
                  className="bg-[#EAE6DD] border border-[#CBC4B5] hover:border-[#7A7165] p-4 space-y-2"
                >
                  <p className="font-mono text-[11px] text-[#59534B] tabular-nums">
                    {rel.publishDate} • {rel.readTime}
                  </p>
                  <h3 className="font-serif text-base text-[#1C1A18] leading-snug">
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
