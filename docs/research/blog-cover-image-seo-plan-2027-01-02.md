# Blog Cover Image & Search Preview SEO Plan (2027-01-02)

**Scope:** All **56 static journal articles** (`55` published through `2027-01-02`, `1` scheduled for `2027-01-03`) in `src/data/articles/batch1.ts`–`batch10.ts`. Verified `public.blog_posts` in Supabase project `nhmarliyovmucuqryceg` currently contains `0` rows.

---

## 1. Primary-Source Research Findings

| Surface / Spec | Verified Requirement | Source | Current Fabriclicious Status |
|---|---|---|---|
| **Google Discover & Article Lead Image** | `>= 1200 px` wide, `> 300,000` total pixels, **16:9** landscape preferred; avoid text-heavy graphics and never use site logos as lead images. | [Google Search Central — Discover](https://developers.google.com/search/docs/appearance/google-discover) | **PARTIAL** — 7 covers are `1200×675` (`810,000 px`), but all 55 articles share just 7 generic files. |
| **`max-image-preview:large`** | Required HTML directive to unlock large image cards in Google Discover and Search. | [Google Search Central — Robots meta tag](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) | **PASS** — Set in `src/app/layout.tsx:69-76`. |
| **`BlogPosting` Structured Data `image`** | Provide representative, unique images per article (not generic placeholders/logos). Multi-ratio array (`16:9`, `4:3`, `1:1`), each `>= 50,000 px`, lets Google select best crops across surfaces. | [Google Search Central — Article schema](https://developers.google.com/search/docs/appearance/structured-data/article) | **PARTIAL** — `src/app/(storefront)/journal/[slug]/page.tsx` emits a single `16:9` URL shared by many posts. |
| **Image Sitemap (`<image:loc>`)** | Declare `images` in `MetadataRoute.Sitemap` (supported natively in Next.js 16 `SitemapFile` at `metadata-interface.d.ts:577-585`). Note: legacy `<image:caption>`, `<image:title>`, `<image:geo_location>`, `<image:license>` tags are deprecated. | [Google Search Central — Image Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps) | **MISSING** — `src/app/sitemap.ts` emits no `images` array for journal or product URLs. |
| **Open Graph (`og:image`) — WhatsApp, LinkedIn, X, Facebook** | Absolute `https://` URL, recommended **`1200×630` (1.91:1)**, explicit `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`. Use **JPEG/PNG** (not SVG; WhatsApp historically drops WebP and files `> 500–600 KB`). Keep text/subjects inside central safe zone. | [Open Graph Protocol](https://ogp.me/) | **FAIL** — (1) Journal articles use `WebP` `1200×675` without baked-in headline/diagram text; (2) Root `src/app/layout.tsx:53-68` falls back to `/images/logo-horizontal.svg` (SVG unsupported by OG scrapers). |
| **Duplicate Images Across URLs** | Google resolves reused files via surrounding page title/H1/alt text, so sharing 7 photos across 55 articles weakens visual differentiation in Google Images, Discover, and social feeds. | [Google Search Central — Image SEO best practices](https://developers.google.com/search/docs/appearance/google-images) | **GAP** — 23 articles share `buying-guides.webp`; 17 share `craftsmanship.webp`. |

---

## 2. Core Synthesis: Why a Dual-Layer Cover Architecture Wins

Users ask: *"when people see a blog on search or the page, they should understand what it is about just by the image."* Google Search Central explicitly warns against text-heavy images on Discover/Article lead photos, **while** social/WhatsApp/link previews convert far higher with a crisp baked-in headline card.

Separating the two assets solves **both** constraints with zero compromise:

1. **Layer A — Clean, Topic-Specific Editorial Photography (On-Page Hero, Google Discover, Google Images & `BlogPosting.image`)**
   - Path: `public/images/journal/scenes/<scene-id>.webp` (`1200×675`, `16:9`, sRGB WebP `<= 110 KB`, `hasIcc: true`, zero embedded text, zero watermarks).
   - Expand from **7 generic category scenes** to **24 distinct fabric-subject scenes** so every article's photograph visually depicts its exact subject (e.g., herringbone vs. houndstooth tweed, 44" vs. 58" measuring tape, corduroy wales, velvet nap, sewing needles, palazzo drape, wedding silk, cotton vs. linen shirts, monsoon dry-test, GST invoice desk, etc.).
   - Emit multi-ratio `image` entries (`16:9` primary, plus `4:3` and `1:1` generated crops via `sharp`) in `BlogPosting` JSON-LD for high-priority articles / all 56 posts.
2. **Layer B — Unique Per-Article Branded Preview Card (`og:image`, `twitter:image` & Search-Share Thumbnails)**
   - Path: `public/images/journal/og/<slug>.jpg` (`1200×630`, `1.91:1`, sRGB JPEG `80–160 KB`, safely under WhatsApp's 500 KB cap).
   - Pre-generated deterministically at build/script time via `sharp 0.35.6` + SVG typography compositing (zero runtime Worker CPU overhead):
     - Background: the article's matched **topic-specific studio scene** (`scenes/<scene-id>.webp`) with dark-umber stepped scrim.
     - Baked into pixels inside the central `1080×520` safe zone:
       - Top pill: short category tag (`BUYING GUIDE`, `TAILORING`, `TEXTILE SCIENCE`, `B2B SOURCING`) + bold topic metric (`44" vs 58"`, `80–500 GSM`, `1.5%–5.0%`, `5% GST`, `NAP UP vs DOWN`, `15% @ 10M+`).
       - Headline: **short, punchy visual card title** (36–46px Newsreader/serif or clean Georgia fallback, max 2–3 lines, readable even as a tiny mobile WhatsApp thumbnail).
       - Bottom line: plain-English 1-sentence takeaway + subtle `Fabriclicious` wordmark.
   - Explicitly declare `og:image`, `og:image:type: "image/jpeg"`, `og:image:width: 1200`, `og:image:height: 630`, `og:image:alt`, and `twitter:image`.
   - **On `/journal` grid cards:** Display the clean topic scene WebP + crisp HTML pill/caption overlay (already live and WCAG-verified). Optionally add a **clean visual icon/diagram strip** on hero cards only without obscuring the cloth texture.

> **Thinking-Framework Validation**
> - **THINK (First Principle):** Humans judge clickworthiness in `< 400 ms` from the image itself on WhatsApp/social/feeds; Google Discover rewards clean high-res topic-authentic photography without promo clutter. Splitting Layer A (`WebP` photo for Discover/`BlogPosting`) and Layer B (`JPEG` title card for `og:image`/`twitter:image`) optimizes each crawler and human surface independently.
> - **CONNECT-system (Dependency Order):** (1) Clean title typos & cannibalization notes → (2) Generate 17 new topic-specific studio scenes (total `24`) → (3) Generate 56 unique `og/<slug>.jpg` cards + root `og-default.jpg` → (4) Wire `journalCover.ts`, `journal/[slug]/page.tsx`, `layout.tsx`, and `sitemap.ts` → (5) Deploy + verify live with Playwright, OG/Twitter validators, and GSC URL Inspection.
> - **ACCEPT (Falsifiability — How Would We Know This Failed?):** (a) WhatsApp/LinkedIn/X share preview renders blank, SVG, cropped text, or generic image; (b) GSC reports `image` structured data warnings or Discover eligibility loss; (c) `/journal` grid LCP regresses past `2.5s` or CLS exceeds `0.05`.
> - **GROW (Leading Indicators):** GSC Discover impressions/CTR, Google Images impressions for non-branded queries (`corduroy wale chart`, `44 vs 58 inch fabric chart`, `fabric gsm chart`, `herringbone vs houndstooth`), and `>= 100%` unique `og:image` coverage across all sitemap URLs.

---

## 3. Strategic Visual Taxonomy: 24 Topic Scenes Mapped to All 56 Articles

### Existing 7 Scenes (Reuse & Keep — Already Verified `1200×675` sRGB WebP)
1. `buying-guides` (`public/images/journal/buying-guides.webp`) — Folded natural fabrics stack (voile → boiled wool) + brass ruler.
2. `craftsmanship` (`public/images/journal/craftsmanship.webp`) — Linen 45° chalk bias cut, shears, chalk, brass pins.
3. `textile-science` (`public/images/journal/textile-science.webp`) — Glass water basin + unwashed vs. laundered linen swatches + cm ruler.
4. `b2b-sourcing` (`public/images/journal/b2b-sourcing.webp`) — Sunlit Delhi warehouse shelves stocked with natural fabric bolts.
5. `sourcing-quality` (`public/images/journal/sourcing-quality.webp`) — 2×3 grid of 10×10 cm pinked swatches + blank cream cards + cedar pencil.
6. `textile-physics` (`public/images/journal/textile-physics.webp`) — Fluid champagne silk-satin on pattern tissue paper + rotary cutter.
7. `heritage-provenance` (`public/images/journal/heritage-provenance.webp`) — Raw combed flax fibers beside woven oatmeal linen cloth.

### 17 New Cohesive 5500K Pale-Oak Studio Scenes to Generate (`16:9`, Zero Text, Zero Watermarks)
8. `tweed-comparison` — Herringbone wool tweed vs. houndstooth wool tweed laid side-by-side showing pattern chevrons and checks.
9. `fabric-width-tape` — Narrow 44" vs. wide 58" folded cotton bolts with crisp unmarked wooden/metal measuring tape across widths.
10. `cotton-vs-linen-shirting` — Crisp white cotton poplin beside softly textured oatmeal flax linen folded like shirt fronts.
11. `kurta-festive-palette` — Light ivory cotton, sage linen, and deep emerald viscose/velvet swatches arranged for seasonal Indian menswear.
12. `corduroy-wales-macro` — Side-by-side fine pinwale, standard 8-wale, and wide-wale corduroy swatches showing rib shadows.
13. `velvet-nap-direction` — Rich deep pine/burgundy silk-velvet folded twice opposite pile direction showing matte vs. lustrous reflection.
14. `flannel-cotton-vs-wool` — Soft brushed cotton check flannel beside thicker solid charcoal wool flannel.
15. `boiled-wool-fleece` — Raw cut edge of thick boiled wool fleece (showing zero fray!) beside brushed cream wool coat cloth.
16. `suede-vs-microsuede` — Natural matte tan suede beside softer taupe microsuede drape swatch.
17. `palazzo-fluid-drape` — Soft vertical cascading folds of mid-weight viscose twill and medium linen showing fluid leg movement.
18. `blazer-lining-silk-viscose` — Tailored charcoal wool lapel corner layered over smooth cream viscose/silk lining cloth.
19. `needle-size-studio` — Row of sewing machine needles (fine microtex to heavy denim) laid vertically beside silk, linen, cotton, and tweed strips.
20. `garment-meterage-flatlay` — Folded garment cloth lengths stacked beside unmarked brass tailor shears, chalk, and folded paper pattern envelopes.
21. `cotton-twill-diagonal` — Close overhead studio study of diagonal cotton twill weaves (tan chino, olive, indigo) showing twill ridges.
22. `tote-bag-hardware` — Heavyweight twill, wide-wale corduroy, and matte suede beside raw cotton webbing strap and brass zipper.
23. `monsoon-storage-care` — Breathable folded natural cloths wrapped neatly in unbleached muslin beside natural cedar wood blocks.
24. `gst-invoice-boutique-desk` — Clean unprinted cream linen folder, brass ruler, small fabric swatch tag, and matte black fountain pen on oak desk (no legible text).

---

## 4. Complete 56-Article Cover & OG Card Mapping

| # | Publish Date | Slug | Scene (Layer A `WebP`) | Baked OG Headline Hook & Spec Pill (Layer B `og/<slug>.jpg`) |
|---:|---|---|---|---|
| 01 | 2026-11-17 | `anatomy-of-drape-silk-satin` | `textile-physics` | `SILK SATIN` · "Cut & Sew Silk Satin Without Slipping" |
| 02 | 2026-11-17 | `mastering-true-bias` | `craftsmanship` | `45° TRUE BIAS` · "How to Cut Fabric on the Bias" |
| 03 | 2026-11-18 | `belgian-flax-linen-tailoring-guide` | `heritage-provenance` | `100% FLAX` · "Pure Flax Linen Tailoring & Care Guide" *(fix title typo)* |
| 04 | 2026-11-18 | `fabric-gsm-weight-selection-guide` | `buying-guides` | `80–500 GSM` · "Fabric GSM Chart & Weight Guide" |
| 05 | 2026-11-19 | `herringbone-tweed-pattern-matching` | `tweed-comparison` | `MATCHING` · "Match Herringbone & Plaid on Jackets" |
| 06 | 2026-11-19 | `single-dye-lot-integrity-continuous-cuts` | `b2b-sourcing` | `1 DYE LOT` · "Why Single Dye-Lot Cuts Prevent Shade Shift" |
| 07 | 2026-11-20 | `normandy-flax-vs-commercial-linen` | `heritage-provenance` | `FLAX TEST` · "Wet-Spun Flax vs Commercial Linen" *(fix title typo)* |
| 08 | 2026-11-20 | `tailoring-without-puckering-wool-twill` | `cotton-twill-diagonal` | `5 FIXES` · "Stop Seam Puckering on Wool & Twill" |
| 09 | 2026-11-21 | `giza-cotton-poplin-shirting-masterclass` | `cotton-vs-linen-shirting` | `POPLIN` · "Sew Crisp Cotton Poplin Shirts at Home" *(fix title typo)* |
| 10 | 2026-11-21 | `the-swatch-sampling-protocol` | `sourcing-quality` | `10×10 CM` · "How to Test Fabric Swatches at Home" |
| 11 | 2026-11-22 | `architectural-velvet-pile-direction` | `velvet-nap-direction` | `NAP UP/DOWN` · "Cut & Sew Velvet Without Color Shift" |
| 12 | 2026-11-22 | `como-silk-finishing-hems-seams` | `textile-physics` | `3MM HEM` · "Baby Hems & French Seams on Silk" |
| 13 | 2026-11-23 | `sustainable-textile-provenance-natural-fibers` | `heritage-provenance` | `NATURAL` · "Why Natural Fibers Outlast Polyester" |
| 14 | 2026-11-23 | `the-bespoke-wardrobe-fabric-guide` | `garment-meterage-flatlay` | `5 STAPLES` · "5 Essential Fabrics & Meterage Chart" |
| 15 | 2026-11-24 | `buy-linen-fabric-online-meter-guide` | `cotton-vs-linen-shirting` | `LINEN GUIDE` · "Linen Buying Guide: GSM & Meterage" |
| 16 | 2026-11-24 | `wholesale-fabric-low-moq-sourcing-guide` | `b2b-sourcing` | `LOW MOQ` · "Buy Wholesale Fabric Rolls from 1 Roll" |
| 17 | 2026-11-25 | `retail-vs-wholesale-fabric-buying-guide-india` | `b2b-sourcing` | `10M vs 20M+` · "Retail Cuts vs 20m+ Wholesale Rolls" |
| 18 | 2026-11-26 | `fabric-meterage-chart-shirt-kurta-dress` | `garment-meterage-flatlay` | `METER CHART` · "How Many Meters Do You Need?" |
| 19 | 2026-11-27 | `linen-shirts-vs-cotton-shirts-india-summer` | `cotton-vs-linen-shirting` | `SUMMER COOL` · "Linen vs Cotton Shirts for Indian Heat" |
| 20 | 2026-11-28 | `best-fabrics-for-indian-mens-kurtas-guide` | `kurta-festive-palette` | `MENS KURTA` · "Best Fabrics for Indian Men's Kurtas" |
| 21 | 2026-11-29 | `corduroy-fabric-buying-guide-wales-gsm` | `corduroy-wales-macro` | `WALE GUIDE` · "Corduroy Guide: Wale Sizes & GSM" |
| 22 | 2026-11-30 | `how-to-prevent-fabric-pilling-natural-fibers` | `textile-science` | `ANTI-PILL` · "Why Fabrics Pill & How to Stop It" |
| 23 | 2026-12-01 | `best-fabric-for-womens-palazzo-wide-leg-pants` | `palazzo-fluid-drape` | `DRAPE TEST` · "Best Fabrics for Palazzo & Wide-Leg Pants" |
| 24 | 2026-12-02 | `flannel-fabric-guide-cotton-vs-wool` | `flannel-cotton-vs-wool` | `COTTON/WOOL` · "Brushed Cotton vs Wool Flannel Guide" |
| 25 | 2026-12-03 | `how-to-choose-blazer-lining-fabric-guide` | `blazer-lining-silk-viscose` | `LINING` · "Best Blazer Linings: Viscose vs Silk" |
| 26 | 2026-12-04 | `how-to-store-natural-fabrics-indian-climate` | `monsoon-storage-care` | `MONSOON` · "Store Natural Fabrics in Indian Humidity" |
| 27 | 2026-12-05 | `boiled-wool-fleece-fabric-winter-guide` | `boiled-wool-fleece` | `NO FRAY` · "Boiled Wool & Fleece Winter Coat Guide" |
| 28 | 2026-12-06 | `winter-blazer-fabrics-tweed-flannel-velvet` | `tweed-comparison` | `WINTER` · "Tweed vs Flannel vs Velvet Blazers" |
| 29 | 2026-12-07 | `how-to-choose-fabric-for-home-sewn-shirts` | `cotton-vs-linen-shirting` | `SHIRTING` · "Best Fabrics for Button-Down Shirts" |
| 30 | 2026-12-08 | `suede-fabric-buying-guide-real-vs-microsuede` | `suede-vs-microsuede` | `SUEDE` · "Real Suede vs Microsuede Buying Guide" |
| 31 | 2026-12-09 | `how-to-tell-real-linen-from-fake-linen` | `textile-science` | `5 TESTS` · "Spot Real Pure Linen vs Fake Polyester" |
| 32 | 2026-12-10 | `monsoon-breathable-fabrics-guide-india` | `monsoon-storage-care` | `QUICK-DRY` · "Best Breathable Fabrics for Monsoon" |
| 33 | 2026-12-11 | `cotton-twill-fabric-guide-chinos-trousers` | `cotton-twill-diagonal` | `TWILL GSM` · "Cotton Twill Guide for Chinos & Trousers" |
| 34 | 2026-12-12 | `best-fabrics-for-handmade-tote-bags-pouches` | `tote-bag-hardware` | `BAG CRAFT` · "Best Fabrics for Tote Bags & Pouches" |
| 35 | 2026-12-13 | `why-natural-fabrics-outlast-fast-fashion` | `buying-guides` | `5-YR MATH` · "Cost Per Wear: Natural vs Fast Fashion" |
| 36 | 2026-12-14 | `viscose-vs-silk-vs-rayon-drape-guide` | `palazzo-fluid-drape` | `DRAPE` · "Viscose vs Silk vs Rayon Comparison" |
| 37 | 2026-12-15 | `how-to-match-fabrics-and-colors-co-ord-sets` | `sourcing-quality` | `CO-ORD SETS` · "Match Fabrics & Dye Lots for Co-Ords" |
| 38 | 2026-12-16 | `how-to-pick-wedding-guest-outfit-fabrics` | `kurta-festive-palette` | `DAY / NIGHT` · "Wedding Guest Fabrics for Indian Events" |
| 39 | 2026-12-17 | `velvet-fabric-guide-winter-weddings-blazers` | `velvet-nap-direction` | `VELVET` · "Velvet Guide for Weddings & Blazers" |
| 40 | 2026-12-18 | `cotton-vs-viscose-for-everyday-kurtis` | `kurta-festive-palette` | `KURTIS` · "Cotton vs Viscose for Daily Kurtis" |
| 41 | 2026-12-19 | `what-is-a-fabric-swatch-size-gsm-guide` | `sourcing-quality` | `10×10 CM` · "What Is a Fabric Swatch? Size & Tests" |
| 42 | 2026-12-20 | `needle-size-chart-fabric-gsm-sewing-guide` | `needle-size-studio` | `NEEDLE CHART` · "Sewing Needle Size Chart by GSM" |
| 43 | 2026-12-21 | `super-100s-vs-120s-wool-suiting-guide` | `blazer-lining-silk-viscose` | `100s vs 120s` · "Super 100s vs 120s Wool Suiting" |
| 44 | 2026-12-22 | `how-to-calculate-boutique-fabric-budget-low-moq` | `gst-invoice-boutique-desk` | `BUDGET` · "Small Brand Fabric Budget Playbook" |
| 45 | 2026-12-23 | `how-to-avoid-shrinkage-ruining-tailored-clothes` | `textile-science` | `1.5%–5.0%` · "Fabric Shrinkage Chart by Fiber" |
| 46 | 2026-12-24 | `how-to-cut-satin-silk-without-slipping` | `textile-physics` | `ROTARY TIP` · "Cut Satin & Silk Without Shifting" |
| 47 | 2026-12-25 | `gift-guide-for-tailors-home-sewers-india` | `garment-meterage-flatlay` | `GIFT GUIDE` · "Practical Gifts for Sewing Lovers" |
| 48 | 2026-12-26 | `year-end-fabric-wardrobe-audit-2027-plan` | `monsoon-storage-care` | `2027 PLAN` · "Organize Stash & Plan 2027 Sewing" |
| 49 | 2026-12-27 | `linen-pre-washing-shrinkage-care-guide` | `textile-science` | `PRE-WASH` · "Linen Pre-Wash & Shrinkage Guide" |
| 50 | 2026-12-28 | `cotton-poplin-vs-cambric-shirts-kurtas-2027` | `cotton-vs-linen-shirting` | `POPLIN/CAMB` · "Cotton Poplin vs Cambric for Summer" |
| 51 | 2026-12-29 | `gst-2-unstitched-fabric-invoice-guide-india` | `gst-invoice-boutique-desk` | `5% GST 2.0` · "GST 2.0 on Fabrics (Ch. 50–60 Guide)" |
| 52 | 2026-12-30 | `spring-summer-2027-fabric-trends-low-moq` | `b2b-sourcing` | `SS 2027` · "SS27 Fabric Trends & Low-MOQ Rolls" |
| 53 | 2026-12-31 | `dye-lot-matching-explained-continuous-cuts` | `b2b-sourcing` | `SHADE MATCH` · "Single Dye-Lot Continuous Cutting" |
| 54 | 2027-01-01 | `fabric-width-44-vs-58-inches-chart` | `fabric-width-tape` | `44" vs 58"` · "Fabric Width Chart: Avoid Over-Ordering" |
| 55 | 2027-01-02 | `herringbone-vs-houndstooth-tweed-blazers` | `tweed-comparison` | `TWEED` · "Herringbone vs Houndstooth Blazers" |
| 56 | 2027-01-03 | `how-to-order-fabric-samples-by-gsm-weave` | `sourcing-quality` | `SAMPLES` · "Order Fabric Swatches by GSM & Weave" *(scheduled)* |

---

## 5. Additional Technical SEO Fixes Uncovered During Audit

| Priority | Issue | Exact Location | Fix |
|---|---|---|---|
| **High** | Root fallback `og:image` / `twitter:image` uses SVG (`logo-horizontal.svg`), unsupported by WhatsApp/LinkedIn/Facebook. | `src/app/layout.tsx:53-68` | Generate and wire `public/images/og-default.jpg` (`1200×630` JPEG). |
| **High** | No `<image:image>` tags in XML sitemap for journal articles or products. | `src/app/sitemap.ts:39-50` | Populate Next.js 16 `images: [...]` array on product and journal entries pointing to each article's unique `WebP` scene / product hero URL. |
| **Medium** | `BlogPosting` JSON-LD emits a single shared `16:9` URL instead of multi-aspect crops. | `src/app/(storefront)/journal/[slug]/page.tsx` | Emit `image: [16x9, 4x3, 1x1]` URLs once crops are generated; keep `og:image` pointing to `og/<slug>.jpg` (`1200×630` JPEG). |
| **Medium** | Find-replace typos leaked into live titles and copy (`wet-spun pure flax linen Linen`, `French wet-spun pure flax linen`, `extra-long-staple cotton Poplin`). | `src/data/articles/batch1.ts`, `batch2.ts`, `batch3.ts`, `batch4.ts` | Restore clean plain-English phrasing in titles and body copy (zero unverified GI terms). |
| **Medium** | Two near-duplicate keyword cannibalization pairs: `#01`/`#46` (cutting silk satin without slipping) and `#06`/`#53` (single dye-lot matching). | `batch1.ts` vs `batch6.ts`; `batch2.ts` vs `batch7.ts` | Differentiate H1/search intent or 301-consolidate `#46` → `#01` and `#53` → `#06` while keeping the stronger URL. |

---

## 6. Phased Execution Roadmap

- **Phase 1 (Immediate — High Impact, Zero Worker Cost):**
  - Generate **all 56 unique `1200×630` baked-in OG share JPEGs** (`public/images/journal/og/<slug>.jpg`, `<= 160 KB` each) + `public/images/og-default.jpg` using `sharp` + SVG typography compositing over our existing 7 studio scenes.
  - Wire `og:image` (`image/jpeg`, `1200×630`, `og:image:alt`) + `twitter:image` in `src/app/(storefront)/journal/[slug]/page.tsx` and `src/app/layout.tsx`.
  - Add `images: [...]` to `src/app/sitemap.ts`.
- **Phase 2 (Visual Uniqueness — 17 New Topic-Specific Studio Scenes):**
  - Generate the **17 new 5500K pale-oak studio photographs** listed in Section 3 (`tweed-comparison`, `fabric-width-tape`, `cotton-vs-linen-shirting`, `corduroy-wales-macro`, `velvet-nap-direction`, `needle-size-studio`, etc.) and compress each to `1200×675` sRGB WebP (`<= 110 KB`, `hasIcc: true`).
  - Re-run the Phase 1 `sharp` OG generator script so all 56 `og/<slug>.jpg` cards automatically upgrade to their exact topic photo.
  - Update `src/lib/domain/journalCover.ts` to map every slug explicitly to its exact scene (`24` distinct scenes instead of `7`).
- **Phase 3 (Editorial Hygiene & Cannibalization Cleanup):**
  - Fix find-replace copy typos in `batch1.ts`–`batch4.ts`.
  - Resolve the 2 overlapping blog pairs (`#01`/`#46`, `#06`/`#53`) and validate in Google Search Console URL Inspection + Rich Results Test.
- **Total Asset Budget Check:**
  - `24` clean WebP scenes × `~95 KB` = **`~2.3 MB`** in `public/images/journal/` (served immutable via `public/_headers`).
  - `56` OG JPEGs × `~110 KB` = **`~6.1 MB`** (only fetched by social/link scrapers & crawlers, never loaded in `/journal` grid HTML).

---

## 7. Verification Checklist (Post-Build)

1. Confirm all `56` `public/images/journal/og/<slug>.jpg` files exist, are `1200×630`, `sRGB`, JPEG, and `< 250 KB`.
2. Confirm `sitemap.xml` emits `<image:loc>` tags with absolute `https://` URLs.
3. Confirm live HTML on 5 sample `/journal/[slug]` pages includes `og:image`, `og:image:type="image/jpeg"`, `og:image:width="1200"`, `og:image:height="630"`, `og:image:alt`, `twitter:image`, and `max-image-preview:large`.
4. Visually inspect sample `og/<slug>.jpg` cards via `read_file` to guarantee zero clipped headlines, zero overlapping badges, and readable mobile thumbnails.
5. Check GSC Discover & Google Images 14–28 days post-deploy for increased non-branded impressions and CTR.
