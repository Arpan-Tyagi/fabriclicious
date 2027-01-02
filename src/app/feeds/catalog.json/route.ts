import {
  getEffectiveUsdInrRate,
  listActiveCategoriesWithStock,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
import { buildCatalogJsonFeed } from "@/lib/domain/productFeeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const [fabrics, categories, effectiveInrPerUsd] = await Promise.all([
    listPublishedFabrics({ inStockOnly: true }),
    listActiveCategoriesWithStock(),
    getEffectiveUsdInrRate(),
  ]);

  const payload = buildCatalogJsonFeed(
    fabrics,
    categories,
    effectiveInrPerUsd
  );

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
