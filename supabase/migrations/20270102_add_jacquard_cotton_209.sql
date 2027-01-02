-- ============================================================================
-- Migration: Add Emerald Pineapple Border Cotton Jacquard — Cream & Forest (₹209/m)
-- Includes 6 watermark-free images (Scale, Macro, Soft Drape, Shirt, Apparel, Bedding).
-- ============================================================================

DO $$
DECLARE
  v_cotton UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_cotton FROM public.categories WHERE slug = 'cotton' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cotton,
    'cotton',
    'emerald-pineapple-cotton-jacquard-cream',
    'Emerald Pineapple Border Cotton Jacquard — Cream & Forest',
    'Textured yarn-dyed 100% cotton jacquard woven with vertical forest-green bands of geometric chevrons, sawtooth triangles, and pineapple medallions over a warm cream ground. Breathable raised weave gives rich surface dimension for resort camp-collar shirts, crisp tailored button-downs, and textured bedsheets or pillow shams. Border repeat spans roughly 20–22 cm across against the 2–33 cm scale ruler. Note: listed 170 GSM and 112 cm / 108 cm usable width are reference specs — confirm exact roll values on the mill sheet upon dispatch.',
    'Yarn-Dyed Cotton Jacquard Weave',
    170,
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
    '52084990',
    'Cream & Forest Green',
    20900,
    5.00,
    '/images/products/emerald-pineapple-cotton-jacquard-cream/scale-ruler.webp',
    '/images/products/emerald-pineapple-cotton-jacquard-cream/macro-weave.webp',
    '/images/products/emerald-pineapple-cotton-jacquard-cream/soft-drape.webp',
    ARRAY['Camp-collar resort shirts', 'Tailored button-downs', 'Bedsheets & pillow shams', 'Table runners & soft decor'],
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
    'FAB-JCQ-170-EPF',
    'Warm Cream & Forest Green',
    209.00,
    30,
    ARRAY[
      '/images/products/emerald-pineapple-cotton-jacquard-cream/scale-ruler.webp',
      '/images/products/emerald-pineapple-cotton-jacquard-cream/macro-weave.webp',
      '/images/products/emerald-pineapple-cotton-jacquard-cream/soft-drape.webp',
      '/images/products/emerald-pineapple-cotton-jacquard-cream/use-shirt.webp',
      '/images/products/emerald-pineapple-cotton-jacquard-cream/use-apparel.webp',
      '/images/products/emerald-pineapple-cotton-jacquard-cream/use-bedding.webp'
    ],
    195
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-JCQ-2618A', 'DL-2612-EPF1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
