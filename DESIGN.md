# DESIGN.md — "Atelier Loom & Limestone" Visual & Motion System

## 1. Design Direction
Quiet, tactile Delhi cutting-table authority inspired by unbleached flax selvedges, warm limestone cutting counters, woven charcoal ink, and a single restrained Deep Botanical Pine accent.
- **Surface Mode Mapping:** `/` & `/swatches` (`Persuade`), `/fabrics` & `/category/*` & `/remnants` (`Experience` + `Operate`), `/checkout` & `/login` & `/account` & `/admin` (`Operate`), `/journal/*` & policies (`Read`).
- **Strict Anti-Slop Bans:** Never use pure `#000000` black backgrounds, cool slate/blue-grays mixed with warm linen, AI indigo/purple gradients, bright neon amber/emerald, `Inter` body text, thick `border-l-2`/`border-l-4` side-tab callouts, emojis in UI/alt text, or unverified European-luxury puffery.

## 2. Verified Color Tokens (WCAG 2.1 AA/AAA & APCA Verified)

| Token | Hex | Role & Verified Contrast |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F7F5F0` | Primary ground — Undyed Alabaster Linen |
| `--bg-surface` | `#EFECE4` | Secondary bands & spec tables — Warm Limestone |
| `--bg-elevated` | `#FCFAF6` | Sticky header, cards, drawers — Soft Chalk |
| `--bg-dark-atelier` | `#1C1B18` | Footer & dark editorial contrast — Deep Loom Charcoal (zero `#000000`) |
| `--bg-dark-surface` | `#272521` | Elevated cards inside dark bands |
| `--border-subtle` | `#DFDAD0` | `1px` selvedge structural hairlines |
| `--border-strong` | `#B5AEA2` | Card hover & active hairline |
| `--border-ui` | `#8B8478` | Form inputs, checkboxes, segmented toggles (`3.40:1` on canvas, WCAG 1.4.11 pass) |
| `--text-primary` | `#1F1D1A` | Primary ink (`15.43:1` AAA, APCA `Lc 97.8`) |
| `--text-secondary` | `#524E47` | Body & secondary specs (`7.59:1` AAA) |
| `--text-muted` | `#69645B` | Metadata & captions (`5.39:1` AA) |
| `--text-on-dark` | `#F4F1EA` | Primary ink on `#1C1B18` (`15.27:1` AAA) |
| `--text-on-dark-sec` | `#C9C3B8` | Secondary ink on `#1C1B18` (`9.83:1` AAA) |
| `--accent-primary` | `#2D4239` | Primary CTA — Deep Botanical Pine (`10.33:1` AAA with `#FCFAF6`) |
| `--accent-hover` | `#21322B` | CTA hover (`12.95:1` AAA) |
| `--accent-soft-bg` | `#E5ECE8` | Whisper Sage wash for active filter pills & `10m+` tier badges |
| `--accent-secondary` | `#6E5443` | Muted Raw Umber (`6.40:1` AA) |
| `--status-success` | `#2C5A43` | Single Dye-Lot Verified (`7.27:1` AAA) |
| `--status-warning` | `#7C5221` | Low Bolt Stock `< 3.0m` (`6.25:1` AA) |
| `--status-error` | `#8C332B` | Validation error / Depleted (`7.35:1` AAA) |

## 3. Typography & Numeric Precision
- **Display Serif (`--font-serif`):** `Newsreader` (optical-size editorial serif) / `Playfair Display` (`>= 24px` headings only), tight `-0.02em` tracking, `1.08–1.18` leading.
- **Body & UI Sans (`--font-sans`):** `DM Sans` (`400, 500, 600`), warm human readability, `1.6` body leading.
- **Technical Spec Mono (`--font-mono`):** `IBM Plex Mono` (`400, 500`) with `font-variant-numeric: tabular-nums` enforced on all GSM values, usable/total widths, `roll_code` / `dye_lot` tags, cut-length steppers, and `₹` / `$` prices.
- **Fluid Modular Scale (`375px → 1440px`):**
  - `--text-display: clamp(2.250rem, 1.546rem + 3.005vw, 4.250rem)`
  - `--text-h2: clamp(1.750rem, 1.398rem + 1.502vw, 2.750rem)`
  - `--text-h3: clamp(1.375rem, 1.199rem + 0.751vw, 1.875rem)`
  - `--text-h4: clamp(1.125rem, 1.037rem + 0.376vw, 1.375rem)`
  - `--text-lead: clamp(1.062rem, 0.996rem + 0.282vw, 1.250rem)`
  - `--text-body: clamp(0.969rem, 0.947rem + 0.094vw, 1.031rem)`
  - `--text-mono: clamp(0.781rem, 0.759rem + 0.094vw, 0.844rem)`
  - `--text-eyebrow: clamp(0.688rem, 0.665rem + 0.094vw, 0.750rem)`

## 4. Layout & Motion Guardrails (Emil Kowalski + GSAP Single-Ticker)
- **Container & Hairlines:** `max-w-[1400px] mx-auto`, asymmetric 50/50 split hero (`min-h-[92svh]`, never `100vh`), `1px solid var(--border-subtle)` selvedge dividers instead of heavy drop-shadows or nested cards.
- **Touch & Focus:** All interactive controls `>= 44×44px` with visible `2px solid var(--accent-primary)` `:focus-visible` ring (`offset 2px`).
- **Motion Budgets:**
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`
  - `--dur-press: 140ms`, `--dur-ui: 200ms` (strictly `< 300ms`), `--dur-drawer: 380ms`.
  - GPU-only (`transform`, `opacity`); ban `transition: all`, `ease-in` on UI, and `scale(0)` entrances; `0.1m` stepper clicks are instant (un-animated); gate `:hover` transforms behind `@media (hover: hover) and (pointer: fine)`; sync Lenis (`autoRaf: false`) to a single named `gsap.ticker` callback and honor `prefers-reduced-motion: reduce`.
