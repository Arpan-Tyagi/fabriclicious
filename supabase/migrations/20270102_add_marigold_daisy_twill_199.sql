-- ============================================================================
-- Migration: Add Marigold Daisy Print Cotton Twill — Cerulean Blue (₹199/m)
-- Includes 2 lifestyle use-case shots: Home Decor (cushions) & Bedding (kids bed).
-- ============================================================================

DO $$
DECLARE
  v_cat UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'twill' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat,
    'twill',
    'marigold-daisy-cotton-twill-cerulean-blue',
    'Marigold Daisy Print Cotton Twill — Cerulean Blue',
    'Midweight 100% cotton twill printed with marigold-yellow stemmed daisies, espresso centres, and forest-green leaves over a cerulean blue ground. Crisp diagonal twill weave holds clean shape for home cushion covers, children''s bedsheets and pillowcases, structured tote bags, and casual shirts or dresses. Individual daisy blossoms measure roughly 1.2–1.6 cm across against the 1–32 cm scale ruler.',
    'Balanced Diagonal Twill Weave',
    185,
    true,
    'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)',
    112,
    108,
    '2.0–3.0% cold wash',
    '0% Rigid Woven',
    'New Delhi / Partner Mill, India',
    'natural_plant',
    '[{"fiber":"Cotton","percent":100}]'::jsonb,
    'Opaque',
    'Cold gentle wash separately with mild detergent; dry in shade; warm steam iron on reverse',
    '52085290',
    'Cerulean & Marigold',
    19900,
    5.00,
    '/images/products/marigold-daisy-cotton-twill-cerulean-blue/scale-ruler.webp',
    '/images/products/marigold-daisy-cotton-twill-cerulean-blue/macro-weave.webp',
    '/images/products/marigold-daisy-cotton-twill-cerulean-blue/soft-drape.webp',
    ARRAY['Cushion covers', 'Kids bedding & pillowcases', 'Casual shirts & dresses', 'Structured totes'],
    true
  )
  ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    price_paise = EXCLUDED.price_paise,
    hero_image_url = EXCLUDED.hero_image_url,
    macro_weave_url = EXCLUDED.macro_weave_url,
    drape_image_url = EXCLUDED.drape_image_url,
    best_suited_for = EXCLUDED.best_suited_for,
    status = 'active'::public.product_status,
    is_featured = true,
    compliance_gate_passed = true
  RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (
    v_prod,
    'FAB-TWL-185-MDC',
    'Cerulean Blue & Marigold',
    199.00,
    30,
    ARRAY[
      '/images/products/marigold-daisy-cotton-twill-cerulean-blue/scale-ruler.webp',
      '/images/products/marigold-daisy-cotton-twill-cerulean-blue/macro-weave.webp',
      '/images/products/marigold-daisy-cotton-twill-cerulean-blue/soft-drape.webp',
      '/images/products/marigold-daisy-cotton-twill-cerulean-blue/use-decor.webp',
      '/images/products/marigold-daisy-cotton-twill-cerulean-blue/use-bedding.webp'
    ],
    210
  )
  ON CONFLICT (sku) DO UPDATE SET
    color = EXCLUDED.color,
    price = EXCLUDED.price,
    images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2607A', 'DL-2612-MDC1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
