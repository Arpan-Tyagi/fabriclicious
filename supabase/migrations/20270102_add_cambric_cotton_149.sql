-- ============================================================================
-- Migration: Add Cobalt Fan-Leaf Print Cotton Cambric — Ivory & Royal Blue (₹149/m)
-- Includes 6 watermark-free images (Scale, Macro, Soft Drape, Shirt, Apparel, Bedding).
-- ============================================================================

DO $$
DECLARE
  v_cotton UUID;
  v_cambric UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_cotton FROM public.categories WHERE slug = 'cotton' LIMIT 1;
  SELECT id INTO v_cambric FROM public.categories WHERE slug = 'cambric' LIMIT 1;

  INSERT INTO public.products (
    category_id, subcategory_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cotton,
    v_cambric,
    'cotton',
    'cobalt-fan-leaf-cotton-cambric-ivory',
    'Cobalt Fan-Leaf Print Cotton Cambric — Ivory & Royal Blue',
    'Crisp, lightweight 100% cotton cambric printed with cobalt-blue fan-leaf motifs and subtle emerald accents over a clean ivory ground. Cool, breathable plain weave ideal for camp-collar resort shirts, tailored button-downs, summer kurtas, and lightweight bedsheets or pillow shams. Individual fan-leaf motifs measure roughly 3.2–3.8 cm against the 1–33 cm scale ruler. Note: listed 105 GSM and 112 cm / 108 cm usable width are reference specs — confirm exact roll values on the mill sheet upon dispatch.',
    'Fine Plain Cotton Cambric Weave',
    105,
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
    'Semi-opaque (light breathable weave)',
    'Cold gentle wash separately with mild detergent; line dry in shade; warm steam iron on reverse',
    '52085290',
    'Ivory & Cobalt Blue',
    14900,
    5.00,
    '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/scale-ruler.webp',
    '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/macro-weave.webp',
    '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/soft-drape.webp',
    ARRAY['Camp-collar resort shirts', 'Tailored button-downs', 'Lightweight bedding & shams', 'Summer kurtas'],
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
    'FAB-CMB-105-CFL',
    'Ivory & Royal Cobalt',
    149.00,
    30,
    ARRAY[
      '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/scale-ruler.webp',
      '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/macro-weave.webp',
      '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/soft-drape.webp',
      '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/use-shirt.webp',
      '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/use-apparel.webp',
      '/images/products/cobalt-fan-leaf-cotton-cambric-ivory/use-bedding.webp'
    ],
    130
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-CMB-2617A', 'DL-2612-CFL1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
