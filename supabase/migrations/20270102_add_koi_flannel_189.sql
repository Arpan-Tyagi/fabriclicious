-- ============================================================================
-- Migration: Add Koi & Lotus Print Brushed Cotton Flannel (₹189/m)
-- Includes 3 lifestyle use-case shots: Bedding, Overshirt, Co-ord Suit.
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
    'koi-lotus-brushed-cotton-flannel-obsidian',
    'Koi & Lotus Print Brushed Cotton Flannel — Obsidian & Crimson',
    'Softly brushed 100% cotton flannel printed with crimson koi fish, magenta lotus blossoms, plum florets, and olive leaves over a deep obsidian-black ground. Breathable, comfortable handle suited for fitted bedsheets and pillow shams, structured overshirt jackets, and relaxed shirt-and-trouser co-ord sets. Koi motifs measure roughly 5.5–6.5 cm long against the 1–32 cm scale ruler.',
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
    'Obsidian, Crimson & Magenta',
    18900,
    5.00,
    '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/scale-ruler.webp',
    '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/macro-weave.webp',
    '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/soft-drape.webp',
    ARRAY['Bedsheets & pillow shams', 'Overshirt jackets', 'Printed co-ord sets', 'Relaxed loungewear'],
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
    'FAB-FLN-175-KLO',
    'Obsidian, Crimson & Magenta',
    189.00,
    30,
    ARRAY[
      '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/scale-ruler.webp',
      '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/macro-weave.webp',
      '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/soft-drape.webp',
      '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/use-bedding.webp',
      '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/use-shirt.webp',
      '/images/products/koi-lotus-brushed-cotton-flannel-obsidian/use-suit.webp'
    ],
    200
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-FLN-2614A', 'DL-2612-KLO1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
