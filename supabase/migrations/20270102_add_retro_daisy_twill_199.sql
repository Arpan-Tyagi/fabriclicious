-- ============================================================================
-- Migration: Add Retro Daisy Print Cotton Twill — Tangerine & Olive (₹199/m)
-- Includes two lifestyle use-case shots: Apparel (midi skirt) & Home Decor (cushions)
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
    'retro-daisy-cotton-twill-tangerine-olive',
    'Retro Daisy Print Cotton Twill — Tangerine & Olive',
    'Midweight 100% cotton twill printed with tangerine-orange daisies, citron-yellow mini florets, and charcoal centres over a moss olive ground. Crisp diagonal twill weave holds clean shape for both structured apparel (A-line midi skirts, pinafores, overshirts) and home furnishings (piped cushion covers, light upholstery accents, table runners). Primary daisy motif measures roughly 3.5–4.0 cm across against the 1–32 cm scale ruler.',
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
    'Multi-Tone Floral',
    19900,
    5.00,
    '/images/products/retro-daisy-cotton-twill-tangerine-olive/scale-ruler.webp',
    '/images/products/retro-daisy-cotton-twill-tangerine-olive/macro-weave.webp',
    '/images/products/retro-daisy-cotton-twill-tangerine-olive/soft-drape.webp',
    ARRAY['A-line midi skirts', 'Structured dresses', 'Cushion covers', 'Soft furnishings', 'Chore jackets'],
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
    'FAB-TWL-185-RDO',
    'Tangerine, Olive & Charcoal',
    199.00,
    30,
    ARRAY[
      '/images/products/retro-daisy-cotton-twill-tangerine-olive/scale-ruler.webp',
      '/images/products/retro-daisy-cotton-twill-tangerine-olive/macro-weave.webp',
      '/images/products/retro-daisy-cotton-twill-tangerine-olive/soft-drape.webp',
      '/images/products/retro-daisy-cotton-twill-tangerine-olive/use-apparel.webp',
      '/images/products/retro-daisy-cotton-twill-tangerine-olive/use-decor.webp'
    ],
    210
  )
  ON CONFLICT (sku) DO UPDATE SET
    color = EXCLUDED.color,
    price = EXCLUDED.price,
    images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2605A', 'DL-2612-RDO1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
