-- ============================================================================
-- Migration: Add 4 verified storefront fabrics:
--   1. Olive Gingham Check Cotton Canvas — Moss & Chartreuse (₹189/m, cotton)
--   2. Line-Art Figure Print Cotton Twill — Indigo & Ivory (₹199/m, twill)
--   3. Sunflower Print Cotton Canvas — Charcoal & Ochre (₹189/m, cotton)
--   4. Botanical Sunburst Print Cotton Twill — Forest & Ivory (₹199/m, twill)
-- ============================================================================

DO $$
DECLARE
  v_cotton UUID;
  v_twill UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_cotton FROM public.categories WHERE slug = 'cotton' LIMIT 1;
  SELECT id INTO v_twill FROM public.categories WHERE slug = 'twill' LIMIT 1;

  -- 1. Olive Gingham Check Cotton Canvas (₹189/m)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cotton,
    'cotton',
    'olive-gingham-check-cotton-canvas',
    'Olive Gingham Check Cotton Canvas — Moss & Chartreuse',
    'Structured yarn-dyed style cotton canvas woven in a tonal moss-olive and chartreuse gingham check. Firm, breathable body suited for fitted bedsheets and pillow shams, belted shirt dresses, chore overshirts, and soft home furnishings. Check squares measure roughly 3.0–3.5 cm against the 1–32 cm scale ruler. Note: listed 220 GSM and 112 cm / 108 cm usable width are reference specs — confirm exact roll values on the mill sheet upon dispatch.',
    'Heavy Plain Cotton Canvas Weave',
    220,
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
    '52095190',
    'Moss & Chartreuse Check',
    18900,
    5.00,
    '/images/products/olive-gingham-check-cotton-canvas/scale-ruler.webp',
    '/images/products/olive-gingham-check-cotton-canvas/macro-weave.webp',
    '/images/products/olive-gingham-check-cotton-canvas/soft-drape.webp',
    ARRAY['Bedsheets & pillow shams', 'Belted shirt dresses', 'Chore overshirts', 'Tote bags & aprons'],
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
    'FAB-CNV-220-OGC',
    'Moss Olive & Chartreuse',
    189.00,
    30,
    ARRAY[
      '/images/products/olive-gingham-check-cotton-canvas/scale-ruler.webp',
      '/images/products/olive-gingham-check-cotton-canvas/macro-weave.webp',
      '/images/products/olive-gingham-check-cotton-canvas/soft-drape.webp',
      '/images/products/olive-gingham-check-cotton-canvas/use-bedding.webp',
      '/images/products/olive-gingham-check-cotton-canvas/use-dress.webp',
      '/images/products/olive-gingham-check-cotton-canvas/use-shirt.webp'
    ],
    245
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-CNV-2608A', 'DL-2612-OGC1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 2. Line-Art Figure Print Cotton Twill — Indigo & Ivory (₹199/m)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_twill,
    'twill',
    'indigo-line-art-cotton-twill-ivory',
    'Line-Art Figure Print Cotton Twill — Indigo & Ivory',
    'Midweight 100% cotton twill featuring an expressive ivory figurative line-drawing print over a deep indigo ground. Crisp diagonal twill weave gives clean structure for camp-collar resort shirts, tailored co-ord suits and wide-leg trousers, and structured midi dresses. Editorial line-art motif calibrated against the 1–32 cm scale ruler.',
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
    'Indigo & Ivory',
    19900,
    5.00,
    '/images/products/indigo-line-art-cotton-twill-ivory/scale-ruler.webp',
    '/images/products/indigo-line-art-cotton-twill-ivory/macro-weave.webp',
    '/images/products/indigo-line-art-cotton-twill-ivory/soft-drape.webp',
    ARRAY['Camp-collar shirts', 'Tailored co-ord suits', 'Structured midi dresses', 'Statement trousers'],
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
    'FAB-TWL-185-ILA',
    'Deep Indigo & Warm Ivory',
    199.00,
    30,
    ARRAY[
      '/images/products/indigo-line-art-cotton-twill-ivory/scale-ruler.webp',
      '/images/products/indigo-line-art-cotton-twill-ivory/macro-weave.webp',
      '/images/products/indigo-line-art-cotton-twill-ivory/soft-drape.webp',
      '/images/products/indigo-line-art-cotton-twill-ivory/use-shirt.webp',
      '/images/products/indigo-line-art-cotton-twill-ivory/use-suit.webp',
      '/images/products/indigo-line-art-cotton-twill-ivory/use-dress.webp'
    ],
    210
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2609A', 'DL-2612-ILA1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 3. Sunflower Print Cotton Canvas — Charcoal & Ochre (₹189/m)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cotton,
    'cotton',
    'sunflower-print-cotton-canvas-charcoal-ochre',
    'Sunflower Print Cotton Canvas — Charcoal & Ochre',
    'Structured 100% cotton canvas printed with golden-ochre sunflowers, espresso-brown centres, and muted sage leaves over a deep charcoal ground. Crisp opaque body well suited for A-line side-slit midi skirts, piped cushion covers, statement camp-collar shirts, and structured totes. Large sunflower heads measure roughly 3.5–4.5 cm across against the 1–32 cm scale ruler. Note: listed 220 GSM and 112 cm / 108 cm usable width are reference specs — confirm exact roll values on the mill sheet upon dispatch.',
    'Heavy Plain Cotton Canvas Weave',
    220,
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
    '52095190',
    'Charcoal & Sunflower Ochre',
    18900,
    5.00,
    '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/scale-ruler.webp',
    '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/macro-weave.webp',
    '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/soft-drape.webp',
    ARRAY['A-line midi skirts', 'Cushion covers & furnishings', 'Camp-collar shirts', 'Structured tote bags'],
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
    'FAB-CNV-220-SFC',
    'Charcoal, Ochre & Sage',
    189.00,
    30,
    ARRAY[
      '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/scale-ruler.webp',
      '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/macro-weave.webp',
      '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/soft-drape.webp',
      '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/use-dress.webp',
      '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/use-decor.webp',
      '/images/products/sunflower-print-cotton-canvas-charcoal-ochre/use-shirt.webp'
    ],
    245
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-CNV-2610A', 'DL-2612-SFC1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 4. Botanical Sunburst Print Cotton Twill — Forest & Ivory (₹199/m)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_twill,
    'twill',
    'botanical-sunburst-cotton-twill-forest-ivory',
    'Botanical Sunburst Print Cotton Twill — Forest & Ivory',
    'Midweight 100% cotton twill printed with ivory woodcut botanical leaves and radiating sunburst blossoms over a deep forest-green ground. Crisp diagonal twill weave holds shape cleanly for camp-collar resort shirts, square-neck midi dresses, fitted bedsheets and pillow shams, and casual tailoring.',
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
    'Forest Green & Ivory',
    19900,
    5.00,
    '/images/products/botanical-sunburst-cotton-twill-forest-ivory/scale-ruler.webp',
    '/images/products/botanical-sunburst-cotton-twill-forest-ivory/macro-weave.webp',
    '/images/products/botanical-sunburst-cotton-twill-forest-ivory/soft-drape.webp',
    ARRAY['Camp-collar resort shirts', 'Square-neck midi dresses', 'Bedsheets & pillow shams', 'Casual trousers'],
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
    'FAB-TWL-185-BSF',
    'Deep Forest & Ivory',
    199.00,
    30,
    ARRAY[
      '/images/products/botanical-sunburst-cotton-twill-forest-ivory/scale-ruler.webp',
      '/images/products/botanical-sunburst-cotton-twill-forest-ivory/macro-weave.webp',
      '/images/products/botanical-sunburst-cotton-twill-forest-ivory/soft-drape.webp',
      '/images/products/botanical-sunburst-cotton-twill-forest-ivory/use-shirt.webp',
      '/images/products/botanical-sunburst-cotton-twill-forest-ivory/use-dress.webp',
      '/images/products/botanical-sunburst-cotton-twill-forest-ivory/use-bedding.webp'
    ],
    210
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2611A', 'DL-2612-BSF1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
