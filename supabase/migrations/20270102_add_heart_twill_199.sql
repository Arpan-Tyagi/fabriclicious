-- ============================================================================
-- Migration: Add Heart Print Cotton Twill — Pink & Crimson (₹199/m)
-- Includes 3 lifestyle use-case shots: Women's Shirt, Men's Camp-Collar Shirt, Bedding.
-- ============================================================================

DO $$
DECLARE
  v_twill UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_twill FROM public.categories WHERE slug = 'twill' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_twill,
    'twill',
    'heart-print-cotton-twill-pink-crimson',
    'Heart Print Cotton Twill — Bubblegum Pink & Crimson',
    'Midweight 100% cotton twill printed with scattered crimson-red hearts over a soft bubblegum-pink ground. Crisp diagonal twill weave holds clean shape for tailored button-down shirts, camp-collar resort shirts, fitted bedsheets and pillow shams, and playful loungewear sets. Individual heart motifs measure roughly 1.2–2.2 cm across against the 1–32 cm scale ruler.',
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
    'Pink & Crimson Heart',
    19900,
    5.00,
    '/images/products/heart-print-cotton-twill-pink-crimson/scale-ruler.webp',
    '/images/products/heart-print-cotton-twill-pink-crimson/macro-weave.webp',
    '/images/products/heart-print-cotton-twill-pink-crimson/soft-drape.webp',
    ARRAY['Button-down shirts', 'Camp-collar resort shirts', 'Bedsheets & pillow shams', 'Loungewear sets'],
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
    'FAB-TWL-185-HPC',
    'Bubblegum Pink & Crimson',
    199.00,
    30,
    ARRAY[
      '/images/products/heart-print-cotton-twill-pink-crimson/scale-ruler.webp',
      '/images/products/heart-print-cotton-twill-pink-crimson/macro-weave.webp',
      '/images/products/heart-print-cotton-twill-pink-crimson/soft-drape.webp',
      '/images/products/heart-print-cotton-twill-pink-crimson/use-apparel.webp',
      '/images/products/heart-print-cotton-twill-pink-crimson/use-shirt.webp',
      '/images/products/heart-print-cotton-twill-pink-crimson/use-bedding.webp'
    ],
    210
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2612A', 'DL-2612-HPC1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
