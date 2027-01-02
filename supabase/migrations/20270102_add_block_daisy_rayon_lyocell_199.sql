-- ============================================================================
-- Migration: Add Block Daisy Rayon Lyocell (Tencel) Twill — Olive & Ivory (₹199/m)
-- Categorised under Viscose & Cellulosic Drape (Lyocell / Tencel subcategory).
-- Includes 3 lifestyle use-case shots: Bedding, Womenswear Shirt Dress, Menswear Shirt.
-- ============================================================================

DO $$
DECLARE
  v_cat UUID;
  v_subcat UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'viscose' LIMIT 1;
  SELECT id INTO v_subcat FROM public.categories WHERE slug = 'lyocell-tencel' LIMIT 1;

  INSERT INTO public.products (
    category_id, subcategory_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat,
    v_subcat,
    'viscose',
    'block-daisy-rayon-lyocell-twill-olive-ivory',
    'Block Daisy Print Rayon Lyocell Twill — Olive & Ivory',
    'Breathable regenerated cellulosic twill blending viscose rayon and lyocell (Tencel) in a repeating block-print pattern of moss-olive tiles and ivory daisies. Soft, cool, static-free drape with balanced opacity suited for bedding sets and pillow shams, belted midi shirt dresses, and relaxed camp-collar resort shirts. Note: listed 50/50 rayon-lyocell blend ratio and 145 GSM are standard reference specs — confirm exact lot composition on the mill test sheet upon dispatch.',
    'Soft Cellulosic Twill Weave',
    145,
    true,
    'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)',
    112,
    108,
    '3.0–4.0% cold gentle wash',
    '0% Fluid Woven',
    'New Delhi / Partner Mill, India',
    'regenerated_cellulosic',
    '[{"fiber":"Viscose Rayon","percent":50},{"fiber":"Lyocell (Tencel)","percent":50}]'::jsonb,
    'Opaque',
    'Cold gentle wash inside out with mild liquid detergent; line dry in shade; warm steam iron on reverse while slightly damp',
    '55161490',
    'Olive & Ivory',
    19900,
    5.00,
    '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/scale-ruler.webp',
    '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/macro-weave.webp',
    '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/soft-drape.webp',
    ARRAY['Bedsheets & pillow shams', 'Midi shirt dresses', 'Camp-collar resort shirts', 'Co-ord loungewear'],
    true
  )
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    subcategory_id = EXCLUDED.subcategory_id,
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
    'FAB-VSC-145-BDO',
    'Moss Olive & Warm Ivory',
    199.00,
    30,
    ARRAY[
      '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/scale-ruler.webp',
      '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/macro-weave.webp',
      '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/soft-drape.webp',
      '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/use-bedding.webp',
      '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/use-dress.webp',
      '/images/products/block-daisy-rayon-lyocell-twill-olive-ivory/use-shirt.webp'
    ],
    170
  )
  ON CONFLICT (sku) DO UPDATE SET
    color = EXCLUDED.color,
    price = EXCLUDED.price,
    images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-VSC-2606A', 'DL-2612-BDO1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
