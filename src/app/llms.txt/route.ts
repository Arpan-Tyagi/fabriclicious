import {
  listActiveCategoriesWithStock,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
import { buildLlmsTxt } from "@/lib/domain/productFeeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const [fabrics, categories] = await Promise.all([
    listPublishedFabrics({ inStockOnly: true }),
    listActiveCategoriesWithStock(),
  ]);

  const md = buildLlmsTxt(fabrics, categories);

  return new Response(md, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
