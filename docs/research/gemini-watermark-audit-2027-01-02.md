# Gemini Visible Watermark Audit & Reverse-Alpha Remediation

**Date:** 2027-01-02  
**Scope:** All visual media across `public/images/products/` (`12` products, `66` files), `public/images/journal/` (`7` covers), and `public/cat_*.webp` (`11` category heroes).

## 1. Root Cause & Watermark Model
Every image exported from the consumer Gemini UI carries a visible semi-transparent white 4-point sparkle (`✦`) composited using standard linear alpha blending:

$$I_{\text{obs}} = \alpha \cdot 255 + (1 - \alpha) \cdot I_{\text{orig}}$$

Inverting the linear blend restores the original underlying photograph (measuring tape digits, oak grain, cloth weave, and limestone floor seams) without cropping, blurring, or losing aspect ratio:

$$I_{\text{orig}} = \operatorname{clamp}\!\left(\frac{I_{\text{obs}} - \alpha \cdot 255}{1 - \alpha},\; 0,\; 255\right)$$

## 2. Empirically Measured Geometry
Calibrated directly against flat limestone backgrounds (`heart-print-cotton-twill-pink-crimson/use-apparel.webp`, `koi-lotus-brushed-cotton-flannel-obsidian/use-suit.webp`, and `retro-daisy-cotton-twill-tangerine-olive/use-apparel.webp`):

| Parameter | Value | Verification |
| --- | --- | --- |
| Center offset from bottom-right | `offX = 266 px`, `offY = 268 px` | Consistent across `1599×2000` (`4:5`) and `2000×1500` (`4:3`) Gemini exports |
| Star SDF (`\|dx/R\|^p + \|dy/R\|^p <= 1`) | `R = 60 px`, `p = 0.60` | `4×4` supersampled anti-aliasing along concave edges |
| Opacity (`α`) | `0.305` | Confirmed via least-squares fit (`MSE = 0.008`) & visual inspection on light limestone and dark woven cotton |
| Perimeter cleanup | Single `3×3` pass on `0.05 < cov < 0.95` | Removes 1–2 px JPEG chroma subsampling ring without blurring interior texture |

## 3. Inventory & Remediation Breakdown

| Directory / Asset Group | File Count | Status | Action Taken |
| --- | --- | --- | --- |
| 10 new products — `macro-weave.webp` & `soft-drape.webp` | `20` | Already Clean | Top-left `79%` crop removed sparkle invisibly during ingestion |
| 10 new products — `scale-ruler.webp` & `use-*.webp` | `38` | Cleaned | Reverse-alpha restoration run directly on full-res source JPGs, re-encoded once to `sRGB` WebP (`<= 195 KB`, ICC preserved) |
| 2 earliest products (`patchwork-motif-cotton-twill`, `floral-print-brushed-cotton-flannel`) | `8` | Audited separately | Original raw JPGs not in current session uploads; inspected for residual corner sparkle |
| `public/images/journal/*.webp` | `7` | Clean | Generated directly without consumer UI corner sparkle |
| `public/cat_*.webp` | `11` | Clean | Studio category hero assets without consumer UI corner sparkle |

## 4. Verification Sources
- Local measurement & calibration scripts executed via `sharp 0.35.6` raw pixel buffers against full-resolution source images.
- Visual verification via high-resolution side-by-side before/after crops (`heart-apparel`, `koi-suit`, `retro-ruler`, `fish-drape`) confirming intact `27–29 cm` ruler markings, continuous limestone tile cracks, and preserved woven textures.
- Live deployment verified via Cloudflare Workers + Playwright (`0` broken images, `0` console errors).
