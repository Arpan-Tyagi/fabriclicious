-- ============================================================================
-- Migration: Add Blush Sunflower Print Linen-Cotton Blend (₹199/m)
-- Activates Linen (1) top-level category (linen-blends subcategory).
-- ============================================================================

DO $$
DECLARE
  v_linen UUID;
  v_subcat UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_linen FROM public.categories WHERE slug = 'linen' LIMIT 1;
  SELECT id INTO v_subcat FROM public.categories WHERE slug = 'linen-blends' LIMIT 1;

  INSERT INTO public.products (
    category_id, subcategory_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_linen,
    v_subcat,
    'linen',
    'blush-sunflower-linen-cotton-blend',
    'Botanical Sunflower Print Linen-Cotton Blend — Blush & Ochre',
    'Airy, slub-textured linen-cotton blend printed with golden-ochre sunflowers, sky-blue blossoms, dusty-pink lilies, and sage leaves over a pale blush-pink ground. Breathable warm-climate weave suited for camp-collar resort shirts, tailored button-downs, summer dresses, and soft bedsheets or pillow shams. Primary sunflower motifs measure roughly 5.5–6.0 cm across against the 2–33 cm scale ruler. Note: listed 55% Flax Linen / 45% Cotton blend, 155 GSM, and 112 cm / 108 cm usable width are reference specs — confirm exact lot composition on the mill sheet upon dispatch.',
    'Plain Slub Linen-Cotton Weave',
    155,
    true,
    'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)',
    112,
    108,
    '3.0–4.0% cold gentle wash',
    '0% Rigid Woven',
    'New Delhi / Partner Mill, India',
    'natural_plant',
    '[{"fiber":"Flax Linen","percent":55},{"fiber":"Cotton","percent":45}]'::jsonb,
    'Opaque',
    'Cold gentle wash separately with mild detergent; line dry in shade; warm steam iron on reverse while slightly damp',
    '53092990',
    'Blush, Ochre & Cornflower',
    19900,
    5.00,
    '/images/products/blush-sunflower-linen-cotton-blend/scale-ruler.webp',
    '/images/products/blush-sunflower-linen-cotton-blend/macro-weave.webp',
    '/images/products/blush-sunflower-linen-cotton-blend/soft-drape.webp',
    ARRAY['Camp-collar resort shirts', 'Tailored button-downs', 'Bedsheets & pillow shams', 'Summer dresses'],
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
    'FAB-LIN-155-BSF',
    'Blush Pink, Ochre & Blue',
    199.00,
    30,
    ARRAY[
      '/images/products/blush-sunflower-linen-cotton-blend/scale-ruler.webp',
      '/images/products/blush-sunflower-linen-cotton-blend/macro-weave.webp',
      '/images/products/blush-sunflower-linen-cotton-blend/soft-drape.webp',
      '/images/products/blush-sunflower-linen-cotton-blend/use-shirt.webp',
      '/images/products/blush-sunflower-linen-cotton-blend/use-apparel.webp',
      '/images/products/blush-sunflower-linen-cotton-blend/use-bedding.webp'
    ],
    180
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-LIN-2619A', 'DL-2612-BSF2', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
