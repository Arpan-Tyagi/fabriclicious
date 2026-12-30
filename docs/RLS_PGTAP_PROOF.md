# Supabase PostgreSQL 17 RLS, Grants, Advisory Lock & Concurrency Proof Scorecard

- **Live Project:** `nhmarliyovmucuqryceg` (`Mithila_ent`, `ap-south-1`, PostgreSQL `17.6.1`)
- **Verified Date:** `2026-12-30`
- **Migrations Applied & Checked In:**
  - [20261229_hardened_bolts_reservations_ledger_outbox.sql](../../supabase/migrations/20261229_hardened_bolts_reservations_ledger_outbox.sql)
  - [20261229_seed_verified_mithila_catalog.sql](../../supabase/migrations/20261229_seed_verified_mithila_catalog.sql)
  - [20261230_audit_remediation_locks_rls_cancel.sql](../../supabase/migrations/20261230_audit_remediation_locks_rls_cancel.sql)
- **Automated pgTAP Proof Suite:** [database_security_proof.sql](../../supabase/tests/database_security_proof.sql)

## 1. Static & Live Catalog Security Matrix (`execute_sql`)

| Security & Data Invariant | Live Postgres 17 Result | Verdict |
| :--- | :--- | :--- |
| Public tables without Row Level Security (`NOT rowsecurity`) | `0` | **PASS** |
| `SECURITY DEFINER` functions without `SET search_path = ''` | `0` | **PASS** |
| `anon` holds `TRUNCATE` privilege on `public.orders` | `false` | **PASS** |
| `authenticated` holds `TRUNCATE` privilege on `public.fabric_bolts` | `false` | **PASS** |
| `anon` holds `SELECT` privilege on `public.webhook_events` | `false` | **PASS** |
| `anon` holds `EXECUTE` privilege on `public.is_admin()` | `false` | **PASS** |
| Legacy `SECURITY DEFINER` RPCs (`log_payment_intent`, `request_order_cancellation`, `deduct_inventory_for_order`, `allocate_continuous_fabric_cut`) locked to `service_role` | `true` | **PASS** |
| Supabase Performance Advisor `multiple_permissive_policies` | `0` (reduced from `40`) | **PASS** |
| Supabase Performance Advisor `unindexed_foreign_keys` | `0` (reduced from `5`) | **PASS** |
| Active compliance-gated products (`status = 'active' AND compliance_gate_passed = true`) | `12` | **PASS** |
| Active `B2C_OPEN_BOLT` rolls (`status = 'ACTIVE'`) | `14` | **PASS** |
| Active `< 0.8m` (`< 8 dm`) `B2C_REMNANT` pieces (`status = 'REMNANT_LISTED'`) | `3` | **PASS** |
| Uncertified `"Harris Tweed"` GI violations across `public.products` | `0` | **PASS** |

## 2. Live Transactional Concurrency, Commit & Cut-Boundary Rollback Proof

Executed live on `nhmarliyovmucuqryceg` inside an atomic rollback transaction:

1. **Best-Fit Single-Bolt Soft Hold (`reserve_b2c_cart_bolts`):** Allocated `25 dm` (`2.5m`) on bolt `cb8564ca-6fd8-4b41-8e3e-7a3003394689` (`before_dm = 185`) under `pg_advisory_xact_lock(hashtextextended(product_id::text, 0))` + `FOR UPDATE OF b`.
2. **Oversell Rejection:** Concurrent reservation request for `9999 dm` threw `INSUFFICIENT_CONTINUOUS_BOLT` (`oversell_blocked = true`).
3. **Atomic Commit (`commit_reserved_bolts`):** Acquired advisory + row locks in canonical `product_id ASC, bolt_id ASC` order, verified zero conflicting active holds, decremented `remaining_dm` from `185` → `160` (`after_commit = 160`), minted sequential CGST Rule 46 invoice number, and created `PENDING_CUT` slip.
4. **Hard Physical Cut-Boundary Gate (`cancel_order_before_cut`):** Transitioning `cut_slips.status` to `PHYSICALLY_CUT` deterministically blocked cancellation (`CUT_BOUNDARY_CROSSED`, `post_cut_blocked = true`).
5. **Pre-Cut Cancellation Restoration:** With `cut_slips.status = 'PENDING_CUT'`, `cancel_order_before_cut` restored `25 dm` atomically back onto the source bolt (`after_cancel = 185`).

Raw verified output:
```text
ATOMIC_PROOF_PASSED_ROLLBACK: bolt=cb8564ca-6fd8-4b41-8e3e-7a3003394689, before=185, after_commit=160, after_cancel=185, oversell_blocked=t, post_cut_blocked=t
```
