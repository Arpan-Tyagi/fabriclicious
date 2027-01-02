# Fabriclicious Visual Media & Frontend Performance Audit Report

- **Target Site:** `https://www.fabriclicious.com/` (Desktop `1440×900` + Mobile `375×812` via Playwright Chromium)
- **Audit Date:** `2027-01-02`
- **Audited Active SKUs (Supabase `nhmarliyovmucuqryceg`):** `2` (`FAB-TWL-185-PTW`, `FAB-FLN-175-OBR`)
- **Audited Public Files:** `43` files in `public/` (`~35.3 MB` total, including **`~14.3 MB` unused/duplicate assets**)
- **Audited Routes:** `29` route checks (`40` desktop + mobile passes) — `27` returning `HTTP 200`, `2` returning `HTTP 404` (`/archive`, `/products/*`)
- **Production Pipeline Target:** Nano Banana 3 (`gemini-nano-banana-3`) 2K Batch API (see `./media-production-queue.json` and `./media-audit/prompts.json`)

---

## 1. Executive Scorecard

| Dimension | Score | Status | Summary |
| :--- | :---: | :---: | :--- |
| **Technical Availability (Broken / Empty Tags)** | **9/10** | Pass (with 2 route 404s) | Zero `src=""`, zero `naturalWidth === 0`, zero `![]()` empty markdown leaks on live pages. Legacy routes `/archive` and `/products/*` return `404` (canonical routes are `/fabrics` and `/fabrics/[slug]`). |
| **5-Slot SKU Coverage** | **4/10** | **Fail (P0)** | Both active SKUs have 4 static photos, **0/2 have Slot 5 (7-second drape video)** (`drape_video_url: null`). Macro tiles are `2000×2000` instead of required `2400×2400`. |
| **Payload & Core Web Vitals Budget** | **2/10** | **Fail (P0)** | All 8 uploaded product JPGs are **1.73–2.94 MB** (8.6×–14.7× over `200 KB`). Hero video `Silk_cascading_i.mp4` is **5.02 MB** (3.4× over `1.5 MB`). `cat_twill.jpg` is `212.3 KB`. Zero `next/image`, zero WebP/AVIF, zero `width`/`height` HTML attributes (`100%` of rendered `<img>` tags omit explicit dimensions). |
| **Color Calibration & sRGB ICC Preservation** | **4/10** | **Fail (P1)** | All 8 uploaded product JPGs preserve embedded ICC profiles (`has_icc: true`). All **19** remaining raster images (`cat_*.jpg`, `hero-poster.jpg`, `vintage_loom.jpg`, etc.) **lack embedded ICC profiles** (`has_icc: false`). |
| **Watermark & AI-Slop Hygiene** | **1/10** | **Fail (P0)** | **Visible 4-point Gemini sparkle watermarks (`✦`)** found on **16 of 20 inspected active raster assets** — including **all 11 category tiles**, `hero-poster.jpg`, **both** SKU `scale-ruler.jpg` photos, and **all 4** floral flannel photos! |
| **Measuring-Tape & Scale Truth** | **3/10** | **Fail (P0)** | Both `scale-ruler.jpg` images have Gemini watermarks covering the `28 cm` mark, tape cut off past `32 cm` (`33 cm` missing), tape inset `~10 cm` from left selvedge instead of flush with edge, and tiny garbled printed markings inside the tape ticks. Top margin cropped on both. |
| **Catalogue Uniformity & Provenance Truth** | **4/10** | **Fail (P1)** | Category tiles mix incompatible visual languages (macro weave, jewelry box, walking model, Alpine stone cabin, dark velvet shadow). Lifestyle shots (`drape-lookbook.jpg`, `fabric-in-use.jpg`) and `/about` (`vintage_loom.jpg`) use **European limestone courtyard / cottage loom clichés** that contradict New Delhi / Mithila Enterprises provenance. |
| **Canvas CORS & HTTP Caching** | **5/10** | **Fail (P1)** | `MacroWeaveLoupe.tsx` properly sets `crossOrigin="anonymous"` on `<img/>` and `new Image()`, **but** Cloudflare serves all images/videos with `Access-Control-Allow-Origin: null` and `cache-control: public, max-age=0, must-revalidate` (or `null` on MP4). Same-origin works today, CDN/R2 migration will taint canvas unless fixed. |
| **Palette Harmony (`#F7F5F0` / `#EFECE4` & Restored `#E6E2D8` / `#DDD8CD`)** | **6/10** | Needs Tuning | Warm light-oak tabletops harmonize well with the site's restored warm linen (`#E6E2D8`) / limestone (`#DDD8CD`) UI (and benchmark `#F7F5F0` / `#EFECE4`), **but** soft-drape shots drift noticeably warmer/honey-toned compared to scale flat-lays, and `cat_velvet.jpg` is pitch-black. |

**Overall Visual Media Readiness:** **3.8 / 10 — DO NOT SCALE CATALOG UNTIL WATERMARKS, PAYLOADS, AND 5-SLOT PIPELINE ARE REMEDIATED.**

---

## 2. Missing, Broken & Faulty Asset Table (P0–P2)

| Severity | Route / Location | Asset / File | Fault Classification | Evidence / Measured Metric | Action |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **P0** | `/`, `/category/*` (all 11) | `public/cat_linen.jpg` … `public/cat_tweed.jpg` | **Visible Gemini `✦` Watermark + No ICC** | Every single one of the 11 category tiles displays a visible 4-point Gemini sparkle watermark in bottom-right; `has_icc: false`. | **Regenerate** (clean 2K 5500K neutral studio macros, zero props/models/watermarks) |
| **P0** | `/` (Hero poster) | `public/images/hero-poster.jpg` | **Visible Gemini `✦` Watermark + No ICC** | Prominent 4-point sparkle watermark bottom-right; `1920×1080`, `157.9 KB`, `has_icc: false`. | **Regenerate / Extract clean frame** from compressed hero video |
| **P0** | `/fabrics/patchwork-print-cotton-twill-ochre-olive-sky` | `scale-ruler.jpg` | **Watermark + Tape Defect + Oversized** | Gemini sparkle watermark over `28 cm`; `33 cm` cut off; tape starts mid-cloth; top edge cropped; `2000×1500` (`4:3`), **`2,022.7 KB` (10.1× budget)**. | **Regenerate** (2K, true 90° flat-lay, full 1–33 cm unobstructed tape, even margins, WebP/AVIF ≤ 200 KB) |
| **P0** | `/fabrics/floral-print-brushed-cotton-flannel-obsidian-rose` | `scale-ruler.jpg` | **Watermark + Tape Defect + Oversized** | Gemini sparkle watermark over `28 cm`; `33 cm` cut off; tape starts mid-cloth; top edge cropped; `2000×1500` (`4:3`), **`2,015.5 KB` (10.1× budget)**. | **Regenerate** |
| **P0** | `/fabrics/floral-print-brushed-cotton-flannel-obsidian-rose` | `macro-weave.jpg`, `soft-drape.jpg`, `fabric-in-use.jpg` | **Visible Gemini `✦` Watermark + Oversized** | All 3 show bottom-right Gemini sparkle watermark! `macro-weave.jpg` is **`2,790.0 KB` (14× budget)** and only `2000×2000` (needs `2400×2400`). `soft-drape.jpg` is `1,768.3 KB`. `fabric-in-use.jpg` is `1,725.8 KB`. | **Regenerate** all 3 clean + compress ≤ 200 KB |
| **P0** | Both active SKUs (`FAB-TWL-185-PTW`, `FAB-FLN-175-OBR`) | Slot 5: `drape_video_url` | **Missing Required SKU Asset** | `drape_video_url` is `null` in Supabase for both active fabrics (`0/2` SKUs have the 7-second drape video). | **Produce** 7-second silent WebM/MP4 (1080×1350, ≤ 1.5 MB) for both SKUs |
| **P0** | `/` (Hero background video) | `public/videos/Silk_cascading_i.mp4` | **Severely Oversized Video** | `1920×1080`, **`5,137.2 KB` (`5.02 MB`) — 3.4× over `1.5 MB` budget**, `cache-control: null`. | **Transcode** to H.264 MP4 + VP9 WebM (≤ 1.5 MB, 720p/1080p muted faststart) with `Cache-Control: public, max-age=31536000, immutable` |
| **P0** | `/fabrics/patchwork-print-cotton-twill-ochre-olive-sky` | `macro-weave.jpg` | **Oversized + Below 2400px + Weak Twill Detail** | `2000×2000` (below `2400×2400` spec), **`2,939.8 KB` (14.7× budget)**. Shows printed repeat rather than ultra-sharp 2/1 diagonal twill yarn ridges. | **Regenerate** at `2400×2400` + export compressed WebP ≤ 200 KB (plus optional high-res loupe tile) |
| **P0** | All routes (`<img>` tags) | `src/components/*`, `src/app/*` | **Zero Explicit `width`/`height` + No `srcset`/`next/image`** | `100%` of rendered `<img>` elements (`16/16` on `/`, `5/5` on `/fabrics`, `4/4` on PDPs) omit `width`/`height` attributes and `fetchpriority="high"` on LCP media. | Add explicit `width`/`height` (or CSS `aspect-*` wrappers + `next/image` / `<picture>`) and `fetchpriority="high"` on primary hero/PDP image |
| **P1** | `/fabrics/patchwork-print-cotton-twill-ochre-olive-sky` | `hero.jpg`, `drape-lookbook.jpg` | **Oversized + Wood-Tone Drift + Provenance Cliché** | `hero.jpg` (`1,917.0 KB`) is noticeably warmer honey-oak than `scale-ruler.jpg`. `drape-lookbook.jpg` (`1,747.3 KB`) uses a Mediterranean stone courtyard contradicting New Delhi / Indian partner-mill cotton twill. | **Regenerate / Compress** (`drape-lookbook.jpg` → modern New Delhi daylight studio interior) |
| **P1** | `/about` | `public/vintage_loom.jpg` | **Provenance Cliché + Oversized + No ICC** | Dark B&W stone-walled European cottage loom (`745.5 KB`, `has_icc: false`) contradicts Okhla, New Delhi cutting studio (`Mithila Enterprises, Est. 1984`). | **Regenerate** warm sunlit Delhi cutting table / bolt-inspection studio photo (≤ 200 KB, sRGB ICC) |
| **P1** | `public/cat_suede.jpg`, `cat_wool.jpg`, `cat_viscose.jpg`, `cat_cotton.jpg`, `cat_fleece.jpg`, `cat_velvet.jpg`, `cat_flannel.jpg` | Category visual inconsistency | **Non-Uniform Category Grid** | `cat_suede.jpg` shows a jewelry box clasp; `cat_wool.jpg` shows chunky cable knit rope (not woven suiting wool); `cat_viscose.jpg` shows a walking model; `cat_fleece.jpg` shows an Alpine chair + mug; `cat_velvet.jpg` is near-black; `cat_cotton.jpg` has garbled roll-tube text (`M W COTTON`). | **Regenerate** all 11 category tiles on a single unified 5500K light-oak macro/fold template |
| **P1** | `public/cat_twill.jpg` | `cat_twill.jpg` | **Over Budget + Watermark + No ICC** | `212.3 KB` (over 200 KB), `has_icc: false`, visible Gemini sparkle. | **Regenerate** (included in 11-tile batch above) |
| **P1** | All static media responses | `next.config.ts` / Cloudflare headers | **Missing `CORS` & Immutable Caching** | All images/videos return `Access-Control-Allow-Origin: null` and `cache-control: public, max-age=0, must-revalidate` (`null` on MP4). | Add `public/_headers` with `Access-Control-Allow-Origin: *` on `/images/*` & `Cache-Control: public, max-age=31536000, immutable` on hashed/versioned media |
| **P1** | `/` & `/contact` | CSP header (`src/proxy.ts`) | **Blocked GTM / GA Audiences Requests** | Console errors: `connect-src` blocks `https://stats.g.doubleclick.net` and `img-src` blocks `https://www.google.co.in/ads/ga-audiences`. | Add `https://stats.g.doubleclick.net` to `connect-src` and `https://*.google.co.in` to `img-src` in `src/proxy.ts` (or disable Google Signals in GTM) |
| **P1** | Mobile PDP (`375×812`) | `PdpInteractiveModules.tsx` | **Orphan Gallery Tab Button** | `grid-cols-3 sm:grid-cols-4` pushes `04. Fabric-in-Use` onto row 2 alone on `375px` mobile (confirmed in screenshot `mobile_pdp_twill.png`). | Change to `grid-cols-2 sm:grid-cols-4` |
| **P1** | Desktop & Mobile PDP | `PdpInteractiveModules.tsx` | **Aspect-Ratio Letterboxing** | `object-contain` inside `h-[min(64vh,560px)]` shows visible `#EAE6DD` empty top/bottom bars around `4:3` `scale-ruler.jpg` (confirmed in screenshots). | Standardize Shot 1–4 aspect ratios (`4:5` or `1:1`) so container matches image ratio cleanly with zero letterboxing and zero crop |
| **P2** | `/archive`, `/products/*` | Routing | **Legacy Route 404s** | `/archive` → `404`; `/products/patchwork-print-cotton-twill-ochre-olive-sky` → `404`. Canonical routes are `/fabrics` and `/fabrics/[slug]`. | Add 301 redirects in `next.config.ts` (`/archive` → `/fabrics`, `/products/:slug` → `/fabrics/:slug`) |
| **P2** | `public/` | Unused / Duplicate Files (`~14.3 MB`) | **Repo & Worker Asset Bloat** | Unreferenced: `Camera_panning_across_linen_textile_20260918163551.mp4` (`4,620 KB`), `Macro_inspection_of_linen_textile_20260918163551.mp4` (`4,267 KB`), `herobng.webm` (`1,925 KB`), `architectural_weight.jpg` (`789 KB`), `liquid_drape.jpg` (`675 KB`), `hero_dark_silk.jpg` (`590 KB`), `tailoring_shears.jpg` (`211 KB`), `paper_pattern.jpg` (`169 KB`), `Paper_pattern_on_satin_fabric_20260918155500.jpeg` (`169 KB` duplicate), `logo_logo horizontal.svg`, `logo.svg`, `next.svg`, `globe.svg`, `file.svg`, `window.svg`, `vercel.svg`. | **Delete** unused/duplicate assets to reclaim `~14.3 MB` |

---

## 3. Complete `public/` Asset Disposition Scorecard (`Pass / Regenerate / Delete`)

| File Path | Size (KB) | Dimensions | ICC sRGB | Used On | Verdict | Reason |
| :--- | :---: | :---: | :---: | :--- | :---: | :--- |
| `videos/Silk_cascading_i.mp4` | 5,137.2 | `1920×1080` | N/A | `/` Hero | **Regenerate/Transcode** | Good visual mood, **3.4× over 1.5 MB** budget |
| `videos/herobng.webm` | 1,925.0 | — | N/A | None | **Delete** | Unused legacy hero video |
| `videos/Camera_panning_across_linen_textile_20260918163551.mp4` | 4,620.3 | — | N/A | None | **Delete** | Unused heavy clip |
| `videos/Macro_inspection_of_linen_textile_20260918163551.mp4` | 4,266.5 | — | N/A | None | **Delete** | Unused heavy clip |
| `images/hero-poster.jpg` | 157.9 | `1920×1080` | `false` | `/` Hero poster | **Regenerate** | Visible Gemini `✦` watermark, missing ICC |
| `images/products/patchwork-motif-cotton-twill/scale-ruler.jpg` | 2,022.7 | `2000×1500` | `true` | PDP Twill Shot 1, `/fabrics`, `/swatches` | **Regenerate** | Gemini `✦` watermark on 28 cm; tape cut off; 10× over budget |
| `images/products/patchwork-motif-cotton-twill/macro-weave.jpg` | 2,939.8 | `2000×2000` | `true` | PDP Twill Shot 2 | **Regenerate** | Below `2400px` spec; 14.7× over budget; weak twill yarn detail |
| `images/products/patchwork-motif-cotton-twill/hero.jpg` | 1,917.0 | `1599×2000` | `true` | PDP Twill Shot 3 | **Compress + Tone-Match** | Clean image (no watermark), 9.6× over budget, warmer honey-oak drift |
| `images/products/patchwork-motif-cotton-twill/drape-lookbook.jpg` | 1,747.3 | `1599×2000` | `true` | PDP Twill Shot 4 | **Regenerate** | European stone courtyard cliché; 8.7× over budget |
| `images/products/floral-print-brushed-cotton-flannel/scale-ruler.jpg` | 2,015.5 | `2000×1500` | `true` | PDP Flannel Shot 1, `/fabrics`, `/swatches` | **Regenerate** | Gemini `✦` watermark on 28 cm; tape cut off; 10× over budget |
| `images/products/floral-print-brushed-cotton-flannel/macro-weave.jpg` | 2,790.0 | `2000×2000` | `true` | PDP Flannel Shot 2 | **Regenerate** | Gemini `✦` watermark; below `2400px`; 14× over budget |
| `images/products/floral-print-brushed-cotton-flannel/soft-drape.jpg` | 1,768.3 | `1599×2000` | `true` | PDP Flannel Shot 3 | **Regenerate** | Gemini `✦` watermark; warm honey-oak drift; 8.8× over budget |
| `images/products/floral-print-brushed-cotton-flannel/fabric-in-use.jpg` | 1,725.8 | `1599×2000` | `true` | PDP Flannel Shot 4 | **Regenerate** | Gemini `✦` watermark; European courtyard cliché; 8.6× over budget |
| `cat_linen.jpg` … `cat_tweed.jpg` (11 files) | 84.7–212.3 | `1200×896` | `false` | `/`, `/category/*` | **Regenerate (All 11)** | **Every single tile has Gemini `✦` watermark**, missing ICC, inconsistent genres (`cat_suede` box, `cat_wool` knit, `cat_viscose` model, `cat_fleece` cabin) |
| `vintage_loom.jpg` | 745.5 | `1024×1024` | `false` | `/about` | **Regenerate** | Dark European cottage loom cliché; 3.7× over budget; no ICC |
| `placeholder-fabric.jpg` | 813.8 | `1024×1024` | `false` | Fallback only (`CartDrawer`, `catalog.ts`) | **Compress** | Clean macro weave, compress to WebP ≤ 80 KB w/ sRGB ICC |
| `architectural_weight.jpg` | 789.3 | `1024×1024` | `false` | None | **Delete** | Unused |
| `liquid_drape.jpg` | 675.3 | `1024×1024` | `false` | None | **Delete** | Unused |
| `hero_dark_silk.jpg` | 590.1 | `1024×1024` | `false` | None | **Delete** | Unused |
| `tailoring_shears.jpg` | 210.9 | `1200×896` | `false` | None | **Delete** | Unused |
| `paper_pattern.jpg` | 169.3 | `1200×896` | `false` | None | **Delete** | Unused |
| `Paper_pattern_on_satin_fabric_20260918155500.jpeg` | 169.3 | `1200×896` | `false` | None | **Delete** | Duplicate of `paper_pattern.jpg` |
| `images/logo-horizontal.svg` | 32.8 | Vector | N/A | Header, OG, JSON-LD | **Pass (Optimize)** | Clean vector, SVGO minify recommended (embedded path weight ~33 KB) |
| `images/logo-horizontal-light.svg` | 32.9 | Vector | N/A | Dark Footer | **Pass (Optimize)** | Clean vector |
| `images/logo-rosette.svg` | 32.6 | Vector | N/A | Mobile Header, Favicon | **Pass (Optimize)** | Clean vector |
| `images/logo_logo.svg` | 32.6 | Vector | N/A | `BrandLogo` stacked | **Pass (Unused at runtime)** | Keep only if splash/stacked logo used |
| `images/logo_logo horizontal.svg`, `images/logo.svg` | 32.8 / 32.6 | Vector | N/A | None | **Delete** | Duplicate logos with spaces in filename |
| `next.svg`, `globe.svg`, `file.svg`, `window.svg`, `vercel.svg` | 0.1–1.3 | Vector | N/A | None | **Delete** | Starter template debris |

---

## 4. Exact Remediation Checklist

1. **Batch-Generate Watermark-Free 2K Assets** via Nano Banana 3 (`gemini-nano-banana-3`) using `./media-audit/media-production-queue.json` and `./media-audit/prompts.json` (**24 queued items**: 2 SKU × 5 slots + 11 unified category tiles + 1 Delhi studio `/about` hero + 1 clean hero poster + 1 hero video transcode).
2. **Post-Process Pipeline (Sharp / FFmpeg):**
   - Preserve sRGB ICC profile (`withMetadata({ icc: 'srgb' })` / `.toColorspace('srgb')`).
   - Output storefront display images as **WebP/AVIF ≤ 200 KB** (keep separate `2400×2400` lossless/Q82 tile strictly for `4×` canvas loupe lazy-fetch on hover/open!).
   - Transcode `Silk_cascading_i.mp4` and every SKU's 7-second silent drape clip to **H.264 MP4 + VP9 WebM ≤ 1.5 MB** with `-movflags +faststart`.
3. **Add `public/_headers`** on Cloudflare Assets:
   - `Access-Control-Allow-Origin: *` for `/images/*` (prevents canvas taint on future R2/CDN moves).
   - `Cache-Control: public, max-age=31536000, immutable` for versioned static media.
4. **Update Next.js Components & Routing:**
   - Fix mobile PDP gallery tab grid (`grid-cols-2 sm:grid-cols-4`) in `src/components/PdpInteractiveModules.tsx`.
   - Standardize gallery container ratios to eliminate `#EAE6DD` letterboxing.
   - Add explicit `width`/`height` + `fetchpriority="high"` on LCP images (or migrate to `next/image` with `unoptimized: false` / Cloudflare Image Resizing).
   - Add 301 redirects in `next.config.ts` (`/archive` → `/fabrics`, `/products/:slug` → `/fabrics/:slug`).
   - Allow `https://stats.g.doubleclick.net` (`connect-src`) and `https://*.google.co.in` (`img-src`) in `src/proxy.ts` CSP (or disable Google Signals in GTM).
5. **Delete Unused/Duplicate `public/` Assets** (`~14.3 MB` reclaimed).
6. **Upload & Verify Live:** Attach real `drape_video_url` values in Supabase `products` for both active SKUs and re-run Playwright visual QA verifying `0` watermarks, `0` console CSP errors, all assets `< 200 KB` (`< 1.5 MB` video), and `100%` 5-slot SKU completeness.
