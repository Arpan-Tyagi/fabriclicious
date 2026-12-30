import type { MetadataRoute } from "next";
import {
  listActiveCategoriesWithStock,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
import { listPublishedJournalArticles } from "@/lib/domain/journalArchive";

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

  const productRoutes: MetadataRoute.Sitemap = fabrics.map((fabric) => ({
    url: `${baseUrl}/fabrics/${fabric.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const journalRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${baseUrl}/journal/${article.slug}`,
    lastModified: new Date(`${article.publishDate}T09:00:00+05:30`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...journalRoutes,
  ];
}
