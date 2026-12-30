-- ============================================================================
-- Migration 0053: Seed 11th Primary Category ('fleece') Active Product & Open Bolt
-- Ensures all 11 dedicated /category/[slug] pages carry live stocked single-bolt runs
-- ============================================================================

DO $$
DECLARE
  v_cat_fleece UUID;
  v_prod_id UUID;
  v_var_id UUID;
BEGIN
  SELECT id INTO v_cat_fleece FROM public.categories WHERE slug = 'fleece' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_fleece, 'fleece', 'boiled-pure-merino-wool-fleece-charcoal',
    'Boiled Pure Merino Wool Fleece — Charcoal Heather',
    'Controlled-felted pure merino wool knit engineered in Ludhiana for lofty winter warmth without heavy lining bulk. Clean-shearing non-fraying cut edges make it ideal for unlined cocoon coats, chore overcoats, and winter gilets.',
    'Controlled-Felted Boiled Knit', 390, true, 'active'::public.product_status,
    '60 in / 152 cm (146 cm usable)', 152, 146, '1.5–2.0% steam relaxation', '6% Natural Knit Recovery',
    'Ludhiana Woolen Cluster, Punjab, India', 'natural_animal',
    '[{"fiber":"Merino Wool","percent":100}]'::jsonb, 'Fully Opaque (Coating Weight)',
    'Dry clean only; steam press lightly over wool press cloth without dragging iron',
    '60061000', 'Charcoal & Slate', 198000, 5.00,
    '/cat_fleece.jpg', '/cat_fleece.jpg', '/cat_fleece.jpg',
    ARRAY['Unlined cocoon coats', 'Chore overcoats', 'Structured winter gilets'], true
  )
  ON CONFLICT (slug) DO UPDATE
    SET price_paise = EXCLUDED.price_paise,
        status = 'active'::public.product_status,
        category_slug = EXCLUDED.category_slug,
        compliance_gate_passed = true
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-FLC-390-CHR', 'Charcoal Heather', 1980.00, 18, ARRAY['/cat_fleece.jpg'], 590)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-FLC-2601A', 'DL-2612-CHR1', 'B2C_OPEN_BOLT', 200, 180, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
