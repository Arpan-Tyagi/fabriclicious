import type {
  ActiveCategorySummary,
  CatalogFabric,
} from "@/lib/dal/catalog";

const BASE_URL = "https://www.fabriclicious.com";
const GOOGLE_TEXTILES_CATEGORY_ID = "505384";
const GOOGLE_TEXTILES_CATEGORY_PATH =
  "Arts & Entertainment > Hobbies & Creative Arts > Arts & Crafts > Art & Crafting Materials > Textiles";

export function toAbsoluteMediaUrl(url: string): string {
  if (!url) return "";
  return url.startsWith("http") ? url : `${BASE_URL}${url}`;
}

export function getUniqueGalleryUrls(fabric: CatalogFabric): string[] {
  return [
    fabric.heroImageUrl,
    fabric.macroWeaveUrl,
    fabric.drapeImageUrl,
    fabric.lifestyleImageUrl,
    fabric.secondaryLifestyleImageUrl,
    fabric.tertiaryLifestyleImageUrl,
  ]
    .filter((u): u is string => Boolean(u && u.trim()))
    .map(toAbsoluteMediaUrl)
    .filter((u, idx, arr) => arr.indexOf(u) === idx);
}

export function formatMinorUnits(minorUnits: number): string {
  const safe = Math.max(0, Math.round(minorUnits));
  const whole = Math.floor(safe / 100);
  const frac = String(safe % 100).padStart(2, "0");
  return `${whole}.${frac}`;
}

export function formatInrPriceWithCode(paise: number): string {
  return `${formatMinorUnits(paise)} INR`;
}

export function estimateUsdCents(
  paise: number,
  effectiveInrPerUsd: number
): number {
  if (!Number.isFinite(effectiveInrPerUsd) || effectiveInrPerUsd <= 0) {
    return 0;
  }
  return Math.round(paise / effectiveInrPerUsd);
}

export function escapeXml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function capitalize(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function buildCompactTitle(title: string, maxLen = 65): string {
  if (title.length <= maxLen) return title;
  const base = title.split(" — ")[0]?.trim() || title;
  if (base.length <= maxLen) return base;
  const trimmed = base.slice(0, maxLen);
  const lastSpace = trimmed.lastIndexOf(" ");
  return lastSpace > 20 ? trimmed.slice(0, lastSpace) : trimmed;
}

function buildProductHighlights(fabric: CatalogFabric): string[] {
  return [
    `Fiber composition: ${fabric.compositionSummary}`,
    `Weight: ${fabric.gsm} GSM (±5%), ${fabric.weave} weave`,
    `Width: ${fabric.usableWidthCm} cm usable panna (${fabric.totalWidthCm} cm total)`,
    `Continuous single-bolt cuts: 0.5m to 19.9m in 0.1m steps (15% off 10m+)`,
    `Sampling: ₹149 10×10 cm daylight swatch (100% credited on 2.0m+ orders)`,
  ];
}

export function buildGoogleMerchantRssXml(fabrics: CatalogFabric[]): string {
  const itemsXml = fabrics
    .map((fabric) => {
      const gallery = getUniqueGalleryUrls(fabric);
      const primaryImg = gallery[0] || "";
      const additionalImgs = gallery.slice(1, 10);
      const categoryLabel = capitalize(fabric.categorySlug);
      const availability = fabric.inStock ? "in_stock" : "out_of_stock";
      const link = `${BASE_URL}/fabrics/${fabric.slug}`;
      const shortTitle = buildCompactTitle(fabric.title, 65);
      const highlights = buildProductHighlights(fabric)
        .map((h) => `      <g:product_highlight>${escapeXml(h)}</g:product_highlight>`)
        .join("\n");
      const additionalImgTags = additionalImgs
        .map((u) => `      <g:additional_image_link>${escapeXml(u)}</g:additional_image_link>`)
        .join("\n");
      const videoTag = fabric.drapeVideoUrl
        ? `      <g:video_link>${escapeXml(toAbsoluteMediaUrl(fabric.drapeVideoUrl))}</g:video_link>\n`
        : "";

      return `    <item>
      <g:id>${escapeXml(fabric.sku)}</g:id>
      <g:item_group_id>${escapeXml(fabric.slug)}</g:item_group_id>
      <g:title>${escapeXml(fabric.title.slice(0, 150))}</g:title>
      <g:short_title>${escapeXml(shortTitle)}</g:short_title>
      <g:description>${escapeXml(fabric.description.slice(0, 5000))}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(primaryImg)}</g:image_link>
${additionalImgTags}
${videoTag}      <g:availability>${availability}</g:availability>
      <g:price>${escapeXml(formatInrPriceWithCode(fabric.pricePerMeterPaise))}</g:price>
      <g:unit_pricing_measure>1 m</g:unit_pricing_measure>
      <g:unit_pricing_base_measure>1 m</g:unit_pricing_base_measure>
      <g:brand>Fabriclicious</g:brand>
      <g:mpn>${escapeXml(fabric.sku)}</g:mpn>
      <g:identifier_exists>false</g:identifier_exists>
      <g:condition>new</g:condition>
      <g:google_product_category>${GOOGLE_TEXTILES_CATEGORY_ID}</g:google_product_category>
      <g:product_type>${escapeXml(`Fabrics > ${categoryLabel}`)}</g:product_type>
      <g:material>${escapeXml(fabric.compositionSummary)}</g:material>
      <g:color>${escapeXml(fabric.colorName || fabric.colorFamily)}</g:color>
      <g:return_policy_label>14-day-defect-guarantee</g:return_policy_label>
${highlights}
      <g:shipping>
        <g:country>IN</g:country>
        <g:service>Insured Express Courier (Free over 1999 INR)</g:service>
        <g:price>149.00 INR</g:price>
        <g:min_handling_time>1</g:min_handling_time>
        <g:max_handling_time>2</g:max_handling_time>
        <g:min_transit_time>2</g:min_transit_time>
        <g:max_transit_time>6</g:max_transit_time>
      </g:shipping>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Fabriclicious — Continuous Single-Bolt Fabrics</title>
    <link>${BASE_URL}</link>
    <description>Retail fabric cutting studio backed by Mithila Enterprises (Est. 1984, New Delhi). Continuous single-bolt cuts from 0.5m to 19.9m in 0.1m steps.</description>
${itemsXml}
  </channel>
</rss>`;
}

export function buildOpenAiProductFeedJsonl(fabrics: CatalogFabric[]): string {
  return fabrics
    .map((fabric) => {
      const gallery = getUniqueGalleryUrls(fabric);
      const record = {
        enable_search: true,
        enable_checkout: false,
        item_id: fabric.sku,
        group_id: fabric.slug,
        title: fabric.title.slice(0, 150),
        description: fabric.description.slice(0, 5000),
        url: `${BASE_URL}/fabrics/${fabric.slug}`,
        brand: "Fabriclicious",
        seller_name: "Mithila Enterprises (Fabriclicious)",
        seller_url: BASE_URL,
        seller_privacy_policy: `${BASE_URL}/privacy`,
        seller_tos: `${BASE_URL}/terms`,
        image_url: gallery[0] || "",
        additional_image_urls: gallery.slice(1),
        availability: fabric.inStock ? "in_stock" : "out_of_stock",
        inventory_quantity_meters: fabric.totalOpenMeters,
        price: formatInrPriceWithCode(fabric.pricePerMeterPaise),
        unit_pricing_measure: "1 m",
        target_countries: ["IN", "US", "GB", "AE", "EU"],
        store_country: "IN",
        material: fabric.compositionSummary,
        color: fabric.colorName || fabric.colorFamily,
        condition: "new",
        mpn: fabric.sku,
        product_category: GOOGLE_TEXTILES_CATEGORY_PATH,
        google_product_category: GOOGLE_TEXTILES_CATEGORY_ID,
        return_policy: `${BASE_URL}/returns`,
        return_window: 14,
        shipping: "IN:::149.00 INR",
        custom_attributes: {
          weave: fabric.weave,
          gsm: fabric.gsm,
          usable_width_cm: fabric.usableWidthCm,
          total_width_cm: fabric.totalWidthCm,
          shrinkage_pct: fabric.shrinkagePct,
          opacity: fabric.opacity,
          stretch: fabric.stretch,
          origin: fabric.origin,
          hsn_code: fabric.hsnCode,
          care_instructions: fabric.careInstructions,
          min_cut_meters: 0.5,
          max_retail_cut_meters: 19.9,
          cut_step_meters: 0.1,
          bulk_discount_10m_plus: "15%",
          wholesale_handoff_url: "https://mithilaenterprises.co.in",
          swatch_price_inr: 149,
          swatch_credit_eligible_min_meters: 2.0,
          best_suited_for: fabric.bestSuitedFor,
        },
      };
      return JSON.stringify(record);
    })
    .join("\n");
}

export function buildCatalogJsonFeed(
  fabrics: CatalogFabric[],
  categories: ActiveCategorySummary[],
  effectiveInrPerUsd: number
) {
  return {
    schema_version: "1.0",
    generated_at: new Date().toISOString(),
    merchant: {
      name: "Fabriclicious",
      legal_entity: "Mithila Enterprises (Est. 1984)",
      country: "IN",
      city: "New Delhi",
      url: BASE_URL,
      gst_rate_unstitched_fabric_pct: 5,
      whatsapp_daylight_video_url: "https://wa.me/919818555220",
      policies: {
        shipping: `${BASE_URL}/shipping`,
        returns: `${BASE_URL}/returns`,
        terms: `${BASE_URL}/terms`,
        privacy: `${BASE_URL}/privacy`,
        swatches: `${BASE_URL}/swatches`,
      },
      feeds: {
        google_merchant_xml: `${BASE_URL}/feeds/google-merchant.xml`,
        openai_products_jsonl: `${BASE_URL}/feeds/openai-products.jsonl`,
        catalog_json: `${BASE_URL}/feeds/catalog.json`,
        llms_txt: `${BASE_URL}/llms.txt`,
        llms_full_txt: `${BASE_URL}/llms-full.txt`,
        sitemap_xml: `${BASE_URL}/sitemap.xml`,
      },
      ordering_rules: {
        min_cut_meters: 0.5,
        max_retail_cut_meters: 19.9,
        increment_meters: 0.1,
        auto_discount_10m_to_19_9m_pct: 15,
        wholesale_20m_plus_url: "https://mithilaenterprises.co.in",
        swatch_single_inr: 149,
        swatch_five_pack_inr: 599,
        swatch_credit_min_order_meters: 2.0,
        india_shipping_inr: 149,
        india_free_shipping_threshold_inr: 1999,
        international_dhl_usd: 28,
        international_free_dhl_threshold_usd: 250,
      },
    },
    categories: categories.map((cat) => ({
      slug: cat.slug,
      label: cat.label,
      title: cat.title,
      url: `${BASE_URL}/category/${cat.slug}`,
      gsm_range: cat.gsmRange,
      active_product_count: cat.activeProductCount,
    })),
    products: fabrics.map((fabric) => {
      const usdCents = estimateUsdCents(
        fabric.pricePerMeterPaise,
        effectiveInrPerUsd
      );
      return {
        sku: fabric.sku,
        slug: fabric.slug,
        title: fabric.title,
        category_slug: fabric.categorySlug,
        url: `${BASE_URL}/fabrics/${fabric.slug}`,
        description: fabric.description,
        in_stock: fabric.inStock,
        price_per_meter: {
          inr_paise: fabric.pricePerMeterPaise,
          inr_display: formatInrPriceWithCode(fabric.pricePerMeterPaise),
          usd_cents_estimated: usdCents,
          usd_display_estimated: `${formatMinorUnits(usdCents)} USD`,
          fx_note: "INR is the binding settlement currency; USD is indicative.",
        },
        specs: {
          fiber_composition: fabric.compositionSummary,
          weave: fabric.weave,
          gsm: fabric.gsm,
          usable_width_cm: fabric.usableWidthCm,
          total_width_cm: fabric.totalWidthCm,
          shrinkage_pct: fabric.shrinkagePct,
          opacity: fabric.opacity,
          stretch: fabric.stretch,
          origin: fabric.origin,
          color: fabric.colorName || fabric.colorFamily,
          hsn_code: fabric.hsnCode,
          care_instructions: fabric.careInstructions,
        },
        availability: {
          max_continuous_retail_cut_meters: Number(
            (fabric.maxContinuousDm / 10).toFixed(1)
          ),
          total_open_meters: fabric.totalOpenMeters,
          active_bolt_count: fabric.activeBolts.length,
        },
        best_suited_for: fabric.bestSuitedFor,
        images: getUniqueGalleryUrls(fabric),
        drape_video_url: fabric.drapeVideoUrl
          ? toAbsoluteMediaUrl(fabric.drapeVideoUrl)
          : null,
      };
    }),
  };
}

export function buildLlmsTxt(
  fabrics: CatalogFabric[],
  categories: ActiveCategorySummary[]
): string {
  const categoryLines = categories.map(
    (c) =>
      `- [${c.title}](${BASE_URL}/category/${c.slug}): ${c.activeProductCount} in-stock fabric(s), ${c.gsmRange}.`
  );

  const productLines = fabrics.map(
    (f) =>
      `- [${f.title}](${BASE_URL}/fabrics/${f.slug}): ${formatMinorUnits(f.pricePerMeterPaise)} INR/m — ${f.compositionSummary}, ${f.gsm} GSM, ${f.usableWidthCm} cm usable width, SKU ${f.sku}.`
  );

  return `# Fabriclicious

> Retail fabric cutting studio backed by Mithila Enterprises (Est. 1984, New Delhi, India). We sell continuous single-bolt fabric cuts from 0.5m to 19.9m in 0.1m steps (automatic 15% off on 10.0m–19.9m), with calibrated GSM, usable panna width disclosure, flat 5% GST on unstitched fabrics in India, and ₹149 single / ₹599 5-pack 10×10 cm daylight swatches (100% credited on orders >= 2.0m). Orders of 20.0m+ route to wholesale at https://mithilaenterprises.co.in.

## Machine-Readable Product Feeds
- [Google Merchant Center XML Feed](${BASE_URL}/feeds/google-merchant.xml): RSS 2.0 XML product feed with INR prices, multi-image gallery links, specs, shipping, and return policy.
- [OpenAI ChatGPT Shopping / ACP Feed (JSONL)](${BASE_URL}/feeds/openai-products.jsonl): UTF-8 JSONL product feed formatted for AI search discovery.
- [Structured JSON Catalog](${BASE_URL}/feeds/catalog.json): Full live catalog JSON with INR pricing, indicative USD estimates, HSN codes, and bolt stock.
- [Full Catalog Markdown (llms-full.txt)](${BASE_URL}/llms-full.txt): Complete specifications, care notes, and buying policies in one document.
- [XML Sitemap](${BASE_URL}/sitemap.xml): All canonical pages, categories, products, journal articles, and 209 image URLs.

## Active Categories
${categoryLines.join("\n")}

## In-Stock Fabrics (${fabrics.length} Active SKUs)
${productLines.join("\n")}

## Buying Tools, Policies & Support
- [All Fabrics Catalog](${BASE_URL}/fabrics): Filter in-stock continuous bolts by weave, fiber, weight, and color.
- [10×10 cm Daylight Swatches](${BASE_URL}/swatches): ₹149 single / ₹599 5-pack, 100% credited on 2.0m+ fabric orders.
- [End-of-Bolt Remnants](${BASE_URL}/remnants): Discounted < 0.8m zero-waste cuts.
- [Textile Journal](${BASE_URL}/journal): Technical guides on GSM, drape, bias cutting, shrinkage, and fabric care.
- [Shipping & 2026 Customs](${BASE_URL}/shipping): India ₹149 (free >= ₹1,999); DHL Express $28 USD (free >= $250 USD).
- [Returns & Cut-Goods Policy](${BASE_URL}/returns): 100% free pre-cut cancellation; 14-day weave/dye-lot defect guarantee.
- [Contact Okhla Cutting Studio](${BASE_URL}/contact): Request a live 15-second daylight bolt video on WhatsApp (+91 98185 55220).
- [Terms of Service](${BASE_URL}/terms): Retail cut window, swatch credit rules, and GST/Export LUT billing.
- [Privacy Policy](${BASE_URL}/privacy): India DPDP privacy disclosures.
`;
}

export function buildLlmsFullTxt(
  fabrics: CatalogFabric[],
  categories: ActiveCategorySummary[],
  effectiveInrPerUsd: number
): string {
  const sections = fabrics.map((f) => {
    const usdEst = formatMinorUnits(
      estimateUsdCents(f.pricePerMeterPaise, effectiveInrPerUsd)
    );
    return `### ${f.title}
- URL: ${BASE_URL}/fabrics/${f.slug}
- SKU: ${f.sku}
- Category: ${capitalize(f.categorySlug)}
- Price: ₹${formatMinorUnits(f.pricePerMeterPaise)} / meter (indicative ~$${usdEst} USD; binding settlement in INR)
- 10m–19.9m Bulk Tier: Automatic 15% discount
- Availability: ${f.inStock ? `In Stock (${f.totalOpenMeters.toFixed(1)}m open across ${f.activeBolts.length} bolt(s))` : "Out of Stock"}
- Fiber Composition: ${f.compositionSummary}
- Weave & Weight: ${f.weave}, ${f.gsm} GSM (±5%)
- Width (Panna): ${f.usableWidthCm} cm usable (${f.totalWidthCm} cm total)
- Shrinkage / Stretch / Opacity: ${f.shrinkagePct} | ${f.stretch} | ${f.opacity}
- Origin: ${f.origin}
- HSN Code: ${f.hsnCode}
- Care: ${f.careInstructions}
- Best Suited For: ${f.bestSuitedFor.join(", ")}
- Primary Image: ${toAbsoluteMediaUrl(f.heroImageUrl)}
- Description: ${f.description}`;
  });

  return `# Fabriclicious — Full Catalog & Buying Reference

> Backed by Mithila Enterprises (Est. 1984, New Delhi, India). Last generated: ${new Date().toISOString()}.

## Store Ordering & Shipping Summary
- **Retail Cut Window:** 0.5m to 19.9m continuous single-bolt yardage in 0.1m increments.
- **Volume Discount:** Automatic 15% off combined orders of 10.0m–19.9m.
- **Wholesale (20.0m+):** https://mithilaenterprises.co.in
- **Swatches:** ₹149 single / ₹599 5-pack (10×10 cm pinked daylight swatches, 100% credited post-tax on orders >= 2.0m).
- **GST:** Flat 5% GST on unstitched fabrics (HSN Chapters 50–60) inside India; 0% Zero-Rated IGST under Form RFD-11 LUT for commercial exports.
- **India Shipping:** ₹49 swatches-only | ₹149 continuous yardage | FREE insured express >= ₹1,999.
- **International Shipping:** DHL Express $28 USD | FREE >= $250 USD (destination VAT/duties payable by recipient).
- **Returns:** 100% free cancellation before cutting begins (PENDING_CUT); 14-day mill defect, GSM, or dye-lot replacement/refund guarantee.
- **Live Daylight Check:** WhatsApp +91 98185 55220 for a 15-second natural-window video before cutting.

## Active Categories
${categories.map((c) => `- ${c.title} (${BASE_URL}/category/${c.slug}): ${c.activeProductCount} SKU(s), ${c.gsmRange}`).join("\n")}

## Complete Active Fabric Catalog (${fabrics.length} SKUs)

${sections.join("\n\n")}
`;
}
