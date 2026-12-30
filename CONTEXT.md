# CONTEXT.md — Fabriclicious Ubiquitous Domain Language

This glossary defines the canonical domain terms across database schemas, deep modules (`OrderPricing`, `TextileLogistics`, `CommerceDAL`, `JournalArchive`, `ViewportMotion`), and storefront UI. Use these exact terms rather than generic synonyms.

## 1. Commercial & Inventory Entities

- **Fabriclicious (B2C Retail Studio):** Online retail cutting studio backed by Mithila Enterprises (Delhi, Est. 1984). Serves home sewists, bespoke tailors, and independent designers strictly within the **`0.5m–19.9m` (`5–199 dm`)** continuous single-bolt window, plus **`10×10 cm` swatches** and **`< 0.8m` (`1–7 dm`) fixed-piece remnants**.
- **Mithila Enterprises (B2B Wholesale Portal — `mithilaenterprises.co.in`):** Parent Delhi textile trading house owning **`20.0m+` (`200+ dm`)** sealed fresh rolls, custom dye contracts (`100m+`), and export surplus lots.
- **Bolt (`public.fabric_bolts`):** A single physical roll of woven or knitted cloth identified by an immutable `roll_code` and `dye_lot`. Every continuous retail cut comes from one unbroken bolt—never spliced across two rolls.
- **Channel Pool (`channel_pool`):** Exclusive partition governing where a physical bolt may be sold:
  - `B2C_OPEN_BOLT`: Active retail bolt open on Fabriclicious cutting tables (`5–199 dm` cuts).
  - `B2C_REMNANT`: End-of-bolt offcut (`1–7 dm`, `< 0.8m`) or post-cut returned piece sold strictly as one discounted whole piece (`sell_as_whole_piece_only = true`) on `/remnants`.
  - `B2B_SEALED_ROLL`: Sealed `20.0m+` wholesale master roll reserved for `mithilaenterprises.co.in`.
  - `B2B_SURPLUS_LOT`: Bulk export-surplus lot reserved for B2B wholesale.
- **Decimeter (`length_dm`, `INTEGER`):** Canonical unit of physical cloth length (`1 dm = 0.1 m = 10 cm`). Eliminates floating-point drift (`5 dm = 0.5m`, `8 dm = 0.8m`, `20 dm = 2.0m`, `100 dm = 10.0m`, `199 dm = 19.9m`).
- **Usable Width / Panna (`usable_width_cm` vs. `total_width_cm`):** Stitchable cloth width excluding selvedge pin-holes (`total_width_cm - selvedge`). Both dimensions are printed on every PDP so pattern markers never fall short.

## 2. Concurrency, Reservations & Fulfillment

- **Soft Hold (`public.inventory_reservations`):** A 15-minute (`HELD`) lock acquired on the best-fit `B2C_OPEN_BOLT` at checkout initiation inside `private.reserve_b2c_cart_bolts()` using canonical `fabric_id ASC` ordering and `pg_advisory_xact_lock`, preventing `READ COMMITTED` `EvalPlanQual` (EPQ) false-OOS errors and multi-item deadlocks (`40P01`).
- **Manual Capture (`Authorize -> Allocate -> Capture`):** Razorpay `payment_capture: 0` workflow where customer funds are authorized first, committed against the held bolt via `private.commit_reserved_bolts()`, and captured immediately afterward. Unallocated authorizations void at the card/UPI network with **0% non-refundable MDR loss**.
- **Cut Slip (`public.cut_slips`):** Warehouse cutting instruction recording `roll_code`, `dye_lot`, and `length_dm`. Pre-cut cancellations (`PENDING_CUT`) return `length_dm` atomically to the parent bolt; post-cut returns (`PHYSICALLY_CUT`) spawn a child `B2C_REMNANT` piece.
- **Double-Fold Boxed Core (`84–85 cm`):** Standard archival packaging for `> 3.0m` (`> 30 dm`) cuts—cloth is book-folded once along the center grain onto an `82–85 cm` kraft core inside a square corrugated outer carton (`<= 100 cm`), eliminating DHL Express's `> 100 cm` Oversize Piece and cylindrical Non-Conveyable surcharges while cutting volumetric weight (`divisor 5,000`) by `29%–35%`.

## 3. Financial, Tax & Compliance Terms

- **Paise (`BIGINT`):** Canonical monetary storage unit (`100 paise = ₹1.00`).
- **FX Quote (`public.fx_quotes`):** Server-minted 15-minute exchange-rate lock (`mid_rate` + `intl_checkout_buffer_bps`) binding overseas USD display/checkout totals to canonical INR paise.
- **Swatch Credit Wallet & Ledger (`public.swatch_credit_wallets`, `public.swatch_credit_ledger`):** Double-entry store-credit ledger (`EARN`, `HOLD`, `REDEEM`, `RELEASE`, `EXPIRE`) locked `FOR UPDATE` at checkout. Swatch purchases (`₹149` single / `₹599` 5-swatch box) earn 100% credit redeemable post-tax on fabric orders **`>= 2.0m` (`>= 20 dm`)**.
- **GST 2.0 & Export LUT (Form RFD-11):** Uniform **5% GST** on unstitched fabrics (HSN Chapters 50–60) calculated after upfront `10m+` (`100–199 dm`) **15% trade discount** (`2.5% CGST + 2.5% SGST` intra-state Delhi `07`; `5.0% IGST` inter-state; **`0.0% IGST` Zero-Rated Commercial Export** under Form GST RFD-11 LUT / CSB-V with verbatim CGST Rule 46 export endorsement and 8-digit ITC-HS code).
- **Fabric Publish Gate (`validateFabricPublishGate`):** Deterministic statutory GI and fiber-composition validator blocking uncertified geographical indications (`Harris Tweed` Act 1993, `Normandy Flax`, `Giza Cotton`, `Como Silk`, `Biella Wool`) and blocking `"zero synthetics"` claims on cellulosic (viscose/modal/lyocell) or synthetic (microfiber suede) compositions.
