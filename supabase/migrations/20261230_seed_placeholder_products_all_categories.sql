-- ============================================================================
-- Migration 0054: Seed 22 Placeholder Products Across All 11 Primary Categories
-- Brings every primary /category/[slug] page to 3-4 stocked single-bolt cloths.
-- Total active catalog: 13 existing + 22 placeholder = 35 products.
-- All entries strictly satisfy composition == 100%, usable_width_cm <= total_width_cm,
-- non-GI honest labeling, and integer minor units / decimeters.
-- ============================================================================

DO $$
DECLARE
  v_cat UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  -- 1. LINEN (2 new -> 4 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'linen' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'linen', 'heavy-canvas-flax-linen-slate',
    'Heavy Canvas Flax Linen — Slate Ash',
    'Dense 280 GSM plain-weave flax canvas suitable for structured utility jackets, studio aprons, and relaxed pleated trousers. Pre-softened lightly for comfortable break-in.',
    'Balanced 1/1 Heavy Plain Weave', 280, false, 'active'::public.product_status,
    '58 in / 147 cm (141 cm usable)', 147, 141, '3.0–4.0% cold wash', '0% Rigid Woven',
    'Spun from European Flax, woven in Karnataka, India', 'natural_plant',
    '[{"fiber":"Flax Linen","percent":100}]'::jsonb, 'Fully Opaque',
    'Cold gentle wash; line dry in shade; steam press on reverse',
    '53091110', 'Charcoal & Slate', 139000, 5.00,
    '/cat_linen.jpg', '/cat_linen.jpg', '/cat_linen.jpg',
    ARRAY['Chore jackets', 'Wide-leg trousers', 'Structured totes'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-LIN-280-SLT', 'Slate Ash', 1390.00, 22, ARRAY['/cat_linen.jpg'], 410)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-LIN-2602A', 'DL-2612-SLT1', 'B2C_OPEN_BOLT', 240, 220, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'linen', 'slub-herringbone-linen-sand',
    'Slub Herringbone Linen — Warm Sand',
    'Fine diagonal herringbone weave in breathable pure flax. Crisp handfeel suited for summer kurtas, tailored camp-collar shirts, and warm-weather suiting.',
    '2/2 Fine Herringbone Weave', 195, false, 'active'::public.product_status,
    '58 in / 147 cm (142 cm usable)', 147, 142, '2.5–3.5% cold wash', '0% Rigid Woven',
    'Spun from European Flax, woven in Tamil Nadu, India', 'natural_plant',
    '[{"fiber":"Flax Linen","percent":100}]'::jsonb, 'Opaque',
    'Gentle cold wash; hang damp to minimize creasing',
    '53091110', 'Oatmeal & Sand', 124000, 5.00,
    '/cat_linen.jpg', '/cat_linen.jpg', '/cat_linen.jpg',
    ARRAY['Summer kurtas', 'Camp-collar shirts', 'Soft blazers'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-LIN-195-SND', 'Warm Sand', 1240.00, 20, ARRAY['/cat_linen.jpg'], 285)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-LIN-2603A', 'DL-2612-SND1', 'B2C_OPEN_BOLT', 220, 200, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 2. COTTON (2 new -> 4 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'cotton' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'cotton', 'classic-oxford-cotton-chambray-sky',
    'Classic Oxford Cotton — Pale Chambray',
    'Basket-weave long-staple cotton shirting with soft matte handfeel. Breathable, durable, and easy to press for button-down shirts and everyday dresses.',
    '2/1 Basket Oxford Weave', 160, false, 'active'::public.product_status,
    '58 in / 147 cm (143 cm usable)', 147, 143, '2.0–3.0% cold wash', '0% Rigid Woven',
    'Ichalkaranji, Maharashtra, India', 'natural_plant',
    '[{"fiber":"Combed Cotton","percent":100}]'::jsonb, 'Opaque',
    'Machine wash cold gentle; warm steam iron',
    '52082290', 'Chambray & Blue', 68000, 5.00,
    '/cat_cotton.jpg', '/cat_cotton.jpg', '/cat_cotton.jpg',
    ARRAY['Button-down shirts', 'Shirt dresses', 'Boxy overshirts'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-COT-160-SKY', 'Pale Chambray', 680.00, 26, ARRAY['/cat_cotton.jpg'], 235)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-COT-2602A', 'DL-2612-SKY1', 'B2C_OPEN_BOLT', 300, 260, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'cotton', 'fine-cotton-cambric-sage',
    'Fine Cotton Cambric — Muted Sage',
    'Tightly woven lightweight cambric with a smooth, crisp finish. Holds clean gathers and sharp pleats for summer blouses, tunics, and breathable linings.',
    '1/1 Plain Cambric Weave', 115, false, 'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)', 112, 108, '2.5–3.5% cold wash', '0% Rigid Woven',
    'Ahmedabad, Gujarat, India', 'natural_plant',
    '[{"fiber":"Combed Cotton","percent":100}]'::jsonb, 'Semi-Opaque',
    'Gentle cold wash; dry in shade to preserve tone',
    '52081190', 'Botanical Green', 54000, 5.00,
    '/cat_cotton.jpg', '/cat_cotton.jpg', '/cat_cotton.jpg',
    ARRAY['Summer blouses', 'Gathered tunics', 'Garment linings'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-COT-115-SAG', 'Muted Sage', 540.00, 24, ARRAY['/cat_cotton.jpg'], 130)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-COT-2603A', 'DL-2612-SAG1', 'B2C_OPEN_BOLT', 280, 240, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 3. VISCOSE (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'viscose' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'viscose', 'matte-viscose-crepe-terracotta',
    'Matte Viscose Crepe — Baked Terracotta',
    'Pebbled-surface cellulosic crepe with fluid liquid fall and zero synthetic sheen. Cuts smoothly on the bias for wrap dresses, palazzo trousers, and draped blouses.',
    'High-Twist Crepe Weave', 150, false, 'active'::public.product_status,
    '56 in / 142 cm (137 cm usable)', 142, 137, '3.5–4.5% cold wash', '0% Rigid Woven',
    'Surat, Gujarat, India', 'regenerated_cellulosic',
    '[{"fiber":"Viscose Rayon","percent":100}]'::jsonb, 'Opaque',
    'Hand wash cold separately; steam press gently while slightly damp',
    '54082290', 'Terracotta & Rust', 76000, 5.00,
    '/cat_viscose.jpg', '/cat_viscose.jpg', '/cat_viscose.jpg',
    ARRAY['Wrap dresses', 'Palazzo trousers', 'Bias skirts'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-VIS-150-TER', 'Baked Terracotta', 760.00, 20, ARRAY['/cat_viscose.jpg'], 210)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-VIS-2602A', 'DL-2612-TER1', 'B2C_OPEN_BOLT', 240, 200, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'viscose', 'twill-woven-viscose-espresso',
    'Fluid Viscose Twill — Deep Espresso',
    'Supple 2/1 diagonal twill in regenerated wood-pulp viscose with soft luster and clean recovery. Ideal for relaxed suiting trousers, shirts, and midi dresses.',
    '2/1 Fluid Twill Weave', 165, false, 'active'::public.product_status,
    '56 in / 142 cm (138 cm usable)', 142, 138, '3.0–4.0% cold wash', '0% Rigid Woven',
    'Surat, Gujarat, India', 'regenerated_cellulosic',
    '[{"fiber":"Viscose Rayon","percent":100}]'::jsonb, 'Opaque',
    'Dry clean recommended or gentle cold hand wash',
    '54082290', 'Espresso & Brown', 84000, 5.00,
    '/cat_viscose.jpg', '/cat_viscose.jpg', '/cat_viscose.jpg',
    ARRAY['Fluid trousers', 'Evening shirts', 'Midi dresses'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-VIS-165-ESP', 'Deep Espresso', 840.00, 18, ARRAY['/cat_viscose.jpg'], 235)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-VIS-2603A', 'DL-2612-ESP1', 'B2C_OPEN_BOLT', 200, 180, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 4. FLANNEL (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'flannel' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'flannel', 'brushed-cotton-twill-flannel-olive',
    'Brushed Cotton Twill Flannel — Moss Olive',
    'Softly napped midweight cotton twill flannel for crisp autumn overshirts, lined shirt-jackets, and comfortable winter sleepwear.',
    '2/1 Brushed Twill Weave', 225, false, 'active'::public.product_status,
    '58 in / 147 cm (142 cm usable)', 147, 142, '2.5–3.5% cold wash', '0% Rigid Woven',
    'Panipat, Haryana, India', 'natural_plant',
    '[{"fiber":"Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Cold gentle wash; line dry; press lightly on reverse',
    '52093290', 'Botanical Green', 82000, 5.00,
    '/cat_flannel.jpg', '/cat_flannel.jpg', '/cat_flannel.jpg',
    ARRAY['Overshirts', 'Lined shirt-jackets', 'Loungewear trousers'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-FLN-225-OLV', 'Moss Olive', 820.00, 19, ARRAY['/cat_flannel.jpg'], 330)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-FLN-2602A', 'DL-2612-OLV1', 'B2C_OPEN_BOLT', 220, 190, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'flannel', 'fine-yarn-dyed-flannel-navy',
    'Fine Yarn-Dyed Flannel — Midnight Navy',
    'Soft single-face brushed cotton flannel dyed in the yarn before weaving for deep, even shade retention across winter shirting and dresses.',
    'Balanced 1/1 Brushed Plain Weave', 190, false, 'active'::public.product_status,
    '58 in / 147 cm (143 cm usable)', 147, 143, '2.0–3.0% cold wash', '0% Rigid Woven',
    'Bhilwara, Rajasthan, India', 'natural_plant',
    '[{"fiber":"Cotton","percent":100}]'::jsonb, 'Opaque',
    'Machine wash cold with mild detergent; line dry',
    '52084290', 'Chambray & Blue', 78000, 5.00,
    '/cat_flannel.jpg', '/cat_flannel.jpg', '/cat_flannel.jpg',
    ARRAY['Winter shirts', 'Pinafore dresses', 'Lightweight scarves'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-FLN-190-NVY', 'Midnight Navy', 780.00, 21, ARRAY['/cat_flannel.jpg'], 280)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-FLN-2603A', 'DL-2612-NVY1', 'B2C_OPEN_BOLT', 240, 210, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 5. CORDUROY (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'corduroy' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'corduroy', 'fine-14-wale-cotton-corduroy-sage',
    'Fine 14-Wale Cotton Corduroy — Forest Sage',
    'Narrow-rib 14-wale cut-pile cotton corduroy that tailors smoothly into pleated skirts, structured shirts, and lightweight transitional jackets.',
    '14-Wale Cut-Pile Corduroy', 260, false, 'active'::public.product_status,
    '58 in / 147 cm (141 cm usable)', 147, 141, '2.0–3.0% cold wash', '0% Rigid Woven',
    'Karur, Tamil Nadu, India', 'natural_plant',
    '[{"fiber":"Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Wash inside out cold; avoid wringing; steam lightly from reverse',
    '58012210', 'Botanical Green', 98000, 5.00,
    '/cat_corduroy.jpg', '/cat_corduroy.jpg', '/cat_corduroy.jpg',
    ARRAY['A-line skirts', 'Corduroy shirts', 'Cropped jackets'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-CRD-260-SAG', 'Forest Sage', 980.00, 17, ARRAY['/cat_corduroy.jpg'], 380)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-CRD-2602A', 'DL-2612-CSAG', 'B2C_OPEN_BOLT', 200, 170, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'corduroy', 'pinwale-21-cotton-corduroy-camel',
    'Pinwale 21-Wale Cotton Corduroy — Warm Camel',
    'Ultra-fine 21-wale pinwale cotton cord with soft velvety touch and fluid fold. Works well for children’s garments, tailored shirts, and soft trousers.',
    '21-Wale Pinwale Cut-Pile', 215, false, 'active'::public.product_status,
    '58 in / 147 cm (142 cm usable)', 147, 142, '2.0–3.0% cold wash', '0% Rigid Woven',
    'Karur, Tamil Nadu, India', 'natural_plant',
    '[{"fiber":"Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Cold gentle wash inside out; line dry in shade',
    '58012210', 'Oatmeal & Sand', 92000, 5.00,
    '/cat_corduroy.jpg', '/cat_corduroy.jpg', '/cat_corduroy.jpg',
    ARRAY['Tailored shirts', 'Pinafore dresses', 'Lightweight trousers'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-CRD-215-CML', 'Warm Camel', 920.00, 19, ARRAY['/cat_corduroy.jpg'], 315)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-CRD-2603A', 'DL-2612-CML1', 'B2C_OPEN_BOLT', 220, 190, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 6. TWILL (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'twill' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'twill', 'steep-cotton-gabardine-twill-khaki',
    'Steep Cotton Gabardine Twill — Stone Khaki',
    'Tightly packed 60-degree diagonal twill with natural water-shedding density and crisp crease holding. Tailored for trench coats and structured trousers.',
    '2/2 Steep Gabardine Twill', 295, false, 'active'::public.product_status,
    '58 in / 147 cm (143 cm usable)', 147, 143, '1.5–2.5% cold wash', '0% Rigid Woven',
    'Ahmedabad, Gujarat, India', 'natural_plant',
    '[{"fiber":"Combed Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Dry clean or cold gentle wash; press warm on reverse',
    '52093290', 'Oatmeal & Sand', 96000, 5.00,
    '/cat_twill.jpg', '/cat_twill.jpg', '/cat_twill.jpg',
    ARRAY['Trench coats', 'Field jackets', 'Structured trousers'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-TWL-295-KHK', 'Stone Khaki', 960.00, 22, ARRAY['/cat_twill.jpg'], 430)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2602A', 'DL-2612-KHK1', 'B2C_OPEN_BOLT', 240, 220, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'twill', 'brushed-workwear-cotton-twill-indigo',
    'Workwear Cotton Twill — Raw Indigo',
    'Heavy 315 GSM 3/1 cotton twill finished with a soft peached face for durable chore coats, cargo trousers, and utility overshirts.',
    '3/1 Heavy Workwear Twill', 315, false, 'active'::public.product_status,
    '58 in / 147 cm (142 cm usable)', 147, 142, '2.0–3.0% cold wash', '0% Rigid Woven',
    'Coimbatore, Tamil Nadu, India', 'natural_plant',
    '[{"fiber":"Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Wash separately cold; line dry in shade',
    '52093290', 'Chambray & Blue', 89000, 5.00,
    '/cat_twill.jpg', '/cat_twill.jpg', '/cat_twill.jpg',
    ARRAY['Chore coats', 'Carpenter trousers', 'Work aprons'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-TWL-315-IND', 'Raw Indigo', 890.00, 20, ARRAY['/cat_twill.jpg'], 460)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWL-2603A', 'DL-2612-IND1', 'B2C_OPEN_BOLT', 220, 200, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 7. SUEDE (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'suede' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'suede', 'matte-microfiber-suede-cognac',
    'Matte Microfiber Apparel Suede — Cognac Brown (Synthetic)',
    'Velvety brushed microfiber suede with slight 2-way mechanical ease and clean non-fray edges. Well suited for structured jackets, pencil skirts, and trims.',
    'Brushed Warp-Knit Microsuede', 320, false, 'active'::public.product_status,
    '58 in / 147 cm (142 cm usable)', 147, 142, '<1.0%', '4% Slight Crosswise Ease',
    'Surat, Gujarat, India', 'synthetic',
    '[{"fiber":"Polyester Microfiber","percent":94},{"fiber":"Elastane","percent":6}]'::jsonb, 'Fully Opaque',
    'Spot clean with damp cloth or dry clean; never iron directly on nap',
    '60053700', 'Espresso & Brown', 105000, 5.00,
    '/cat_suede.jpg', '/cat_suede.jpg', '/cat_suede.jpg',
    ARRAY['Moto jackets', 'A-line skirts', 'Garment piping'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-SUE-320-COG', 'Cognac Brown', 1050.00, 18, ARRAY['/cat_suede.jpg'], 470)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-SUE-2602A', 'DL-2612-COG1', 'B2C_OPEN_BOLT', 200, 180, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'suede', 'soft-drape-scuba-suede-charcoal',
    'Soft Drape Microsuede — Deep Charcoal (Synthetic)',
    'Smooth matte-finished microfiber suede engineered for clean seam bonding, drapeable wrap coats, and minimalist winter trousers.',
    'Fine Brushed Microsuede', 290, false, 'active'::public.product_status,
    '58 in / 147 cm (143 cm usable)', 147, 143, '<1.0%', '5% Slight Crosswise Ease',
    'Surat, Gujarat, India', 'synthetic',
    '[{"fiber":"Polyester Microfiber","percent":92},{"fiber":"Elastane","percent":8}]'::jsonb, 'Fully Opaque',
    'Dry clean recommended; steam lightly from reverse side',
    '60053700', 'Charcoal & Slate', 99000, 5.00,
    '/cat_suede.jpg', '/cat_suede.jpg', '/cat_suede.jpg',
    ARRAY['Wrap coats', 'Tailored vests', 'Minimalist skirts'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-SUE-290-CHR', 'Deep Charcoal', 990.00, 16, ARRAY['/cat_suede.jpg'], 425)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-SUE-2603A', 'DL-2612-SCHR', 'B2C_OPEN_BOLT', 180, 160, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 8. VELVET (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'velvet' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'velvet', 'pure-cotton-velvet-burgundy',
    'Dense Pure Cotton Velvet — Deep Wine',
    'Rich short-pile pure cotton velvet with deep matte sheen and structured tailoring body. Cut all pattern pieces with the nap running in one direction.',
    'Straight-Pile Cotton Velvet', 345, false, 'active'::public.product_status,
    '54 in / 137 cm (132 cm usable)', 137, 132, '1.5–2.0% steam', '0% Rigid Woven',
    'Ludhiana, Punjab, India', 'natural_plant',
    '[{"fiber":"Pure Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Dry clean only; steam from reverse side without crushing pile',
    '58012600', 'Terracotta & Rust', 165000, 5.00,
    '/cat_velvet.jpg', '/cat_velvet.jpg', '/cat_velvet.jpg',
    ARRAY['Evening blazers', 'Structured lehengas', 'Cushion covers'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-VLV-345-WNE', 'Deep Wine', 1650.00, 15, ARRAY['/cat_velvet.jpg'], 470)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-VLV-2602A', 'DL-2612-WNE1', 'B2C_OPEN_BOLT', 180, 150, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'velvet', 'fluid-viscose-velvet-midnight',
    'Fluid Viscose Silk-Blend Velvet — Midnight Ink',
    'Luminous pile velvet combining a smooth silk-viscose face with a breathable woven ground for liquid fall across evening gowns and draped kurtas.',
    'Cut-Pile Viscose Blend Velvet', 240, false, 'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)', 112, 108, '1.5–2.0% steam', '0% Rigid Woven',
    'Surat, Gujarat, India', 'regenerated_cellulosic',
    '[{"fiber":"Viscose Rayon","percent":82},{"fiber":"Mulberry Silk","percent":18}]'::jsonb, 'Fully Opaque',
    'Dry clean only; hang on padded hangers',
    '58019090', 'Chambray & Blue', 189000, 5.00,
    '/cat_velvet.jpg', '/cat_velvet.jpg', '/cat_velvet.jpg',
    ARRAY['Evening gowns', 'Draped kurtas', 'Festive dupattas'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-VLV-240-MDN', 'Midnight Ink', 1890.00, 14, ARRAY['/cat_velvet.jpg'], 270)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-VLV-2603A', 'DL-2612-MDN1', 'B2C_OPEN_BOLT', 160, 140, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 9. WOOL (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'wool' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'wool', 'worsted-merino-twill-navy',
    'Worsted Merino Twill Suiting — Classic Navy',
    'Smooth combed worsted merino wool twill with crisp crease recovery and year-round breathability for tailored suits, trousers, and pencil skirts.',
    '2/2 Worsted Merino Twill', 270, false, 'active'::public.product_status,
    '59 in / 150 cm (145 cm usable)', 150, 145, '1.0–1.5% steam', '0% Natural Recovery',
    'Amritsar, Punjab, India', 'natural_animal',
    '[{"fiber":"Merino Wool","percent":100}]'::jsonb, 'Fully Opaque',
    'Dry clean only; air between wears; steam press through cloth',
    '51121190', 'Chambray & Blue', 235000, 5.00,
    '/cat_wool.jpg', '/cat_wool.jpg', '/cat_wool.jpg',
    ARRAY['Tailored suits', 'Pleated trousers', 'Pencil skirts'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-WOL-270-NVY', 'Classic Navy', 2350.00, 15, ARRAY['/cat_wool.jpg'], 405)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-WOL-2602A', 'DL-2612-WNVY', 'B2C_OPEN_BOLT', 180, 150, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'wool', 'double-faced-wool-melton-camel',
    'Double-Faced Wool Melton — Warm Camel',
    'Heavyweight tightly fulled pure wool coating with wind-resistant structure and clean pressed edges for winter overcoats and tailored peacoats.',
    'Tightly Fulled Melton Weave', 440, false, 'active'::public.product_status,
    '59 in / 150 cm (145 cm usable)', 150, 145, '1.0–1.5% steam', '0% Rigid Woven',
    'Ludhiana, Punjab, India', 'natural_animal',
    '[{"fiber":"Pure Virgin Wool","percent":100}]'::jsonb, 'Fully Opaque (Coating Weight)',
    'Dry clean only; brush gently with soft garment brush',
    '51112000', 'Oatmeal & Sand', 265000, 5.00,
    '/cat_wool.jpg', '/cat_wool.jpg', '/cat_wool.jpg',
    ARRAY['Winter overcoats', 'Peacoats', 'Structured capes'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-WOL-440-CML', 'Warm Camel', 2650.00, 12, ARRAY['/cat_wool.jpg'], 660)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-WOL-2603A', 'DL-2612-WCML', 'B2C_OPEN_BOLT', 160, 120, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 10. FLEECE (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'fleece' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'fleece', 'boiled-merino-fleece-oatmeal',
    'Boiled Pure Merino Wool Fleece — Warm Oatmeal',
    'Lofty controlled-felted pure merino wool knit with non-fraying edges for unlined winter cardigans, cocoon coats, and insulating gilets.',
    'Controlled-Felted Boiled Knit', 385, false, 'active'::public.product_status,
    '60 in / 152 cm (146 cm usable)', 152, 146, '1.5–2.0% steam', '6% Natural Knit Recovery',
    'Ludhiana Woolen Cluster, Punjab, India', 'natural_animal',
    '[{"fiber":"Merino Wool","percent":100}]'::jsonb, 'Fully Opaque',
    'Dry clean only; steam lightly through press cloth',
    '60061000', 'Oatmeal & Sand', 194000, 5.00,
    '/cat_fleece.jpg', '/cat_fleece.jpg', '/cat_fleece.jpg',
    ARRAY['Unlined cardigans', 'Cocoon coats', 'Winter vests'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-FLC-385-OAT', 'Warm Oatmeal', 1940.00, 16, ARRAY['/cat_fleece.jpg'], 580)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-FLC-2602A', 'DL-2612-FOAT', 'B2C_OPEN_BOLT', 180, 160, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'fleece', 'anti-pill-brushed-microfleece-pine',
    'Brushed Polar Microfleece — Deep Pine (Synthetic)',
    'Lightweight breathable brushed knit fleece with anti-pill finish for zip pullovers, jacket linings, and cold-weather travel blankets.',
    'Double-Brushed Polar Knit', 280, false, 'active'::public.product_status,
    '60 in / 152 cm (146 cm usable)', 152, 146, '<1.0%', '12% Crosswise Knit Stretch',
    'Ludhiana, Punjab, India', 'synthetic',
    '[{"fiber":"Recycled Polyester","percent":100}]'::jsonb, 'Fully Opaque',
    'Machine wash cold gentle; air dry; do not iron',
    '60012200', 'Botanical Green', 69000, 5.00,
    '/cat_fleece.jpg', '/cat_fleece.jpg', '/cat_fleece.jpg',
    ARRAY['Zip pullovers', 'Jacket linings', 'Travel throws'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-FLC-280-PIN', 'Deep Pine', 690.00, 24, ARRAY['/cat_fleece.jpg'], 425)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-FLC-2603A', 'DL-2612-FPIN', 'B2C_OPEN_BOLT', 260, 240, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- 11. TWEED (2 new -> 3 total)
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'tweed' LIMIT 1;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'tweed', 'speckled-nep-wool-tweed-moss',
    'Speckled Nep Pure Wool Tweed — Moss & Oat',
    'Heathered plain-weave pure virgin wool tweed flecked with natural undyed neps. Holds architectural shoulders for blazers, field vests, and pleated skirts.',
    '2/2 Heathered Nep Tweed', 420, false, 'active'::public.product_status,
    '59 in / 150 cm (144 cm usable)', 150, 144, '1.5% steam relaxation', '0% Rigid Woven',
    'Amritsar, Punjab, India', 'natural_animal',
    '[{"fiber":"Pure Virgin Wool","percent":100}]'::jsonb, 'Fully Opaque (Coating Weight)',
    'Dry clean only; air flat after wear',
    '51112000', 'Botanical Green', 228000, 5.00,
    '/cat_tweed.jpg', '/cat_tweed.jpg', '/cat_tweed.jpg',
    ARRAY['Structured blazers', 'Field vests', 'Midi pleated skirts'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-TWD-420-MOS', 'Moss & Oat', 2280.00, 14, ARRAY['/cat_tweed.jpg'], 630)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWD-2602A', 'DL-2612-TMOS', 'B2C_OPEN_BOLT', 180, 140, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat, 'tweed', 'houndstooth-wool-tweed-charcoal',
    'Classic Houndstooth Wool Tweed — Charcoal & Ivory',
    'Crisp monochrome houndstooth check woven in dense pure wool yarn for timeless overcoats, tailored trousers, and structured winter skirts.',
    '2/2 Houndstooth Twill Weave', 395, false, 'active'::public.product_status,
    '59 in / 150 cm (144 cm usable)', 150, 144, '1.5% steam relaxation', '0% Rigid Woven',
    'Amritsar, Punjab, India', 'natural_animal',
    '[{"fiber":"Pure Virgin Wool","percent":100}]'::jsonb, 'Fully Opaque',
    'Dry clean only; press lightly over damp wool cloth',
    '51112000', 'Charcoal & Slate', 242000, 5.00,
    '/cat_tweed.jpg', '/cat_tweed.jpg', '/cat_tweed.jpg',
    ARRAY['Tailored overcoats', 'Cropped jackets', 'Mini & midi skirts'], true
  ) ON CONFLICT (slug) DO UPDATE SET status = 'active'::public.product_status, compliance_gate_passed = true RETURNING id INTO v_prod;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod, 'FAB-TWD-395-HND', 'Charcoal & Ivory', 2420.00, 13, ARRAY['/cat_tweed.jpg'], 590)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-TWD-2603A', 'DL-2612-THND', 'B2C_OPEN_BOLT', 160, 130, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
