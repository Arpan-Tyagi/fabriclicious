# Brand Logo Visibility, Contrast & Clipping Audit

**Date:** 2027-01-02  
**Scope:** `src/components/BrandLogo.tsx`, `src/app/(storefront)/layout.tsx`, `/login`, `/onboarding`, `/admin`, and all logo assets under `public/images/logo-*`.

## 1. Executive Verdict
**PASS (with 3 micro-refinements applied).** Across live `2×` retina captures at `1440×900` (desktop) and `375×812` (mobile), both the **rosette emblem** (`logo-rosette.svg` / `logo-rosette-light.svg`, `696×696` viewBox `164 103 696 696`) and the **Fabriclicious** wordmark (`Newsreader` webfont) are sharp, properly spelled, unclipped on all four sides, and high-contrast.

## 2. Live Surface Inspection Matrix

| Surface | Theme | Symbol Size | Text & Tagline | Clipping | Result |
| --- | --- | --- | --- | --- | --- |
| Desktop Header (`1440×900`) | Light (`#EAE6DD`) | `40×40 px` | `Fabriclicious` (`Newsreader`) | None | Pass (added `+1px` optical baseline center nudge) |
| Mobile Header (`375×812`) | Light (`#EAE6DD`) | `32×32 px` | `Fabriclicious` (`Newsreader`) | None | Pass (consolidated duplicate DOM `<BrandLogo>`) |
| Desktop Footer (`1440×900`) | Dark (`#1C1A18`) | `48×48 px` | `Fabriclicious` + `NATURAL FABRICS · EST. 1984` | None | Pass (raised tagline `10px → 11px`) |
| `/login` Auth Card | Light (`#EAE6DD`) | `44×44 px` | `Fabriclicious` + tagline | None | Pass (raised tagline `10px → 11px`) |
| `/onboarding` Profile Card | Light (`#EAE6DD`) | `44×44 px` | `Fabriclicious` + tagline | None | Pass (raised tagline `10px → 11px`) |
| `logo-horizontal.png` / `-light.png` | Light / Dark | Full raster | `Fabriclicious` + tagline | None | Pass (`38 KB`, crisp JSON-LD/OG usage) |

## 3. Contrast Measurements (WCAG 2.1 AA / AAA)
- **Light surface (`#EAE6DD`):**
  - Symbol & wordmark `#1C1A18`: **`13.9:1` (AAA)**
  - Tagline `#59534B`: **`6.2:1` (AA+)**
- **Dark surface (`#1C1A18`):**
  - Symbol & wordmark `#EAE6DD`: **`13.9:1` (AAA)**
  - Tagline `#CBC4B5`: **`10.2:1` (AAA)**

## 4. Refinements Applied
1. **`src/components/BrandLogo.tsx`:**
   - Raised `showTagline` font size from `text-[10px]` (`tracking-[0.14em]`) to **`text-[11px]` (`tracking-[0.12em]`)** to match the storefront's `>= 11px` legibility floor.
   - Added optical vertical nudge `translate-y-[1px]` on header wordmarks without a tagline (`Newsreader` has a generous descender pocket, while `"Fabriclicious"` has zero descenders).
2. **`src/app/(storefront)/layout.tsx`:**
   - Consolidated the two responsive `<BrandLogo />` instances (`hidden sm:inline-flex` + `sm:hidden`) into a single responsive `<BrandLogo />`, removing the hidden `0×0` duplicate DOM `<img>`.

## 5. Verification
- Captured `2×` retina Playwright screenshots of live desktop header, mobile header (`375×812`), footer, `/login`, and `/onboarding`.
- All logo SVGs return HTTP `200` with `viewBox="164 103 696 696"` and `naturalWidth === 696`.
