import type { MetadataRoute } from "next";
import {
  listActiveCategoriesWithStock,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
import { listPublishedJournalArticles } from "@/lib/domain/journalArchive";
import { resolveJournalCoverTheme } from "@/lib/domain/journalCover";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.fabriclicious.com";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/fabrics`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/swatches`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/remnants`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/journal`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/shipping`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/returns`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const [activeCategories, fabrics, articles] = await Promise.all([
    listActiveCategoriesWithStock(),
    listPublishedFabrics({ inStockOnly: true }),
    listPublishedJournalArticles(),
  ]);

  const categoryRoutes: MetadataRoute.Sitemap = activeCategories.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = fabrics.map((fabric) => {
    const toAbs = (u: string) =>
      u.startsWith("http") ? u : `${baseUrl}${u}`;
    const images = [
      fabric.heroImageUrl,
      fabric.macroWeaveUrl,
      fabric.drapeImageUrl,
      fabric.lifestyleImageUrl,
      fabric.secondaryLifestyleImageUrl,
      fabric.tertiaryLifestyleImageUrl,
    ]
      .filter((u): u is string => Boolean(u))
      .filter((u, idx, arr) => arr.indexOf(u) === idx)
      .map(toAbs);
    return {
      url: `${baseUrl}/fabrics/${fabric.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
      ...(images.length > 0 ? { images } : {}),
    };
  });

  const journalRoutes: MetadataRoute.Sitemap = articles.map((article) => {
    const theme = resolveJournalCoverTheme(
      article.title,
      article.category,
      article.slug
    );
    const sceneUrl = `${baseUrl}${theme.coverImage}`;
    const ogCardUrl = article.coverImageUrl
      ? article.coverImageUrl
      : `${baseUrl}/images/journal/og/${article.slug}.jpg`;
    return {
      url: `${baseUrl}/journal/${article.slug}`,
      lastModified: new Date(`${article.publishDate}T09:00:00+05:30`),
      changeFrequency: "monthly",
      priority: 0.8,
      images: [sceneUrl, ogCardUrl],
    };
  });

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...journalRoutes,
  ];
}
