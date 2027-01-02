import {
  getEffectiveUsdInrRate,
  listActiveCategoriesWithStock,
  listPublishedFabrics,
} from "@/lib/dal/catalog";
import { buildLlmsFullTxt } from "@/lib/domain/productFeeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const [fabrics, categories, effectiveInrPerUsd] = await Promise.all([
    listPublishedFabrics({ inStockOnly: true }),
    listActiveCategoriesWithStock(),
    getEffectiveUsdInrRate(),
  ]);

  const md = buildLlmsFullTxt(fabrics, categories, effectiveInrPerUsd);

  return new Response(md, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
