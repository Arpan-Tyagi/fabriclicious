# AI Commerce & Multi-Channel Product Visibility Guide

- **Date:** 2027-01-02
- **Domain:** `https://www.fabriclicious.com`
- **Active Catalog:** 18 live SKUs synced dynamically from Supabase (`nhmarliyovmucuqryceg`) — zero manual feed editing required when adding new fabrics.

---

## 1. Live Machine-Readable Product Feeds & AI Discovery Endpoints

All endpoints are hosted **outside `/api/`** so `robots.txt` (`Allow: /`) permits search engines, Google Merchant Center fetchers, and live AI retrieval agents (`ChatGPT-User`, `Perplexity-User`, `Claude-User`, `Google-Agent`) to fetch them cleanly.

| Channel / Purpose | Live URL | Format | Key Spec Compliance |
| :--- | :--- | :--- | :--- |
| **Google Merchant Center / Shopping / AI Mode** | `https://www.fabriclicious.com/feeds/google-merchant.xml` | RSS 2.0 XML (`xmlns:g`) | `g:id`, `g:title`, `g:short_title`, `g:description`, `g:image_link` + all `g:additional_image_link` gallery shots, `g:price` (`INR`), `g:unit_pricing_measure` (`1 m`), `g:google_product_category` (`505384` — Textiles), `g:material`, `g:color`, `g:mpn`, `g:identifier_exists=false`, 5 `g:product_highlight` bullets, `g:shipping` (`IN`, `149.00 INR`, 1–2d handling / 2–6d transit), `g:return_policy_label` |
| **OpenAI ChatGPT Shopping / ACP Discovery Feed** | `https://www.fabriclicious.com/feeds/openai-products.jsonl` | UTF-8 JSONL (`application/x-ndjson`) | `enable_search: true`, `enable_checkout: false` *(truthful until ACP Stripe Delegated Payment onboarding completes)*, `item_id`, `group_id`, `title`, `description`, `url`, `brand`, `seller_name`, `seller_privacy_policy`, `seller_tos`, `image_url`, `additional_image_urls`, `availability`, `price`, `target_countries`, `store_country`, `return_policy`, `return_window`, `shipping`, `custom_attributes` (GSM, usable width, HSN, weave, shrinkage, cut tiers, swatch credit rules) |
| **Perplexity Merchant / AI Agents / Meta / Pinterest** | `https://www.fabriclicious.com/feeds/catalog.json` | JSON (`CORS *`) | Full live catalog with INR minor units (`paise`), indicative USD estimates (`cents`), HSN codes, bolt stock availability, category rollups, policy URLs, and cross-feed links |
| **LLM Discovery Index (`llmstxt.org`)** | `https://www.fabriclicious.com/llms.txt` | Markdown (`text/plain`) | Spec-compliant H1 + summary blockquote + H2 link groups covering feeds, active categories, all 18 in-stock fabrics with price/composition/GSM/width, and store policies |
| **Full Compiled Catalog for AI Prompts** | `https://www.fabriclicious.com/llms-full.txt` | Markdown (`text/plain`) | Complete spec sheets, care instructions, HSN codes, GST 2.0 rules, swatch credit rules, and shipping matrix in a single fetch |
| **Search Engine XML Sitemap** | `https://www.fabriclicious.com/sitemap.xml` | XML Sitemap + Images | 95 `<loc>` URLs and 209 `<image:loc>` entries |

---

## 2. How Products Appear & Sell Inside AI Models (Real-World Status)

| AI / Shopping Platform | Discovery (Answers & Prompts) | Direct In-Chat Checkout ("Buy from AI Prompt") | What You Need To Do Next |
| :--- | :--- | :--- | :--- |
| **Google Search, Shopping & AI Mode / Gemini** | **Ready** — `Product`, `BreadcrumbList`, `OfferShippingDetails`, `MerchantReturnPolicy` live on 18/18 PDPs + `/feeds/google-merchant.xml` | **Google UCP / Free Listings** — Merchant Center feed powers free product listings across Google Shopping, Images, and AI Mode | Create/open **Google Merchant Center** → **Data Sources → Add product source → Scheduled fetch** → paste `https://www.fabriclicious.com/feeds/google-merchant.xml` (daily fetch). |
| **ChatGPT Shopping (OpenAI)** | **Ready** — `ChatGPT-User` & `OAI-SearchBot` allowed in Cloudflare + `/feeds/openai-products.jsonl` live | **ACP Instant Checkout** — Requires OpenAI Merchant portal approval + Stripe Delegated Payment (`enable_checkout: true`). Because Fabriclicious currently uses **Razorpay** in India, shoppers discover in ChatGPT and click straight to `/fabrics/<slug>` to complete checkout | Apply at OpenAI's **ChatGPT Shopping Merchant Portal** and submit `https://www.fabriclicious.com/feeds/openai-products.jsonl` as a hosted URL feed. |
| **Perplexity Shopping** | **Ready** — `Perplexity-User` & `PerplexityBot` allowed in Cloudflare + `/llms.txt` + `/feeds/catalog.json` | **Perplexity Merchant Program** — Free enrollment with structured feed sync (direct purchase via PayPal/Shopify or link-through) | Apply to **Perplexity Merchant Program** and link `https://www.fabriclicious.com/feeds/catalog.json` or `google-merchant.xml`. |
| **Claude / Anthropic Search** | **Ready** — `Claude-User` & `Claude-SearchBot` allowed in Cloudflare while `ClaudeBot` (training) stays blocked; `/llms.txt` & `/llms-full.txt` live | Link-through checkout to `/fabrics/<slug>` | Automatic — no merchant submission portal required. |
| **Meta (Instagram / WhatsApp Shop)** & **Pinterest Catalogs** | Ready to ingest via scheduled XML/JSON feed | In-app catalog tags linking straight to `/fabrics/<slug>` | In **Meta Commerce Manager** and **Pinterest Catalogs**, add `https://www.fabriclicious.com/feeds/google-merchant.xml` as a scheduled daily data feed. |

---

## 3. Primary Sources Referenced

1. **Google Merchant Center Product Data Specification & RSS 2.0 XML:** `xmlns:g="http://base.google.com/ns/1.0"`, required & AI discovery attributes (`g:short_title`, `g:product_highlight`, `g:shipping`, `g:unit_pricing_measure`).
2. **Google Product Taxonomy:** Official ID **`505384`** — `Arts & Entertainment > Hobbies & Creative Arts > Arts & Crafts > Art & Crafting Materials > Textiles`.
3. **OpenAI Product Feed Specification / Agentic Commerce Protocol (ACP):** Open standard (OpenAI + Stripe) defining UTF-8 JSONL/CSV/TSV catalog feeds (`enable_search`, `enable_checkout`, `item_id`, `price`, `availability`, `target_countries`, `store_country`, `seller_privacy_policy`, `seller_tos`).
4. **Google Universal Commerce Protocol (`ucp.dev`):** Open standard powering native cart/checkout orchestration across Google AI Mode and Gemini.
5. **Perplexity Merchant Program:** Free structured catalog ingestion for Perplexity Shopping recommendations.
6. **`llmstxt.org` Specification:** Root `/llms.txt` concise index and `/llms-full.txt` single-fetch compiled reference.

---

## 4. Truthful Constraints & Honest Boundaries

- **Direct in-chat card charging (`enable_checkout: true`):** OpenAI ACP Instant Checkout currently requires a participating Delegated Payment PSP (Stripe). Fabriclicious uses **Razorpay Manual Capture** for INR GST 2.0 compliance and bolt-hold safety, so `openai-products.jsonl` truthfully declares `enable_checkout: false` while enabling full conversational discovery and one-click checkout handoff to `https://www.fabriclicious.com/fabrics/<slug>`.
- **GTIN/EAN:** Custom-cut fabric bolts do not carry retail barcodes, so Google Merchant Center receives `g:identifier_exists=false` + `g:brand=Fabriclicious` + `g:mpn=<SKU>`.
- **Currency Integrity:** INR is the binding settlement currency across all feeds; indicative USD amounts in `catalog.json` and `llms-full.txt` are explicitly labeled as estimates.
- **No `FAQPage` JSON-LD:** Omitted intentionally (retired by Google May 7, 2026).

---

## 5. Verification & Leading Indicators

- **Immediate post-deploy:** Every endpoint returns HTTP `200`, valid MIME type (`application/xml`, `application/x-ndjson`, `application/json`, `text/plain`), all **18 active SKUs**, and zero `/api/` disallow conflicts.
- **14 days:** Google Merchant Center reports `18/18` active approved products with zero missing-field or shipping errors.
- **30 days:** Monitor referral traffic in GA4/GTM from `chatgpt.com`, `perplexity.ai`, `claude.ai`, and Google Shopping / Free Listings.
