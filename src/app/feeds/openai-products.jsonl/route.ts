import { listPublishedFabrics } from "@/lib/dal/catalog";
import { buildOpenAiProductFeedJsonl } from "@/lib/domain/productFeeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const fabrics = await listPublishedFabrics({ inStockOnly: true });
  const jsonl = buildOpenAiProductFeedJsonl(fabrics);

  return new Response(jsonl, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
