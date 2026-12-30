# DESIGN.md — Warm Linen, Limestone, Umber & Loam Visual & Motion System

## 1. Design Direction
Warm, tactile Delhi cutting-table palette anchored in unbleached oat linen (`#E6E2D8`), limestone cutting counters (`#DDD8CD`), deep umber charcoal ink (`#1C1A18`), hemp selvedge hairlines (`#CBC4B5`), and warm roasted loam accents (`#8A7968` / `#5C4D3E`).
- **Strict Anti-Slop Bans:** Never use pure `#000000` black backgrounds, cool slate/blue-grays mixed with warm linen, AI indigo/purple gradients, `Inter` body text, thick `border-l-2`/`border-l-4` side-tab callouts, or emojis in UI/alt text.

## 2. Verified Color Tokens (WCAG 2.2 AA/AAA Verified)

| Token | Hex | Role & Verified Contrast |
| :--- | :--- | :--- |
| `--background` / `--bg-canvas` | `#E6E2D8` | Primary ground — Warm Unbleached Linen |
| `--surface` / `--bg-surface` | `#DDD8CD` | Secondary bands & spec tables — Warm Limestone |
| `--bg-elevated` | `#EAE6DD` | Sticky header, cards, drawers — Soft Warm Linen |
| `--ink` / `--bg-dark-atelier` | `#1C1A18` | Primary ink, primary CTA & dark footer — Deep Umber (`13.41:1` AAA on `#E6E2D8`) |
| `--bg-dark-surface` | `#282522` | Elevated cards inside dark Umber bands |
| `--border` / `--border-subtle` | `#CBC4B5` | `1px` hemp structural hairlines |
| `--border-strong` | `#ACA392` | Card hover & active hairline |
| `--border-ui` | `#7A7165` | Form inputs, checkboxes, segmented toggles (`3.71:1` on `#E6E2D8`, WCAG 1.4.11 pass) |
| `--text-secondary` | `#544E46` | Body & secondary specs (`6.35:1` AA on `#E6E2D8`, `5.78:1` on `#DDD8CD`) |
| `--text-muted` | `#59534B` | Metadata & captions (`6.10:1` AA on `#EAE6DD`) |
| `--text-on-dark` | `#E6E2D8` | Primary ink on `#1C1A18` (`13.41:1` AAA) |
| `--text-on-dark-sec` | `#CBC4B5` | Secondary ink on `#1C1A18` (`10.00:1` AAA) |
| `--accent` / `loam` | `#8A7968` | Signature Warm Loam border & dark-band accent |
| `--accent-loam-ink` / `--accent-hover` | `#5C4D3E` | Roasted Loam CTA hover & light-surface accent ink (`6.28:1` AA on `#E6E2D8`) |
| `--accent-soft-bg` | `#D9D2C4` | Warm Sand-Loam wash for active filter pills & `10m+` tier badges |
| `--badge` / `--status-success` | `#767E6B` / `#4A5240` | Laurel Sage badge & verified dye-lot status (`6.31:1` AA) |
| `--status-warning` | `#7C5221` | Low Bolt Stock `< 3.0m` |
| `--status-error` | `#8C332B` | Validation error / Depleted |

## 3. Typography & Motion Guardrails
- **Fonts:** `Newsreader` (`--font-serif`), `DM Sans` (`--font-sans`), `IBM Plex Mono` (`--font-mono`, `tabular-nums`).
- **Motion:** `< 300ms` UI micro-interactions (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`), GPU-only `transform`/`opacity`, zero `transition: all`, single-ticker Lenis (`autoRaf: false`) + `gsap.ticker`, `@media (hover: hover) and (pointer: fine)` & `prefers-reduced-motion` gating.
