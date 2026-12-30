-- ============================================================================
-- Migration 0056: Add Floral Print Brushed Cotton Flannel (₹189/m)
-- Strict 4-shot order: Master Scale -> 4x Weave -> Soft Drape -> Fabric-in-Use
-- ============================================================================

DO $$
DECLARE
  v_cat UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'flannel' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat,
    'flannel',
    'floral-print-brushed-cotton-flannel-obsidian-rose',
    'Floral Print Brushed Cotton Flannel — Obsidian, Cornflower & Rose',
    'Softly brushed cotton flannel printed with cornflower blue blossoms, rose-pink clusters, and olive botanical stems over a deep obsidian ground. Breathable, comfortable drape suited for midi dresses, tailored shirts, puff-sleeve blouses, and relaxed loungewear.',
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
    'Multi-Tone Floral',
    18900,
    5.00,
    '/images/products/floral-print-brushed-cotton-flannel/scale-ruler.jpg',
    '/images/products/floral-print-brushed-cotton-flannel/macro-weave.jpg',
    '/images/products/floral-print-brushed-cotton-flannel/soft-drape.jpg',
    ARRAY['Midi dresses', 'Puff-sleeve blouses', 'Relaxed shirts', 'Loungewear'],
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
    'FAB-FLN-175-OBR',
    'Obsidian, Cornflower & Rose',
    189.00,
    30,
    ARRAY[
      '/images/products/floral-print-brushed-cotton-flannel/scale-ruler.jpg',
      '/images/products/floral-print-brushed-cotton-flannel/macro-weave.jpg',
      '/images/products/floral-print-brushed-cotton-flannel/soft-drape.jpg',
      '/images/products/floral-print-brushed-cotton-flannel/fabric-in-use.jpg'
    ],
    195
  )
  ON CONFLICT (sku) DO UPDATE SET
    price = EXCLUDED.price,
    images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-FLN-2604A', 'DL-2612-OBR1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
