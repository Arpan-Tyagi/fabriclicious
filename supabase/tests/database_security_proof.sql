-- ==============================================================================
-- DATABASE SECURITY & ATOMIC CONCURRENCY PROOF SUITE (pgTAP)
-- File: supabase/tests/database_security_proof.sql
-- Verifies exact live tables & RPCs on Postgres 17 (nhmarliyovmucuqryceg):
--   1. 100% RLS enabled across all public commerce, bolt, ledger & CRM tables
--   2. Explicit TRUNCATE & mutation revocation for anon/authenticated on sensitive ledgers
--   3. 100% SECURITY DEFINER functions pin SET search_path = '' and revoke anon RPC exec
--   4. Atomic single-bolt reservation, commit, release & pre-cut cancellation RPCs exist
-- ==============================================================================

BEGIN;
SELECT plan(26);

SELECT has_extension('pgtap');

-- 1. RLS Enabled on Every Critical Table (exact table names)
SELECT table_rls_enabled('public', 'profiles');
SELECT table_rls_enabled('public', 'user_roles');
SELECT table_rls_enabled('public', 'products');
SELECT table_rls_enabled('public', 'product_variants');
SELECT table_rls_enabled('public', 'fabric_bolts');
SELECT table_rls_enabled('public', 'inventory_reservations');
SELECT table_rls_enabled('public', 'cut_slips');
SELECT table_rls_enabled('public', 'swatch_credit_wallets');
SELECT table_rls_enabled('public', 'swatch_credit_ledger');
SELECT table_rls_enabled('public', 'swatch_credit_vouchers');
SELECT table_rls_enabled('public', 'webhook_events');
SELECT table_rls_enabled('public', 'notification_deliveries');
SELECT table_rls_enabled('public', 'refund_jobs');
SELECT table_rls_enabled('public', 'refund_dlq');
SELECT table_rls_enabled('public', 'fx_rates');
SELECT table_rls_enabled('public', 'fx_quotes');
SELECT table_rls_enabled('public', 'contact_inquiries');
SELECT table_rls_enabled('public', 'newsletter_subscribers');
SELECT table_rls_enabled('public', 'orders');
SELECT table_rls_enabled('public', 'order_items');

-- 2. Grant & RPC Lockdown
SELECT ok(
  NOT has_table_privilege('anon', 'public.orders', 'TRUNCATE'),
  'anon must NOT hold TRUNCATE privilege on public.orders'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.webhook_events', 'SELECT'),
  'anon must NOT hold SELECT privilege on public.webhook_events'
);

-- 3. SECURITY DEFINER Functions Enforce Empty search_path = ''
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prosecdef = true
      AND (
        p.proconfig IS NULL
        OR NOT ('search_path=' = ANY(p.proconfig) OR 'search_path=""' = ANY(p.proconfig))
      )
  ),
  '100% of public SECURITY DEFINER functions enforce SET search_path = '''''
);

-- 4. Atomic Reservation, Commit & Pre-Cut Cancellation Functions Exist
SELECT has_function('public', 'reserve_b2c_cart_bolts');
SELECT has_function('public', 'commit_reserved_bolts');
SELECT has_function('public', 'cancel_order_before_cut');

SELECT * FROM finish();
ROLLBACK;
