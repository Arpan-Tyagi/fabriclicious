import { listPublishedFabrics } from "@/lib/dal/catalog";
import { buildGoogleMerchantRssXml } from "@/lib/domain/productFeeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const fabrics = await listPublishedFabrics({ inStockOnly: true });
  const xml = buildGoogleMerchantRssXml(fabrics);

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
