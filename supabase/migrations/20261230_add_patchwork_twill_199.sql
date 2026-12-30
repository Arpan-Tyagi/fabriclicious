-- ============================================================================
-- Migration 0055: Add Patchwork Print Cotton Twill — Ochre, Olive & Sky (₹199/m)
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
    'patchwork-print-cotton-twill-ochre-olive-sky',
    'Patchwork Print Cotton Twill — Ochre, Olive & Sky',
    'Midweight printed twill featuring a tiled patchwork motif of marigold checks, olive botanical paisleys, sky-blue medallions, terracotta rust blocks, and fine stripes. Holds crisp structure for relaxed chore jackets, overshirts, statement trousers, and structured tote bags. Repeat width measures approximately 16–18 inches across.',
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
    'Multi-Tone Patchwork',
    19900,
    5.00,
    '/images/products/patchwork-motif-cotton-twill/hero.jpg',
    '/images/products/patchwork-motif-cotton-twill/macro-weave.jpg',
    '/images/products/patchwork-motif-cotton-twill/drape-lookbook.jpg',
    ARRAY['Chore jackets', 'Relaxed overshirts', 'Statement trousers', 'Structured totes'],
    true
  )
  ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    price_paise = EXCLUDED.price_paise,
    hero_image_url = EXCLUDED.hero_image_url,
    macro_weave_url = EXCLUDED.macro_weave_url,
    drape_image_url = EXCLUDED.drape_image_url,
    status = 'active'::public.product_status,
    is_featured = true,
    compliance_gate_passed = true
  RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (
    v_prod,
    'FAB-TWL-185-PTW',
    'Ochre, Olive & Sky',
    199.00,
    30,
    ARRAY[
      '/images/products/patchwork-motif-cotton-twill/hero.jpg',
      '/images/products/patchwork-motif-cotton-twill/drape-lookbook.jpg',
      '/images/products/patchwork-motif-cotton-twill/macro-weave.jpg',
      '/images/products/patchwork-motif-cotton-twill/scale-ruler.jpg'
    ],
    210
  )
  ON CONFLICT (sku) DO UPDATE SET
    price = EXCLUDED.price,
    images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2604A', 'DL-2612-PTW1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
