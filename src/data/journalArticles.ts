import { BATCH_1_ARTICLES } from "./articles/batch1";
import { BATCH_2_ARTICLES } from "./articles/batch2";
import { BATCH_3_ARTICLES } from "./articles/batch3";
import { BATCH_4_ARTICLES } from "./articles/batch4";
import { BATCH_5_ARTICLES } from "./articles/batch5";
import { BATCH_6_ARTICLES } from "./articles/batch6";
import { BATCH_7_ARTICLES } from "./articles/batch7";
import { BATCH_8_ARTICLES } from "./articles/batch8";
import { BATCH_9_ARTICLES } from "./articles/batch9";
import { BATCH_10_ARTICLES } from "./articles/batch10";

export interface JournalArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  publishDay: string;
  publishSlot: "Morning" | "Evening";
  publishDate: string; // ISO Date YYYY-MM-DD
  targetKeyword: string;
  pastel: string;
  content: string;
}

export const FABRIC_JOURNAL_ARTICLES: Record<string, JournalArticle> = {
  ...BATCH_1_ARTICLES,
  ...BATCH_2_ARTICLES,
  ...BATCH_3_ARTICLES,
  ...BATCH_4_ARTICLES,
  ...BATCH_5_ARTICLES,
  ...BATCH_6_ARTICLES,
  ...BATCH_7_ARTICLES,
  ...BATCH_8_ARTICLES,
  ...BATCH_9_ARTICLES,
  ...BATCH_10_ARTICLES,
};

export const ATELIER_JOURNAL_ARTICLES = FABRIC_JOURNAL_ARTICLES;
