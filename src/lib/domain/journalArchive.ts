import "server-only";
import { unstable_cache } from "next/cache";
import {
  FABRIC_JOURNAL_ARTICLES,
  type JournalArticle,
} from "@/data/journalArticles";
import { getTodayIST, isArticlePublished } from "@/lib/journalVisibility";
import { createPublicClient } from "@/lib/supabase/public";

export interface UnifiedJournalEntry {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  publishDate: string;
  content: string;
  coverImageUrl?: string | null;
  source: "static" | "database";
}

function mapStaticArticle(a: JournalArticle): UnifiedJournalEntry {
  return {
    slug: a.slug,
    title: a.title,
    category: a.category,
    readTime: a.readTime,
    excerpt: a.excerpt,
    publishDate: a.publishDate,
    content: a.content,
    coverImageUrl: null,
    source: "static",
  };
}

const fetchDbPublishedPosts = unstable_cache(
  async (): Promise<UnifiedJournalEntry[]> => {
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("blog_posts")
        .select(
          "slug, title, excerpt, content, category, cover_image_url, read_time_minutes, published_at, created_at"
        )
        .eq("is_published", true)
        .order("published_at", { ascending: false });

      if (error || !data) return [];

      return data.map((row) => {
        const rawDate = (row.published_at || row.created_at || "").slice(0, 10);
        return {
          slug: row.slug,
          title: row.title,
          category: row.category || "Textile Guide",
          readTime: `${row.read_time_minutes || 6} min read`,
          excerpt: row.excerpt,
          publishDate: rawDate || "2026-11-17",
          content: row.content,
          coverImageUrl: row.cover_image_url,
          source: "database" as const,
        };
      });
    } catch {
      return [];
    }
  },
  ["journal-db-published-posts-v2"],
  { revalidate: 86400, tags: ["journal-archive"] }
);

export async function listPublishedJournalArticles(
  referenceDateIst?: string
): Promise<UnifiedJournalEntry[]> {
  const todayIst = referenceDateIst || getTodayIST();
  const merged = new Map<string, UnifiedJournalEntry>();

  for (const article of Object.values(FABRIC_JOURNAL_ARTICLES)) {
    if (isArticlePublished(article.publishDate, todayIst)) {
      merged.set(article.slug, mapStaticArticle(article));
    }
  }

  const dbPosts = await fetchDbPublishedPosts();
  for (const post of dbPosts) {
    if (isArticlePublished(post.publishDate, todayIst)) {
      merged.set(post.slug, post);
    }
  }

  return Array.from(merged.values()).sort((a, b) =>
    b.publishDate.localeCompare(a.publishDate)
  );
}

export async function getPublishedJournalArticleBySlug(
  slug: string,
  referenceDateIst?: string
): Promise<UnifiedJournalEntry | null> {
  const todayIst = referenceDateIst || getTodayIST();
  const staticHit = FABRIC_JOURNAL_ARTICLES[slug];
  if (staticHit) {
    return isArticlePublished(staticHit.publishDate, todayIst)
      ? mapStaticArticle(staticHit)
      : null;
  }

  const dbPosts = await fetchDbPublishedPosts();
  const dbHit = dbPosts.find((p) => p.slug === slug);
  if (!dbHit) return null;
  return isArticlePublished(dbHit.publishDate, todayIst) ? dbHit : null;
}

export function listStaticPublishedSlugsForBuild(): string[] {
  const todayIst = getTodayIST();
  return Object.values(FABRIC_JOURNAL_ARTICLES)
    .filter((a) => isArticlePublished(a.publishDate, todayIst))
    .map((a) => a.slug);
}
