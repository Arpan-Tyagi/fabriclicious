-- ==============================================================================
-- Migration 0052: Audit Remediation — Advisory Lock Ordering, Active-Hold Guard,
-- Exclusive Wallet-vs-Voucher Swatch Issuance, Pre-Cut Cancellation RPC,
-- Legacy SECURITY DEFINER Lockdown & Orders Index
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);

ALTER TABLE public.webhook_events ADD COLUMN IF NOT EXISTS processed_at TIMESTAMPTZ;
ALTER TABLE public.webhook_events ADD COLUMN IF NOT EXISTS outcome TEXT;

DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can insert own order items" ON public.order_items;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT CASE
    WHEN (SELECT auth.uid()) IS NULL THEN false
    ELSE EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = (SELECT auth.uid())
        AND ur.role = 'admin'::public.user_role
    )
  END;
$$;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

DO $$
BEGIN
  IF to_regprocedure('public.log_payment_intent(uuid)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.log_payment_intent(uuid) SET search_path = ''''';
    EXECUTE 'REVOKE ALL ON FUNCTION public.log_payment_intent(uuid) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.log_payment_intent(uuid) TO service_role';
  END IF;

  IF to_regprocedure('public.request_order_cancellation(uuid)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.request_order_cancellation(uuid) SET search_path = ''''';
    EXECUTE 'REVOKE ALL ON FUNCTION public.request_order_cancellation(uuid) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.request_order_cancellation(uuid) TO service_role';
  END IF;

  IF to_regprocedure('public.deduct_inventory_for_order(uuid)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.deduct_inventory_for_order(uuid) SET search_path = ''''';
    EXECUTE 'REVOKE ALL ON FUNCTION public.deduct_inventory_for_order(uuid) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.deduct_inventory_for_order(uuid) TO service_role';
  END IF;

  IF to_regprocedure('public.allocate_continuous_fabric_cut(uuid,numeric)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.allocate_continuous_fabric_cut(uuid,numeric) SET search_path = ''''';
    EXECUTE 'REVOKE ALL ON FUNCTION public.allocate_continuous_fabric_cut(uuid,numeric) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.allocate_continuous_fabric_cut(uuid) TO service_role';
  END IF;
END $$;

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
  v_other_active_holds_dm INTEGER := 0;
  v_new_rem INTEGER;
  v_invoice_no TEXT;
  v_affected_products UUID[] := ARRAY[]::UUID[];
  v_swatch_earned_paise BIGINT := 0;
  v_voucher_code TEXT := NULL;
  v_voucher_updated INTEGER := 0;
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

  FOR v_res IN
    SELECT * FROM public.inventory_reservations
    WHERE order_id = p_order_id AND status IN ('HELD', 'EXPIRED')
    ORDER BY product_id ASC, bolt_id ASC
    FOR UPDATE
  LOOP
    PERFORM pg_advisory_xact_lock(hashtextextended(v_res.product_id::TEXT, 0));

    SELECT * INTO v_bolt
    FROM public.fabric_bolts
    WHERE id = v_res.bolt_id
    FOR UPDATE;

    SELECT COALESCE(SUM(ir.length_dm), 0) INTO v_other_active_holds_dm
    FROM public.inventory_reservations ir
    WHERE ir.bolt_id = v_bolt.id
      AND ir.order_id <> p_order_id
      AND ir.status = 'HELD'
      AND ir.expires_at > now();

    IF (v_bolt.remaining_dm - v_other_active_holds_dm) < v_res.length_dm THEN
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
        dye_lot = v_bolt.dye_lot
    WHERE id = (
      SELECT oi.id
      FROM public.order_items oi
      WHERE oi.order_id = p_order_id
        AND oi.product_id = v_res.product_id
        AND oi.is_swatch = false
        AND oi.bolt_id IS NULL
      ORDER BY oi.id ASC
      LIMIT 1
    );

    INSERT INTO public.cut_slips (order_id, bolt_id, roll_code, dye_lot, length_dm, status)
    VALUES (p_order_id, v_bolt.id, v_bolt.roll_code, v_bolt.dye_lot, v_res.length_dm, 'PENDING_CUT');

    v_affected_products := array_append(v_affected_products, v_res.product_id);
  END LOOP;

  IF COALESCE(v_order.swatch_credit_paise, 0) > 0 THEN
    IF v_order.user_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.swatch_credit_ledger
      WHERE order_id = p_order_id AND entry_type = 'HOLD'
    ) THEN
      IF EXISTS (
        SELECT 1 FROM public.swatch_credit_ledger
        WHERE order_id = p_order_id AND entry_type = 'RELEASE'
      ) THEN
        RAISE EXCEPTION 'LATE_AUTHORIZATION_SWATCH_WALLET_RELEASED:%', p_order_id;
      END IF;

      UPDATE public.swatch_credit_wallets
      SET held_paise = GREATEST(0, held_paise - v_order.swatch_credit_paise),
          updated_at = now()
      WHERE user_id = v_order.user_id;

      INSERT INTO public.swatch_credit_ledger (user_id, order_id, entry_type, amount_paise, idempotency_key)
      VALUES (v_order.user_id, p_order_id, 'REDEEM', v_order.swatch_credit_paise, 'redeem:' || p_order_id::TEXT)
      ON CONFLICT (idempotency_key) DO NOTHING;
    ELSE
      UPDATE public.swatch_credit_vouchers
      SET status = 'REDEEMED'
      WHERE redeemed_order_id = p_order_id AND status = 'HELD';

      GET DIAGNOSTICS v_voucher_updated = ROW_COUNT;
      IF v_voucher_updated = 0 THEN
        RAISE EXCEPTION 'LATE_AUTHORIZATION_SWATCH_VOUCHER_EXPIRED:%', p_order_id;
      END IF;
    END IF;
  END IF;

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
    ELSE
      v_voucher_code := 'SW-' || upper(substr(replace(p_order_id::TEXT, '-', ''), 1, 12));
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
  END IF;

  v_invoice_no := COALESCE(v_order.invoice_number, public.next_rule46_invoice_number(p_fy_code));

  UPDATE public.orders
  SET status = 'paid'::public.order_status,
      is_paid = true,
      razorpay_payment_id = p_razorpay_payment_id,
      invoice_number = v_invoice_no
  WHERE id = p_order_id;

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

CREATE OR REPLACE FUNCTION public.cancel_order_before_cut(
  p_order_id UUID,
  p_actor_user_id UUID,
  p_is_admin BOOLEAN DEFAULT false
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order RECORD;
  v_slip RECORD;
  v_bolt RECORD;
  v_restored_dm INTEGER;
  v_affected_products UUID[] := ARRAY[]::UUID[];
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND:%', p_order_id;
  END IF;

  IF NOT p_is_admin AND (v_order.user_id IS NULL OR v_order.user_id <> p_actor_user_id) THEN
    RAISE EXCEPTION 'UNAUTHORIZED_ORDER_ACCESS:%', p_order_id;
  END IF;

  IF v_order.status::TEXT = 'cancelled' THEN
    RETURN jsonb_build_object('cancelled', true, 'already_cancelled', true);
  END IF;

  IF v_order.status::TEXT IN ('cut_in_progress', 'dispatched', 'delivered', 'shipped')
     OR EXISTS (
       SELECT 1 FROM public.cut_slips
       WHERE order_id = p_order_id AND status <> 'PENDING_CUT'
     ) THEN
    RAISE EXCEPTION 'CUT_BOUNDARY_CROSSED:Order has already entered physical cutting or dispatch.';
  END IF;

  IF v_order.is_paid = false THEN
    PERFORM public.release_reserved_bolts(p_order_id);
  ELSE
    FOR v_slip IN
      SELECT * FROM public.cut_slips
      WHERE order_id = p_order_id AND status = 'PENDING_CUT'
      ORDER BY bolt_id ASC
      FOR UPDATE
    LOOP
      SELECT * INTO v_bolt
      FROM public.fabric_bolts
      WHERE id = v_slip.bolt_id
      FOR UPDATE;

      v_restored_dm := v_bolt.remaining_dm + v_slip.length_dm;

      UPDATE public.fabric_bolts
      SET remaining_dm = v_restored_dm,
          status = CASE WHEN v_restored_dm >= 8 THEN 'ACTIVE' ELSE 'REMNANT_LISTED' END,
          channel_pool = CASE WHEN v_restored_dm >= 8 THEN 'B2C_OPEN_BOLT' ELSE 'B2C_REMNANT' END,
          sell_as_whole_piece_only = CASE WHEN v_restored_dm >= 8 THEN false ELSE true END,
          updated_at = now()
      WHERE id = v_bolt.id;

      UPDATE public.cut_slips
      SET status = 'CANCELLED'
      WHERE id = v_slip.id;

      v_affected_products := array_append(v_affected_products, v_bolt.product_id);
    END LOOP;

    IF COALESCE(v_order.swatch_credit_paise, 0) > 0 THEN
      IF v_order.user_id IS NOT NULL THEN
        UPDATE public.swatch_credit_wallets
        SET balance_paise = balance_paise + v_order.swatch_credit_paise,
            updated_at = now()
        WHERE user_id = v_order.user_id;

        INSERT INTO public.swatch_credit_ledger (user_id, order_id, entry_type, amount_paise, idempotency_key)
        VALUES (v_order.user_id, p_order_id, 'RELEASE', v_order.swatch_credit_paise, 'cancel-restore:' || p_order_id::TEXT)
        ON CONFLICT (idempotency_key) DO NOTHING;
      ELSE
        UPDATE public.swatch_credit_vouchers
        SET status = 'ACTIVE', redeemed_order_id = NULL, held_until = NULL
        WHERE redeemed_order_id = p_order_id;
      END IF;
    END IF;

    IF v_order.razorpay_payment_id IS NOT NULL
       AND v_order.razorpay_payment_id NOT LIKE 'pay_sim_%'
       AND COALESCE(v_order.payable_minor_units, 0) > 0 THEN
      INSERT INTO public.refund_jobs (
        idempotency_key, order_id, provider_payment_id, amount_minor_units, currency, reason, status
      ) VALUES (
        'cancel-refund:' || p_order_id::TEXT,
        p_order_id,
        v_order.razorpay_payment_id,
        v_order.payable_minor_units,
        COALESCE(v_order.currency, 'INR'),
        'pre_cut_customer_cancellation',
        'PENDING'
      )
      ON CONFLICT (idempotency_key) DO NOTHING;
    END IF;
  END IF;

  UPDATE public.orders
  SET status = 'cancelled'::public.order_status
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'cancelled', true,
    'already_cancelled', false,
    'affected_product_ids', v_affected_products
  );
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_order_before_cut(UUID, UUID, BOOLEAN) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_order_before_cut(UUID, UUID, BOOLEAN) TO service_role;

-- 7. Ensure cut_slips_status_check permits pre-cut cancellation states
ALTER TABLE public.cut_slips DROP CONSTRAINT IF EXISTS cut_slips_status_check;
ALTER TABLE public.cut_slips
  ADD CONSTRAINT cut_slips_status_check
  CHECK (status IN ('PENDING_CUT', 'CUT_IN_PROGRESS', 'PHYSICALLY_CUT', 'CANCELLED', 'CANCELLED_BEFORE_CUT'));

-- 8. Qualified reserve_b2c_cart_bolts (#variable_conflict use_column)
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
#variable_conflict use_column
DECLARE
  v_item RECORD;
  v_bolt RECORD;
  v_total_cut_dm INTEGER := 0;
  v_expires_at TIMESTAMPTZ := now() + make_interval(mins => p_ttl_minutes);
  v_wallet_bal BIGINT;
  v_voucher RECORD;
BEGIN
  FOR v_item IN
    SELECT
      (elem->>'product_id')::UUID AS p_id,
      NULLIF(elem->>'bolt_id', '')::UUID AS target_bolt_id,
      (elem->>'length_dm')::INTEGER AS req_dm,
      COALESCE((elem->>'is_remnant')::BOOLEAN, false) AS remnant_flag
    FROM jsonb_array_elements(p_items) AS elem
    ORDER BY (elem->>'product_id')::UUID ASC, COALESCE(elem->>'bolt_id', '') ASC
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_item.p_id::TEXT, 0));

    UPDATE public.inventory_reservations AS ir
    SET status = 'EXPIRED'
    WHERE ir.product_id = v_item.p_id AND ir.status = 'HELD' AND ir.expires_at <= now();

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

    RETURN QUERY SELECT
      v_item.p_id,
      v_bolt.id,
      v_bolt.roll_code,
      v_bolt.dye_lot,
      v_item.req_dm,
      v_item.remnant_flag;
  END LOOP;

  IF p_swatch_credit_paise > 0 THEN
    IF v_total_cut_dm < 20 THEN
      RAISE EXCEPTION 'SWATCH_CREDIT_REQUIRES_MIN_20_DM';
    END IF;

    IF p_voucher_code IS NOT NULL AND btrim(p_voucher_code) <> '' THEN
      SELECT * INTO v_voucher
      FROM public.swatch_credit_vouchers sv
      WHERE sv.code = upper(btrim(p_voucher_code))
        AND (sv.status = 'ACTIVE' OR (sv.status = 'HELD' AND sv.held_until <= now()))
        AND sv.expires_at > now()
      FOR UPDATE;

      IF NOT FOUND OR v_voucher.amount_paise < p_swatch_credit_paise THEN
        RAISE EXCEPTION 'INVALID_OR_REDEEMED_SWATCH_VOUCHER';
      END IF;

      IF p_customer_email IS NOT NULL AND lower(v_voucher.customer_email) <> lower(btrim(p_customer_email)) THEN
        RAISE EXCEPTION 'SWATCH_VOUCHER_EMAIL_MISMATCH';
      END IF;

      UPDATE public.swatch_credit_vouchers AS sv
      SET status = 'HELD',
          held_until = v_expires_at,
          redeemed_order_id = p_order_id
      WHERE sv.code = v_voucher.code;
    ELSIF p_user_id IS NOT NULL THEN
      SELECT sw.balance_paise INTO v_wallet_bal
      FROM public.swatch_credit_wallets sw
      WHERE sw.user_id = p_user_id
      FOR UPDATE;

      IF NOT FOUND OR v_wallet_bal < p_swatch_credit_paise THEN
        RAISE EXCEPTION 'INSUFFICIENT_SWATCH_WALLET_BALANCE';
      END IF;

      UPDATE public.swatch_credit_wallets AS sw
      SET balance_paise = sw.balance_paise - p_swatch_credit_paise,
          held_paise    = sw.held_paise + p_swatch_credit_paise,
          updated_at    = now()
      WHERE sw.user_id = p_user_id;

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
