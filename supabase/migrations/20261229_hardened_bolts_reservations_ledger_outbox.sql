-- ============================================================================
-- Migration 0050: Fabriclicious Full-Stack Hardening (F-03, F-05..F-12, F-17..F-19, F-23)
-- Shared Postgres 17 Physical Bolt Ledger, Integer Decimeter Concurrency,
-- 15-Min Soft Holds, Double-Entry Swatch Credit Wallet, Cut Slips, FX Quotes,
-- Refund DLQ, WhatsApp 24h Session Router, Notification Outbox & RLS InitPlan.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO service_role;

-- 1. Customer Code Sequence & Additive Profile Columns
CREATE SEQUENCE IF NOT EXISTS public.customer_code_seq START WITH 101 INCREMENT BY 1;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS customer_code TEXT UNIQUE;

UPDATE public.profiles
SET customer_code = 'FAB-2026-' || LPAD(nextval('public.customer_code_seq')::TEXT, 6, '0')
WHERE customer_code IS NULL;

CREATE OR REPLACE FUNCTION private.assign_profile_customer_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.customer_code IS NULL OR btrim(NEW.customer_code) = '' THEN
    NEW.customer_code := 'FAB-2026-' || LPAD(pg_catalog.nextval('public.customer_code_seq')::TEXT, 6, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_assign_profile_customer_code ON public.profiles;
CREATE TRIGGER trg_assign_profile_customer_code
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION private.assign_profile_customer_code();

-- 2. Additive Textile Truthfulness & Media Columns on public.products
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS category_slug TEXT,
  ADD COLUMN IF NOT EXISTS price_paise BIGINT,
  ADD COLUMN IF NOT EXISTS total_width_cm INTEGER NOT NULL DEFAULT 148,
  ADD COLUMN IF NOT EXISTS usable_width_cm INTEGER NOT NULL DEFAULT 142,
  ADD COLUMN IF NOT EXISTS shrinkage_pct TEXT NOT NULL DEFAULT '2–3% relaxation',
  ADD COLUMN IF NOT EXISTS fiber_class TEXT NOT NULL DEFAULT 'natural_plant',
  ADD COLUMN IF NOT EXISTS composition JSONB NOT NULL DEFAULT '[{"fiber":"Cotton","percent":100}]'::jsonb,
  ADD COLUMN IF NOT EXISTS opacity TEXT NOT NULL DEFAULT 'Opaque',
  ADD COLUMN IF NOT EXISTS care_instructions TEXT NOT NULL DEFAULT 'Cold gentle wash, line dry in shade, warm steam press',
  ADD COLUMN IF NOT EXISTS hsn_code TEXT NOT NULL DEFAULT '52081200',
  ADD COLUMN IF NOT EXISTS color_family TEXT NOT NULL DEFAULT 'Ecru & Undyed',
  ADD COLUMN IF NOT EXISTS hero_image_url TEXT,
  ADD COLUMN IF NOT EXISTS macro_weave_url TEXT,
  ADD COLUMN IF NOT EXISTS drape_image_url TEXT,
  ADD COLUMN IF NOT EXISTS drape_video_url TEXT,
  ADD COLUMN IF NOT EXISTS verified_certificate_urls TEXT[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS compliance_gate_passed BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES auth.users(id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_compliance_gate'
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT chk_products_compliance_gate
      CHECK (status <> 'active'::public.product_status OR compliance_gate_passed = true);
  END IF;
END $$;

-- 3. Shared Physical Bolt Ledger (Integer Decimeters: 1 dm = 0.1m; B2C 5..199 dm)
CREATE TABLE IF NOT EXISTS public.fabric_bolts (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id               UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id               UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  parent_bolt_id           UUID REFERENCES public.fabric_bolts(id) ON DELETE SET NULL,
  roll_code                TEXT NOT NULL UNIQUE,
  dye_lot                  TEXT NOT NULL,
  shade_band               TEXT NOT NULL DEFAULT 'A1-MASTER',
  channel_pool             TEXT NOT NULL CHECK (channel_pool IN ('B2C_OPEN_BOLT', 'B2B_SEALED_ROLL', 'B2B_SURPLUS_LOT', 'B2C_REMNANT')),
  initial_dm               INTEGER NOT NULL CHECK (initial_dm >= 1),
  remaining_dm             INTEGER NOT NULL CHECK (remaining_dm >= 0 AND remaining_dm <= initial_dm),
  remnant_discount_pct     INTEGER NOT NULL DEFAULT 25 CHECK (remnant_discount_pct >= 0 AND remnant_discount_pct <= 80),
  sell_as_whole_piece_only BOOLEAN NOT NULL DEFAULT false,
  status                   TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REMNANT_LISTED', 'DEPLETED', 'QUARANTINED')),
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bolts_b2c_bestfit
  ON public.fabric_bolts (product_id, remaining_dm ASC)
  WHERE channel_pool = 'B2C_OPEN_BOLT' AND status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_bolts_remnants
  ON public.fabric_bolts (product_id, remaining_dm DESC)
  WHERE channel_pool = 'B2C_REMNANT' AND status = 'REMNANT_LISTED';

CREATE INDEX IF NOT EXISTS idx_bolts_variant_id
  ON public.fabric_bolts (variant_id);

CREATE INDEX IF NOT EXISTS idx_bolts_parent_bolt_id
  ON public.fabric_bolts (parent_bolt_id);

-- 4. Additive Order & Order Item Columns for GST 2.0 / Export LUT / Manual Capture / Logistics
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS order_number TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS customer_email TEXT,
  ADD COLUMN IF NOT EXISTS customer_name TEXT,
  ADD COLUMN IF NOT EXISTS customer_phone TEXT,
  ADD COLUMN IF NOT EXISTS buyer_gstin TEXT,
  ADD COLUMN IF NOT EXISTS destination_country TEXT NOT NULL DEFAULT 'IN',
  ADD COLUMN IF NOT EXISTS destination_state_code TEXT NOT NULL DEFAULT '07',
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS fx_quote_id UUID,
  ADD COLUMN IF NOT EXISTS payable_minor_units BIGINT,
  ADD COLUMN IF NOT EXISTS subtotal_paise BIGINT,
  ADD COLUMN IF NOT EXISTS trade_discount_paise BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS swatch_credit_paise BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_paise BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cgst_paise BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sgst_paise BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS igst_paise BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_export_lut BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS packaging_mode TEXT NOT NULL DEFAULT 'standard_boxed_core',
  ADD COLUMN IF NOT EXISTS billable_weight_grams INTEGER NOT NULL DEFAULT 500,
  ADD COLUMN IF NOT EXISTS invoice_number TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT,
  ADD COLUMN IF NOT EXISTS shiprocket_order_id TEXT,
  ADD COLUMN IF NOT EXISTS shipment_id TEXT,
  ADD COLUMN IF NOT EXISTS awb_code TEXT;

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS bolt_id UUID REFERENCES public.fabric_bolts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS roll_code TEXT,
  ADD COLUMN IF NOT EXISTS dye_lot TEXT,
  ADD COLUMN IF NOT EXISTS length_dm INTEGER,
  ADD COLUMN IF NOT EXISTS is_swatch BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_remnant BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS unit_price_paise BIGINT,
  ADD COLUMN IF NOT EXISTS line_total_paise BIGINT,
  ADD COLUMN IF NOT EXISTS title_snapshot TEXT,
  ADD COLUMN IF NOT EXISTS hsn_code TEXT;

CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items (product_id);
CREATE INDEX IF NOT EXISTS idx_order_items_bolt_id ON public.order_items (bolt_id);

-- 5. 15-Minute Soft-Hold Inventory Reservations & Warehouse Cut Slips
CREATE TABLE IF NOT EXISTS public.inventory_reservations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  bolt_id     UUID NOT NULL REFERENCES public.fabric_bolts(id) ON DELETE CASCADE,
  length_dm   INTEGER NOT NULL,
  is_remnant  BOOLEAN NOT NULL DEFAULT false,
  status      TEXT NOT NULL DEFAULT 'HELD' CHECK (status IN ('HELD', 'COMMITTED', 'RELEASED', 'EXPIRED')),
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (order_id, product_id, bolt_id),
  CONSTRAINT chk_b2c_reservation_window CHECK (
    (is_remnant = true AND length_dm >= 1 AND length_dm <= 15) OR
    (is_remnant = false AND length_dm >= 5 AND length_dm <= 199)
  )
);

CREATE INDEX IF NOT EXISTS idx_reservations_active_bolt
  ON public.inventory_reservations (bolt_id)
  WHERE status = 'HELD';
CREATE INDEX IF NOT EXISTS idx_reservations_expiry
  ON public.inventory_reservations (expires_at)
  WHERE status = 'HELD';
CREATE INDEX IF NOT EXISTS idx_reservations_product_id
  ON public.inventory_reservations (product_id);

CREATE TABLE IF NOT EXISTS public.cut_slips (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id       UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_item_id  UUID REFERENCES public.order_items(id) ON DELETE SET NULL,
  bolt_id        UUID NOT NULL REFERENCES public.fabric_bolts(id) ON DELETE RESTRICT,
  spawned_bolt_id UUID REFERENCES public.fabric_bolts(id) ON DELETE SET NULL,
  roll_code      TEXT NOT NULL,
  dye_lot        TEXT NOT NULL,
  length_dm      INTEGER NOT NULL CHECK (length_dm >= 1),
  status         TEXT NOT NULL DEFAULT 'PENDING_CUT' CHECK (
    status IN ('PENDING_CUT', 'PHYSICALLY_CUT', 'CANCELLED_RETURNED_TO_BOLT', 'RETURNED_SPAWNED_REMNANT')
  ),
  cut_at         TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cut_slips_order_id ON public.cut_slips (order_id);
CREATE INDEX IF NOT EXISTS idx_cut_slips_order_item_id ON public.cut_slips (order_item_id);
CREATE INDEX IF NOT EXISTS idx_cut_slips_bolt_id ON public.cut_slips (bolt_id);
CREATE INDEX IF NOT EXISTS idx_cut_slips_spawned_bolt_id ON public.cut_slips (spawned_bolt_id);

-- 6. Double-Entry Swatch Credit Wallet, Ledger & Guest Vouchers
CREATE TABLE IF NOT EXISTS public.swatch_credit_wallets (
  user_id       UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance_paise BIGINT NOT NULL DEFAULT 0 CHECK (balance_paise >= 0),
  held_paise    BIGINT NOT NULL DEFAULT 0 CHECK (held_paise >= 0),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.swatch_credit_ledger (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id        UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  entry_type      TEXT NOT NULL CHECK (entry_type IN ('EARN', 'HOLD', 'REDEEM', 'RELEASE', 'EXPIRE')),
  amount_paise    BIGINT NOT NULL CHECK (amount_paise > 0),
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_swatch_ledger_user ON public.swatch_credit_ledger (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_swatch_ledger_order_id ON public.swatch_credit_ledger (order_id);

CREATE TABLE IF NOT EXISTS public.swatch_credit_vouchers (
  code            TEXT PRIMARY KEY,
  customer_email  TEXT NOT NULL,
  source_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  redeemed_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  amount_paise    BIGINT NOT NULL CHECK (amount_paise > 0),
  status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'HELD', 'REDEEMED', 'EXPIRED')),
  held_until      TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '180 days'),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_swatch_vouchers_source_order ON public.swatch_credit_vouchers (source_order_id);
CREATE INDEX IF NOT EXISTS idx_swatch_vouchers_redeemed_order ON public.swatch_credit_vouchers (redeemed_order_id);

-- 7. Server-Side FX Rates, Immutable 15-Min FX Quotes & FY Invoice Sequence
CREATE TABLE IF NOT EXISTS public.fx_rates (
  currency                 TEXT PRIMARY KEY,
  inr_per_unit             NUMERIC(12, 4) NOT NULL CHECK (inr_per_unit > 0),
  intl_checkout_buffer_bps INTEGER NOT NULL DEFAULT 250 CHECK (intl_checkout_buffer_bps >= 0 AND intl_checkout_buffer_bps <= 1500),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.fx_quotes (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_currency        TEXT NOT NULL,
  effective_inr_per_unit NUMERIC(12, 4) NOT NULL CHECK (effective_inr_per_unit > 0),
  expires_at             TIMESTAMPTZ NOT NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'orders_fx_quote_id_fkey'
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_fx_quote_id_fkey
      FOREIGN KEY (fx_quote_id) REFERENCES public.fx_quotes(id) ON DELETE SET NULL;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_orders_fx_quote_id ON public.orders (fx_quote_id);

CREATE TABLE IF NOT EXISTS public.fy_invoice_counters (
  fy_code  TEXT PRIMARY KEY CHECK (char_length(fy_code) = 5),
  last_seq INTEGER NOT NULL DEFAULT 0 CHECK (last_seq >= 0 AND last_seq < 999999)
);

-- 8. Refund Retry Queue, Refund DLQ, WhatsApp 24h Sessions, Outbox & Editorial
CREATE TABLE IF NOT EXISTS public.refund_jobs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key     TEXT NOT NULL UNIQUE,
  order_id            UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  provider_payment_id TEXT NOT NULL,
  amount_minor_units  BIGINT NOT NULL CHECK (amount_minor_units > 0),
  currency            TEXT NOT NULL DEFAULT 'INR',
  reason              TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SUCCEEDED', 'ESCALATED_DLQ')),
  attempts            INTEGER NOT NULL DEFAULT 0,
  next_attempt_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error          TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_refund_jobs_order_id ON public.refund_jobs (order_id);

CREATE TABLE IF NOT EXISTS public.refund_dlq (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_job_id       UUID NOT NULL UNIQUE REFERENCES public.refund_jobs(id) ON DELETE CASCADE,
  order_id            UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  provider_payment_id TEXT NOT NULL,
  amount_minor_units  BIGINT NOT NULL,
  currency            TEXT NOT NULL,
  terminal_error      TEXT NOT NULL,
  resolved_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_refund_dlq_order_id ON public.refund_dlq (order_id);

CREATE TABLE IF NOT EXISTS public.whatsapp_sessions (
  wa_id                   TEXT PRIMARY KEY,
  user_id                 UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  last_inbound_message_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_wamid              TEXT,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_whatsapp_sessions_user_id ON public.whatsapp_sessions (user_id);

CREATE TABLE IF NOT EXISTS public.whatsapp_inbound_dedupe (
  wamid       TEXT PRIMARY KEY,
  wa_id       TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_conversations (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  wa_id      TEXT,
  session_id TEXT NOT NULL UNIQUE,
  status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'escalated', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_support_conversations_user_id ON public.support_conversations (user_id);

CREATE TABLE IF NOT EXISTS public.support_messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.support_conversations(id) ON DELETE CASCADE,
  sender_type     TEXT NOT NULL CHECK (sender_type IN ('user', 'ai', 'agent')),
  content         TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_support_messages_conv_id ON public.support_messages (conversation_id);

CREATE TABLE IF NOT EXISTS public.notification_deliveries (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_key        TEXT NOT NULL UNIQUE,
  order_id            UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  channel             TEXT NOT NULL CHECK (channel IN ('email', 'whatsapp_session', 'whatsapp_utility')),
  recipient           TEXT NOT NULL,
  template_name       TEXT NOT NULL,
  payload             JSONB NOT NULL DEFAULT '{}'::jsonb,
  status              TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'FAILED', 'SUPPRESSED')),
  attempts            INTEGER NOT NULL DEFAULT 0,
  next_attempt_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  provider_message_id TEXT,
  last_error          TEXT,
  sent_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_pending
  ON public.notification_deliveries (next_attempt_at ASC)
  WHERE status = 'PENDING';
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_order_id
  ON public.notification_deliveries (order_id);

CREATE TABLE IF NOT EXISTS public.email_suppressions (
  email      TEXT PRIMARY KEY,
  reason     TEXT NOT NULL,
  raw_event  JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  email      TEXT PRIMARY KEY,
  source     TEXT NOT NULL DEFAULT 'footer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  title             TEXT NOT NULL,
  excerpt           TEXT NOT NULL,
  content           TEXT NOT NULL,
  category          TEXT NOT NULL DEFAULT 'Textile Guide',
  cover_image_url   TEXT,
  author_name       TEXT NOT NULL DEFAULT 'Fabriclicious Cutting Studio',
  read_time_minutes INTEGER NOT NULL DEFAULT 6,
  is_published      BOOLEAN NOT NULL DEFAULT false,
  published_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Fix Advisor Unindexed Foreign Keys on Existing Mithila Tables
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories (parent_id);
CREATE INDEX IF NOT EXISTS idx_pending_emails_order_id ON public.pending_emails (order_id);
CREATE INDEX IF NOT EXISTS idx_product_collections_collection_id ON public.product_collections (collection_id);
CREATE INDEX IF NOT EXISTS idx_products_subcategory_id ON public.products (subcategory_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_granted_by ON public.user_roles (granted_by);

-- 10. RLS Enablement, Explicit REVOKE ALL & Non-Overlapping InitPlan Policies
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'fabric_bolts',
    'inventory_reservations',
    'cut_slips',
    'swatch_credit_wallets',
    'swatch_credit_ledger',
    'swatch_credit_vouchers',
    'fx_rates',
    'fx_quotes',
    'fy_invoice_counters',
    'refund_jobs',
    'refund_dlq',
    'whatsapp_sessions',
    'whatsapp_inbound_dedupe',
    'support_conversations',
    'support_messages',
    'notification_deliveries',
    'email_suppressions',
    'newsletter_subscribers',
    'blog_posts'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated;', t);
  END LOOP;
END $$;

REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;

-- Selective least-privilege grants
GRANT SELECT ON TABLE public.fabric_bolts TO anon, authenticated;
GRANT SELECT ON TABLE public.fx_rates TO anon, authenticated;
GRANT SELECT ON TABLE public.blog_posts TO anon, authenticated;
GRANT SELECT ON TABLE public.swatch_credit_wallets, public.swatch_credit_ledger TO authenticated;
GRANT SELECT ON TABLE public.cut_slips TO authenticated;
GRANT SELECT ON TABLE public.user_roles TO authenticated;
GRANT SELECT, INSERT ON TABLE public.support_conversations, public.support_messages TO authenticated;

-- Public & Customer RLS Policies (All auth.uid() & is_admin() wrapped in scalar InitPlan subqueries)
DROP POLICY IF EXISTS "Public read active and remnant bolts" ON public.fabric_bolts;
CREATE POLICY "Public read active and remnant bolts" ON public.fabric_bolts
  FOR SELECT TO anon, authenticated
  USING (
    (channel_pool = 'B2C_OPEN_BOLT' AND status = 'ACTIVE') OR
    (channel_pool = 'B2C_REMNANT' AND status = 'REMNANT_LISTED') OR
    (SELECT public.is_admin())
  );

DROP POLICY IF EXISTS "Public read fx rates" ON public.fx_rates;
CREATE POLICY "Public read fx rates" ON public.fx_rates
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read published blog posts" ON public.blog_posts;
CREATE POLICY "Public read published blog posts" ON public.blog_posts
  FOR SELECT TO anon, authenticated
  USING (
    (is_published = true AND (published_at IS NULL OR published_at <= now())) OR
    (SELECT public.is_admin())
  );

DROP POLICY IF EXISTS "Users read own roles" ON public.user_roles;
CREATE POLICY "Users read own roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Users read own swatch wallet" ON public.swatch_credit_wallets;
CREATE POLICY "Users read own swatch wallet" ON public.swatch_credit_wallets
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Users read own swatch ledger" ON public.swatch_credit_ledger;
CREATE POLICY "Users read own swatch ledger" ON public.swatch_credit_ledger
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Users read own cut slips" ON public.cut_slips;
CREATE POLICY "Users read own cut slips" ON public.cut_slips
  FOR SELECT TO authenticated
  USING (
    order_id IN (SELECT o.id FROM public.orders o WHERE o.user_id = (SELECT auth.uid())) OR
    (SELECT public.is_admin())
  );

DROP POLICY IF EXISTS "Users read own support conversations" ON public.support_conversations;
CREATE POLICY "Users read own support conversations" ON public.support_conversations
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Users insert own support conversations" ON public.support_conversations;
CREATE POLICY "Users insert own support conversations" ON public.support_conversations
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users read own support messages" ON public.support_messages;
CREATE POLICY "Users read own support messages" ON public.support_messages
  FOR SELECT TO authenticated
  USING (
    conversation_id IN (
      SELECT sc.id FROM public.support_conversations sc WHERE sc.user_id = (SELECT auth.uid())
    ) OR (SELECT public.is_admin())
  );

DROP POLICY IF EXISTS "Users insert own support messages" ON public.support_messages;
CREATE POLICY "Users insert own support messages" ON public.support_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    conversation_id IN (
      SELECT sc.id FROM public.support_conversations sc WHERE sc.user_id = (SELECT auth.uid())
    )
  );

-- Eliminate overlapping FOR ALL multiple_permissive_policies on existing tables
DROP POLICY IF EXISTS "Admins read all profiles" ON public.profiles;

DROP POLICY IF EXISTS "Admin write categories" ON public.categories;
CREATE POLICY "Admin insert categories" ON public.categories FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin update categories" ON public.categories FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin delete categories" ON public.categories FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can manage collections" ON public.collections;
CREATE POLICY "Admin insert collections" ON public.collections FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin update collections" ON public.collections FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin delete collections" ON public.collections FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can manage product collections" ON public.product_collections;
CREATE POLICY "Admin insert product_collections" ON public.product_collections FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin update product_collections" ON public.product_collections FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin delete product_collections" ON public.product_collections FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admin write products" ON public.products;
DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT TO anon, authenticated USING ((status = 'active'::public.product_status) OR (SELECT public.is_admin()));
CREATE POLICY "Admin insert products" ON public.products FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin update products" ON public.products FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin delete products" ON public.products FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admin write variants" ON public.product_variants;
CREATE POLICY "Admin insert variants" ON public.product_variants FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin update variants" ON public.product_variants FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin delete variants" ON public.product_variants FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admin manage site content" ON public.site_content;
CREATE POLICY "Admin insert site_content" ON public.site_content FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin update site_content" ON public.site_content FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin delete site_content" ON public.site_content FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admin manage settings" ON public.store_settings;
CREATE POLICY "Admin insert settings" ON public.store_settings FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin update settings" ON public.store_settings FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admin delete settings" ON public.store_settings FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

-- 11. Hardened Atomic Concurrency RPCs (Pinned search_path, Service-Role Only)
CREATE OR REPLACE FUNCTION public.next_rule46_invoice_number(p_fy_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_seq INTEGER;
  v_num TEXT;
BEGIN
  INSERT INTO public.fy_invoice_counters (fy_code, last_seq)
  VALUES (p_fy_code, 1)
  ON CONFLICT (fy_code) DO UPDATE
    SET last_seq = public.fy_invoice_counters.last_seq + 1
  RETURNING last_seq INTO v_seq;

  v_num := 'FL/' || p_fy_code || '/' || LPAD(v_seq::TEXT, 5, '0');
  IF char_length(v_num) > 16 THEN
    RAISE EXCEPTION 'RULE46_INVOICE_EXCEEDS_16_CHARS:%', v_num;
  END IF;
  RETURN v_num;
END;
$$;

REVOKE ALL ON FUNCTION public.next_rule46_invoice_number(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.next_rule46_invoice_number(TEXT) TO service_role;

CREATE OR REPLACE FUNCTION public.reserve_b2c_cart_bolts(
  p_order_id UUID,
  p_user_id UUID,
  p_items JSONB,
  p_swatch_credit_paise BIGINT DEFAULT 0,
  p_voucher_code TEXT DEFAULT NULL,
  p_customer_email TEXT DEFAULT NULL,
  p_ttl_minutes INTEGER DEFAULT 15
)
RETURNS TABLE(
  product_id UUID,
  bolt_id UUID,
  roll_code TEXT,
  dye_lot TEXT,
  length_dm INTEGER,
  is_remnant BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_item RECORD;
  v_bolt RECORD;
  v_total_cut_dm INTEGER := 0;
  v_expires_at TIMESTAMPTZ := now() + make_interval(mins => p_ttl_minutes);
  v_wallet_bal BIGINT;
  v_voucher RECORD;
BEGIN
  -- Step A: Canonical sort by product_id ASC + bolt_id ASC prevents multi-item 40P01 deadlocks
  FOR v_item IN
    SELECT
      (elem->>'product_id')::UUID AS p_id,
      NULLIF(elem->>'bolt_id', '')::UUID AS target_bolt_id,
      (elem->>'length_dm')::INTEGER AS req_dm,
      COALESCE((elem->>'is_remnant')::BOOLEAN, false) AS remnant_flag
    FROM jsonb_array_elements(p_items) AS elem
    ORDER BY (elem->>'product_id')::UUID ASC, COALESCE(elem->>'bolt_id', '') ASC
  LOOP
    -- Acquire transaction-scoped advisory lock per product_id in canonical order
    -- Eliminates PostgreSQL READ COMMITTED EvalPlanQual (EPQ) false-OOS anomalies!
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_item.p_id::TEXT, 0));

    -- Expire stale holds inline
    UPDATE public.inventory_reservations
    SET status = 'EXPIRED'
    WHERE product_id = v_item.p_id AND status = 'HELD' AND expires_at <= now();

    IF v_item.remnant_flag THEN
      IF v_item.target_bolt_id IS NULL THEN
        RAISE EXCEPTION 'REMNANT_REQUIRES_BOLT_ID:%', v_item.p_id;
      END IF;

      SELECT b.id, b.roll_code, b.dye_lot, b.remaining_dm
      INTO v_bolt
      FROM public.fabric_bolts b
      WHERE b.id = v_item.target_bolt_id
        AND b.product_id = v_item.p_id
        AND b.channel_pool = 'B2C_REMNANT'
        AND b.status = 'REMNANT_LISTED'
        AND b.remaining_dm = v_item.req_dm
        AND NOT EXISTS (
          SELECT 1 FROM public.inventory_reservations r
          WHERE r.bolt_id = b.id AND r.status = 'HELD' AND r.expires_at > now()
        )
      FOR UPDATE OF b;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'REMNANT_ALREADY_RESERVED:%', v_item.target_bolt_id;
      END IF;
    ELSE
      IF v_item.req_dm < 5 OR v_item.req_dm > 199 THEN
        RAISE EXCEPTION 'B2C_CUT_OUTSIDE_5_TO_199_DM:%', v_item.req_dm;
      END IF;

      SELECT b.id, b.roll_code, b.dye_lot,
             (b.remaining_dm - COALESCE(r.held_dm, 0)) AS avail_dm
      INTO v_bolt
      FROM public.fabric_bolts b
      LEFT JOIN (
        SELECT ir.bolt_id, SUM(ir.length_dm) AS held_dm
        FROM public.inventory_reservations ir
        WHERE ir.product_id = v_item.p_id AND ir.status = 'HELD' AND ir.expires_at > now()
        GROUP BY ir.bolt_id
      ) r ON r.bolt_id = b.id
      WHERE b.product_id = v_item.p_id
        AND b.channel_pool = 'B2C_OPEN_BOLT'
        AND b.status = 'ACTIVE'
        AND (b.remaining_dm - COALESCE(r.held_dm, 0)) >= v_item.req_dm
      ORDER BY (b.remaining_dm - COALESCE(r.held_dm, 0)) ASC, b.id ASC
      LIMIT 1
      FOR UPDATE OF b;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'INSUFFICIENT_CONTINUOUS_BOLT:%', v_item.p_id;
      END IF;
    END IF;

    v_total_cut_dm := v_total_cut_dm + v_item.req_dm;

    INSERT INTO public.inventory_reservations (
      order_id, product_id, bolt_id, length_dm, is_remnant, status, expires_at
    ) VALUES (
      p_order_id, v_item.p_id, v_bolt.id, v_item.req_dm, v_item.remnant_flag, 'HELD', v_expires_at
    );

    product_id := v_item.p_id;
    bolt_id    := v_bolt.id;
    roll_code  := v_bolt.roll_code;
    dye_lot    := v_bolt.dye_lot;
    length_dm  := v_item.req_dm;
    is_remnant := v_item.remnant_flag;
    RETURN NEXT;
  END LOOP;

  -- Step B: Atomic Swatch Credit Hold (Requires >= 20 dm = 2.0m cut yardage)
  IF p_swatch_credit_paise > 0 THEN
    IF v_total_cut_dm < 20 THEN
      RAISE EXCEPTION 'SWATCH_CREDIT_REQUIRES_MIN_20_DM';
    END IF;

    IF p_voucher_code IS NOT NULL AND btrim(p_voucher_code) <> '' THEN
      SELECT * INTO v_voucher
      FROM public.swatch_credit_vouchers
      WHERE code = upper(btrim(p_voucher_code))
        AND (status = 'ACTIVE' OR (status = 'HELD' AND held_until <= now()))
        AND expires_at > now()
      FOR UPDATE;

      IF NOT FOUND OR v_voucher.amount_paise < p_swatch_credit_paise THEN
        RAISE EXCEPTION 'INVALID_OR_REDEEMED_SWATCH_VOUCHER';
      END IF;

      IF p_customer_email IS NOT NULL AND lower(v_voucher.customer_email) <> lower(btrim(p_customer_email)) THEN
        RAISE EXCEPTION 'SWATCH_VOUCHER_EMAIL_MISMATCH';
      END IF;

      UPDATE public.swatch_credit_vouchers
      SET status = 'HELD',
          held_until = v_expires_at,
          redeemed_order_id = p_order_id
      WHERE code = v_voucher.code;
    ELSIF p_user_id IS NOT NULL THEN
      SELECT balance_paise INTO v_wallet_bal
      FROM public.swatch_credit_wallets
      WHERE user_id = p_user_id
      FOR UPDATE;

      IF NOT FOUND OR v_wallet_bal < p_swatch_credit_paise THEN
        RAISE EXCEPTION 'INSUFFICIENT_SWATCH_WALLET_BALANCE';
      END IF;

      UPDATE public.swatch_credit_wallets
      SET balance_paise = balance_paise - p_swatch_credit_paise,
          held_paise    = held_paise + p_swatch_credit_paise,
          updated_at    = now()
      WHERE user_id = p_user_id;

      INSERT INTO public.swatch_credit_ledger (user_id, order_id, entry_type, amount_paise, idempotency_key)
      VALUES (p_user_id, p_order_id, 'HOLD', p_swatch_credit_paise, 'hold:' || p_order_id::TEXT);
    ELSE
      RAISE EXCEPTION 'SWATCH_CREDIT_REQUIRES_WALLET_OR_VOUCHER';
    END IF;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_b2c_cart_bolts(UUID, UUID, JSONB, BIGINT, TEXT, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_b2c_cart_bolts(UUID, UUID, JSONB, BIGINT, TEXT, TEXT, INTEGER) TO service_role;

CREATE OR REPLACE FUNCTION public.commit_reserved_bolts(
  p_order_id UUID,
  p_razorpay_payment_id TEXT,
  p_fy_code TEXT DEFAULT '26-27'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order RECORD;
  v_res RECORD;
  v_bolt RECORD;
  v_new_rem INTEGER;
  v_invoice_no TEXT;
  v_affected_products UUID[] := ARRAY[]::UUID[];
  v_swatch_earned_paise BIGINT := 0;
  v_voucher_code TEXT;
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND:%', p_order_id;
  END IF;

  IF v_order.is_paid = true THEN
    RETURN jsonb_build_object(
      'already_committed', true,
      'invoice_number', v_order.invoice_number,
      'affected_product_ids', v_affected_products
    );
  END IF;

  -- Lock and deduct each held reservation in canonical bolt_id ASC order
  FOR v_res IN
    SELECT * FROM public.inventory_reservations
    WHERE order_id = p_order_id AND status IN ('HELD', 'EXPIRED')
    ORDER BY bolt_id ASC
    FOR UPDATE
  LOOP
    SELECT * INTO v_bolt
    FROM public.fabric_bolts
    WHERE id = v_res.bolt_id
    FOR UPDATE;

    IF v_bolt.remaining_dm < v_res.length_dm THEN
      RAISE EXCEPTION 'LATE_AUTHORIZATION_BOLT_DEPLETED:%', v_res.bolt_id;
    END IF;

    v_new_rem := v_bolt.remaining_dm - v_res.length_dm;

    UPDATE public.fabric_bolts
    SET remaining_dm = v_new_rem,
        status = CASE
          WHEN v_new_rem = 0 THEN 'DEPLETED'
          WHEN v_new_rem < 8 THEN 'REMNANT_LISTED'
          ELSE 'ACTIVE'
        END,
        channel_pool = CASE
          WHEN v_new_rem > 0 AND v_new_rem < 8 THEN 'B2C_REMNANT'
          ELSE channel_pool
        END,
        sell_as_whole_piece_only = CASE
          WHEN v_new_rem > 0 AND v_new_rem < 8 THEN true
          ELSE sell_as_whole_piece_only
        END,
        updated_at = now()
    WHERE id = v_bolt.id;

    UPDATE public.inventory_reservations
    SET status = 'COMMITTED'
    WHERE id = v_res.id;

    UPDATE public.order_items
    SET bolt_id = v_bolt.id,
        roll_code = v_bolt.roll_code,
        dye_lot = v_bolt.dye_lot,
        status = 'fulfilled'
    WHERE order_id = p_order_id AND product_id = v_res.product_id AND is_swatch = false;

    INSERT INTO public.cut_slips (order_id, bolt_id, roll_code, dye_lot, length_dm, status)
    VALUES (p_order_id, v_bolt.id, v_bolt.roll_code, v_bolt.dye_lot, v_res.length_dm, 'PENDING_CUT');

    v_affected_products := array_append(v_affected_products, v_res.product_id);
  END LOOP;

  -- Commit held Swatch Credit (Wallet or Guest Voucher)
  IF COALESCE(v_order.swatch_credit_paise, 0) > 0 THEN
    UPDATE public.swatch_credit_vouchers
    SET status = 'REDEEMED'
    WHERE redeemed_order_id = p_order_id AND status = 'HELD';

    IF v_order.user_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.swatch_credit_ledger
      WHERE order_id = p_order_id AND entry_type = 'HOLD'
    ) THEN
      UPDATE public.swatch_credit_wallets
      SET held_paise = GREATEST(0, held_paise - v_order.swatch_credit_paise),
          updated_at = now()
      WHERE user_id = v_order.user_id;

      INSERT INTO public.swatch_credit_ledger (user_id, order_id, entry_type, amount_paise, idempotency_key)
      VALUES (v_order.user_id, p_order_id, 'REDEEM', v_order.swatch_credit_paise, 'redeem:' || p_order_id::TEXT)
      ON CONFLICT (idempotency_key) DO NOTHING;
    END IF;
  END IF;

  -- Mint 100% Swatch Credit whenever order contains swatches
  SELECT COALESCE(SUM(line_total_paise), 0) INTO v_swatch_earned_paise
  FROM public.order_items
  WHERE order_id = p_order_id AND is_swatch = true;

  IF v_swatch_earned_paise > 0 THEN
    IF v_order.user_id IS NOT NULL THEN
      INSERT INTO public.swatch_credit_wallets (user_id, balance_paise, held_paise)
      VALUES (v_order.user_id, v_swatch_earned_paise, 0)
      ON CONFLICT (user_id) DO UPDATE
        SET balance_paise = public.swatch_credit_wallets.balance_paise + EXCLUDED.balance_paise,
            updated_at = now();

      INSERT INTO public.swatch_credit_ledger (user_id, order_id, entry_type, amount_paise, idempotency_key)
      VALUES (v_order.user_id, p_order_id, 'EARN', v_swatch_earned_paise, 'earn:' || p_order_id::TEXT)
      ON CONFLICT (idempotency_key) DO NOTHING;
    END IF;

    v_voucher_code := 'SW-' || upper(substr(replace(p_order_id::TEXT, '-', ''), 1, 8));
    INSERT INTO public.swatch_credit_vouchers (code, customer_email, source_order_id, amount_paise, status)
    VALUES (
      v_voucher_code,
      COALESCE(v_order.customer_email, 'patron@fabriclicious.com'),
      p_order_id,
      v_swatch_earned_paise,
      'ACTIVE'
    )
    ON CONFLICT (code) DO NOTHING;
  END IF;

  v_invoice_no := COALESCE(v_order.invoice_number, public.next_rule46_invoice_number(p_fy_code));

  UPDATE public.orders
  SET status = 'paid'::public.order_status,
      is_paid = true,
      razorpay_payment_id = p_razorpay_payment_id,
      invoice_number = v_invoice_no
  WHERE id = p_order_id;

  -- Enqueue durable transactional email outbox entry
  IF v_order.customer_email IS NOT NULL THEN
    INSERT INTO public.notification_deliveries (
      business_key, order_id, channel, recipient, template_name, payload
    ) VALUES (
      'order-confirmed/' || p_order_id::TEXT,
      p_order_id,
      'email',
      v_order.customer_email,
      'OrderConfirmationEmail',
      jsonb_build_object(
        'order_id', p_order_id,
        'order_number', COALESCE(v_order.order_number, v_invoice_no),
        'invoice_number', v_invoice_no,
        'customer_name', COALESCE(v_order.customer_name, 'Valued Maker'),
        'swatch_voucher_code', v_voucher_code
      )
    )
    ON CONFLICT (business_key) DO NOTHING;
  END IF;

  RETURN jsonb_build_object(
    'already_committed', false,
    'invoice_number', v_invoice_no,
    'swatch_voucher_code', v_voucher_code,
    'affected_product_ids', v_affected_products
  );
END;
$$;

REVOKE ALL ON FUNCTION public.commit_reserved_bolts(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.commit_reserved_bolts(UUID, TEXT, TEXT) TO service_role;

CREATE OR REPLACE FUNCTION public.release_reserved_bolts(p_order_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order RECORD;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND OR v_order.is_paid = true THEN
    RETURN;
  END IF;

  UPDATE public.inventory_reservations
  SET status = 'RELEASED'
  WHERE order_id = p_order_id AND status = 'HELD';

  UPDATE public.swatch_credit_vouchers
  SET status = 'ACTIVE', held_until = NULL, redeemed_order_id = NULL
  WHERE redeemed_order_id = p_order_id AND status = 'HELD';

  IF v_order.user_id IS NOT NULL AND COALESCE(v_order.swatch_credit_paise, 0) > 0 AND EXISTS (
    SELECT 1 FROM public.swatch_credit_ledger WHERE order_id = p_order_id AND entry_type = 'HOLD'
  ) AND NOT EXISTS (
    SELECT 1 FROM public.swatch_credit_ledger WHERE order_id = p_order_id AND entry_type = 'RELEASE'
  ) THEN
    UPDATE public.swatch_credit_wallets
    SET balance_paise = balance_paise + v_order.swatch_credit_paise,
        held_paise = GREATEST(0, held_paise - v_order.swatch_credit_paise),
        updated_at = now()
    WHERE user_id = v_order.user_id;

    INSERT INTO public.swatch_credit_ledger (user_id, order_id, entry_type, amount_paise, idempotency_key)
    VALUES (v_order.user_id, p_order_id, 'RELEASE', v_order.swatch_credit_paise, 'release:' || p_order_id::TEXT)
    ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.release_reserved_bolts(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_reserved_bolts(UUID) TO service_role;

-- Harden rls_auto_enable execute permissions if present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'rls_auto_enable') THEN
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;';
  END IF;
END $$;
