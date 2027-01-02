# Logo Clipping Root-Cause Audit (2027-01-02)

## 1. Exact Root Cause Found

**The live SVG geometry is NOT clipped — returning browsers were serving the old cropped `logo-rosette.svg` from a 1-year `immutable` HTTP cache.**

- **Verified Geometry (Fresh Render + Alpha Bounds):**
  - `public/images/logo-rosette.svg` (`viewBox="164 103 696 696"`): dark petal + brass starburst bounds `minX=182, minY=121, maxX=842, maxY=783` → symmetrical alpha margins **`top: 18px, left: 17px, right: 18px, bottom: 16px`** (zero clipped pixels).
  - `public/images/logo-rosette-light.svg` & `public/images/favicon.svg`: identical uncropped `696×696` `viewBox`.
  - `public/images/logo-horizontal.svg` (`1180×280`) & `public/images/logo_logo.svg` (`800×720`): zero clipped edges on magenta-border proof renders.
- **Verified DOM Ancestors (`HEADER_DIAG`):**
  - Every ancestor from `<a aria-label="Fabriclicious Home">` up to `<body>` has `overflow: visible`, `w: 40, h: 40` desktop and `32×32` mobile, `natW: 696, natH: 696`.
  - Visually verified normal, hover (`rotate-12`), dark footer, and `375px` mobile captures all show all 8 petals fully intact.
- **Smoking Gun (`public/_headers:1-4`):**
  ```
  /images/*
    Cache-Control: public, max-age=31536000, immutable
  ```
  Because `/images/logo-rosette.svg` was previously served with a **1-year `immutable` cache directive**, any browser that visited the site before the rebuild (when `logo-rosette.svg` had the broken right-cropped `viewBox="0 100 675 665"`) refuses to revalidate the URL even on `Ctrl+R` / `F5` until **January 2028**.

---

## 2. Permanent Fix Applied

1. **Cache-bust every brand icon/logo reference (`?v=2`):**
   - `src/components/BrandLogo.tsx`: `/images/logo-rosette.svg?v=2` and `/images/logo-rosette-light.svg?v=2`.
   - `src/components/PagePreloader.tsx`: `/images/logo-rosette.svg?v=2`.
   - `src/app/layout.tsx`: `/favicon.ico?v=2`, `/images/favicon.svg?v=2`, `/favicon-32x32.png?v=2`, `/apple-touch-icon.png?v=2`, `/icon-512.png?v=2`, `Organization.logo` → `logo-horizontal.png?v=2`.
   - `src/app/(storefront)/journal/[slug]/page.tsx`: `BlogPosting.publisher.logo` → `logo-horizontal.png?v=2`.
2. **Scoped revalidation headers (`public/_headers`):**
   - Keep `max-age=31536000, immutable` on content-addressed/versioned photos and videos, **override** un-hashed brand logo/icon paths (`/images/logo-*`, `/images/favicon.svg`, `/favicon.*`, `/apple-touch-icon.png`, `/icon-512.png`) with `Cache-Control: public, max-age=3600, must-revalidate` so future logo edits propagate cleanly within an hour (never trapped for a year).
   - Reference: [MDN — `Cache-Control: immutable`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#immutable) & [Cloudflare Pages/Workers Static Assets `_headers` matching](https://developers.cloudflare.com/workers/static-assets/headers/).
