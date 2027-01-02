# AGENTS.md — Luxury Fabric E-Commerce & Dual-Dashboard CRM Engineering Standard

## Architecture & Domain Identity
- **Stack:** Next.js 16.5.3+ (App Router, `src/proxy.ts` CSP nonce perimeter), `@opennextjs/cloudflare` (Cloudflare Workers), TypeScript (strict), Tailwind CSS ("Atelier Loom & Limestone" tokens), Supabase (PostgreSQL 17 + Auth + Storage via `@supabase/ssr`), Razorpay (Manual Capture), Shiprocket/Delhivery + DHL Express, WhatsApp Cloud API + TRAI DLT SMS, Resend/Postmark.
- **Domain:** Premium D2C & B2B fabric e-commerce backed by Mithila Enterprises (Est. 1984, New Delhi) featuring fractional meterage (`0.5m–19.9m` retail cuts in `0.1m` steps stored as integer decimeters `dm`, automatic `15%` off `10.0m–19.9m`, `20.0m+` routed to `https://mithilaenterprises.co.in`), single-bolt continuous yardage, roll/dye-lot/shade continuity, `< 0.8m` end-of-bolt remnant lifecycle tracking, and a `₹149` single / `₹599` 5-pack swatch-recovery credit ledger (`100%` credited post-tax on orders `>= 2.0m`).
- **Dual Command Surfaces:**
  1. Customer Dashboard: Profile with unique human-readable User ID (e.g. `FAB-2026-000142`), orders, live tracking, cut-boundary cancellations (`CUT_IN_PROGRESS` hard gate), GST PDF / HTML Rule 46 invoices, swatch credit ledger, DPDP privacy controls.
  2. Owner CRM Dashboard: Roll inventory (`B2C_OPEN_BOLT`, `B2B_SEALED_ROLL`, `B2C_REMNANT`), compliance-gated catalog CMS with soft-archiving, orders/refunds, GST & net revenue analytics, multi-channel lead CRM (Contact Us, Meta Lead Ads, Google Ads).
- **Canonical Reference Docs:** See `CONTEXT.md` (domain glossary), `PRODUCT.md` (business tiers & verified Mithila credentials), `DESIGN.md` ("Atelier Loom & Limestone" WCAG 2.1 AA/AAA & APCA tokens + motion rules), and `docs/runbooks/disaster-recovery-pitr.md`.

## Non-Negotiable Security Invariants
1. **Server-Side Data Access Layer (DAL):**
   - 100% of data reads and writes MUST pass through an `import 'server-only'` DAL (`src/lib/dal/*`) that re-verifies session validity and database role inside every Server Component, Server Action, and Route Handler.
   - Zero reliance on Next.js middleware/proxy alone for authorization (mitigating CVE-2025-29927 / CVE-2026-64642); `src/proxy.ts` provides defense-in-depth per-request CSP nonces (`'strict-dynamic'`), HSTS, `X-Robots-Tag`, and MFA `aal2` perimeter checks, while DAL enforces final authorization.
   - Zero `NEXT_PUBLIC_` prefixes on server secrets; only publishable Supabase/Razorpay keys may use `NEXT_PUBLIC_`.
2. **Supabase PostgreSQL Row Level Security (RLS):**
   - 100% of public tables must have RLS enabled, wrapping `(SELECT auth.uid())` in InitPlan subqueries with at most one consolidated permissive policy per `(table, role, action)`.
   - Explicit `REVOKE ALL ON TABLE ... FROM anon, authenticated;` (especially `TRUNCATE`) before selective grants.
   - All views created `WITH (security_invoker = on)`.
   - All `SECURITY DEFINER` functions must include `SET search_path = ''`.
   - Admin roles derived exclusively via `custom_access_token_hook` reading `public.user_roles` / `app_metadata` (never client-editable `user_metadata`).
   - Private storage bucket policies on `storage.objects` for invoice PDFs and exports.
3. **Atomic Concurrency, Integer Units & Anti-TOCTOU:**
   - All lengths execute as integer decimeters (`1 dm = 0.1m`) and all currency math executes in integer minor units (`paise` / `USD cents`) — zero `FLOAT` math on inventory or money.
   - Single-use coupons, swatch credits, fabric meterage reservations (`15-min` soft holds via `reserve_b2c_cart_bolts`), bolt deductions (`commit_reserved_bolts`), and refund creations MUST execute atomically using transaction-scoped `pg_advisory_xact_lock`, sorted `SELECT ... FOR UPDATE`, conditional `UPDATE ... WHERE remaining_dm >= $qty`, and `UNIQUE` constraints.
   - Razorpay checkouts use **Manual Capture** (`payment_capture: false`) so expired bolt holds void uncaptured authorizations at `0%` MDR fee loss.
4. **Indian Statutory, Textile Truth & Financial Compliance:**
   - **Radical Textile Honesty:** Every published fabric must pass `validateFabricPublishGate` (`composition` sum `== 100%`, `usable_width_cm <= total_width_cm`, zero uncertified GI terms like `"Harris Tweed"`, zero synthetic/natural contradictions, zero AI marketing puffery).
   - **GST 2.0 & Export LUT:** Flat `5%` GST for unstitched fabrics (Chapters 50–60), sarees, and dress materials; `5%`/`18%` cliff at `₹2,500` for stitched apparel (Ch. 61–63); `0%` Zero-Rated IGST with verbatim CGST Rule 46 Form RFD-11 LUT endorsement & 8-digit ITC-HS codes on commercial exports.
   - Mandatory CGST Rule 46 invoice fields with sequential `<= 16`-character FY invoice numbering (`FL/26-27/00001`).
   - Section 34 Credit Notes (`CN/26-27/00001`) for post-invoice refunds.
   - Razorpay HMAC-SHA256 signature verification over raw request body with timing-safe comparison, deduplicated via `UNIQUE(provider, event_id)` and dispatched via durable `notification_outbox` (`RESEND_FROM_EMAIL` fallback safe until DNS verification).
   - OTP: 6 digits CSPRNG, stored hashed, 5–10 min TTL, single-use, max 5 attempts lockout, Turnstile siteverify, typed TRAI DLT templates (`{#numeric#}`, `{#alphanumeric#}`).
5. **Formula Injection Sanitization:**
   - All CRM and order CSV/XLSX exports must neutralize spreadsheet formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n`) using Excel-resistant quoted tab-prefixing (`"\t=..."`) or typed XLSX string cells (`src/lib/utils/exportSanitizer.ts`).
6. **Atelier Loom & Limestone UI/Motion Guardrails:**
   - Enforce `DESIGN.md` tokens (`#F7F5F0` canvas, `#FCFAF6` elevated, `#1C1B18` dark charcoal — never `#000000`, `#2D4239` Deep Botanical Pine CTA, `#8B8478` `>= 3:1` UI borders; `Newsreader` + `DM Sans` + `IBM Plex Mono` `tabular-nums`; zero emojis in UI/alt text).
   - UI micro-interactions `< 300ms` (`--ease-out`), GPU-only `transform`/`opacity`, zero `transition: all`, single-ticker Lenis (`autoRaf: false`) + `gsap.ticker`, `data-lenis-prevent` on drawers, `@media (hover: hover) and (pointer: fine)` & `prefers-reduced-motion` gating.

## Audit & Verification Rules
- Evidence before assertions: Never claim a requirement is satisfied without citing exact file paths, line numbers, and passing test results (`vitest`, `impeccable detect`, `playwright` + `axe-core`, `pgTAP` / SQL security proofs).
- Full output enforcement: Deliver complete code, complete files, and complete analysis without truncation or placeholder comments (`// TODO`, `// implement here`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
