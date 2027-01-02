-- ============================================================================
-- Migration: Add Indigo Paisley Brushed Cotton Flannel — Midnight & Cobalt (₹189/m)
-- Includes 4 unique watermark-free images (Scale, Macro, Soft Drape, Camp-Collar Shirt).
-- ============================================================================

DO $$
DECLARE
  v_flannel UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_flannel FROM public.categories WHERE slug = 'flannel' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_flannel,
    'flannel',
    'indigo-paisley-brushed-cotton-flannel-midnight',
    'Indigo Paisley Brushed Cotton Flannel — Midnight & Cobalt',
    'Softly brushed 100% cotton flannel printed in tonal cobalt-blue paisley motifs and fine botanical florets over a deep midnight-navy ground. Warm, breathable handle suited for camp-collar shirts, relaxed button-downs, kurtas, and comfortable loungewear. Paisley motifs measure roughly 3.0–3.5 cm long against the 1–32 cm scale ruler.',
    'Brushed Plain Flannel Weave',
    175,
    true,
    'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)',
    112,
    108,
    '2.5–3.5% cold wash',
    '0% Rigid Woven',
    'New Delhi / Partner Mill, India',
    'natural_plant',
    '[{"fiber":"Cotton","percent":100}]'::jsonb,
    'Opaque',
    'Cold gentle wash separately with mild detergent; line dry in shade; warm steam iron on reverse',
    '52085290',
    'Midnight & Cobalt Paisley',
    18900,
    5.00,
    '/images/products/indigo-paisley-brushed-cotton-flannel-midnight/scale-ruler.webp',
    '/images/products/indigo-paisley-brushed-cotton-flannel-midnight/macro-weave.webp',
    '/images/products/indigo-paisley-brushed-cotton-flannel-midnight/soft-drape.webp',
    ARRAY['Camp-collar shirts', 'Relaxed button-downs', 'Straight kurtas', 'Loungewear sets'],
    true
  )
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    category_slug = EXCLUDED.category_slug,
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
    'FAB-FLN-175-IPC',
    'Midnight Navy & Cobalt',
    189.00,
    30,
    ARRAY[
      '/images/products/indigo-paisley-brushed-cotton-flannel-midnight/scale-ruler.webp',
      '/images/products/indigo-paisley-brushed-cotton-flannel-midnight/macro-weave.webp',
      '/images/products/indigo-paisley-brushed-cotton-flannel-midnight/soft-drape.webp',
      '/images/products/indigo-paisley-brushed-cotton-flannel-midnight/use-shirt.webp'
    ],
    200
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-FLN-2615A', 'DL-2612-IPC1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
