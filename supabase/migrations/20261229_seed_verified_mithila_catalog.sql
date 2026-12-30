-- ============================================================================
-- Migration 0051: Seed Live FX Rates, 12 Verified Mithila Natural/Cellulosic/
-- Specialty SKUs, Variants, Multi-Bolt B2C_OPEN_BOLT Inventory & B2C_REMNANT Cuts
-- Zero False GI Claims (No "English Harris Tweed", No "Zero Synthetics" Lies)
-- ============================================================================

-- 1. Live Server FX Rates (Canonical INR Base + 250 bps Intl Buffer)
INSERT INTO public.fx_rates (currency, inr_per_unit, intl_checkout_buffer_bps, updated_at)
VALUES
  ('INR', 1.0000, 0, now()),
  ('USD', 86.5000, 250, now()),
  ('EUR', 93.2000, 250, now()),
  ('GBP', 109.4000, 250, now()),
  ('AED', 23.5500, 250, now())
ON CONFLICT (currency) DO UPDATE
  SET inr_per_unit = EXCLUDED.inr_per_unit,
      intl_checkout_buffer_bps = EXCLUDED.intl_checkout_buffer_bps,
      updated_at = now();

-- 2. Seed 12 Calibrated Storefront Fabrics Across Core Categories
DO $$
DECLARE
  v_cat_cotton   UUID;
  v_cat_linen    UUID;
  v_cat_tweed    UUID;
  v_cat_wool     UUID;
  v_cat_viscose  UUID;
  v_cat_velvet   UUID;
  v_cat_corduroy UUID;
  v_cat_flannel  UUID;
  v_cat_twill    UUID;
  v_cat_suede    UUID;
  v_prod_id      UUID;
  v_var_id       UUID;
BEGIN
  SELECT id INTO v_cat_cotton   FROM public.categories WHERE slug = 'cotton'   LIMIT 1;
  SELECT id INTO v_cat_linen    FROM public.categories WHERE slug = 'linen'    LIMIT 1;
  SELECT id INTO v_cat_tweed    FROM public.categories WHERE slug = 'tweed'    LIMIT 1;
  SELECT id INTO v_cat_wool     FROM public.categories WHERE slug = 'wool'     LIMIT 1;
  SELECT id INTO v_cat_viscose  FROM public.categories WHERE slug = 'viscose'  LIMIT 1;
  SELECT id INTO v_cat_velvet   FROM public.categories WHERE slug = 'velvet'   LIMIT 1;
  SELECT id INTO v_cat_corduroy FROM public.categories WHERE slug = 'corduroy' LIMIT 1;
  SELECT id INTO v_cat_flannel  FROM public.categories WHERE slug = 'flannel'  LIMIT 1;
  SELECT id INTO v_cat_twill    FROM public.categories WHERE slug = 'twill'    LIMIT 1;
  SELECT id INTO v_cat_suede    FROM public.categories WHERE slug = 'suede'    LIMIT 1;

  -- SKU 1: Combed Long-Staple Cotton Poplin (145 GSM)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url, drape_video_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_cotton, 'cotton', 'combed-long-staple-cotton-poplin-ivory',
    'Combed Long-Staple Cotton Poplin — Raw Ivory',
    'Crisp 60s×60s high-density combed cotton poplin woven in Gujarat and finished without optical brighteners. Clean hand, sharp collar roll, and breathable all-day comfort for Indian and tropical climates.',
    '1/1 Tight Plain Poplin', 145, true, 'active'::public.product_status,
    '58 in / 148 cm (143 cm usable)', 148, 143, '2.5–3.5% cold wash relaxation', '0% Mechanical Stretch',
    'Ahmedabad Mill Cluster, Gujarat, India', 'natural_plant',
    '[{"fiber":"Combed Cotton","percent":100}]'::jsonb, 'Semi-Opaque (Unlined Shirting)',
    'Machine wash cold 30°C gentle cycle, line dry in shade, steam press medium-high',
    '52081230', 'Ivory & Alabaster', 68000, 5.00,
    '/cat_cotton.jpg', '/cat_cotton.jpg', '/paper_pattern.jpg', '/videos/Macro_inspection_of_linen_textile_20260918163551.mp4',
    ARRAY['Tailored dress shirts', 'Summer kurtas', 'Crisp shirt-dresses'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-COT-POP-145-IVR', 'Raw Ivory', 680.00, 42, ARRAY['/cat_cotton.jpg', '/paper_pattern.jpg'], 215)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES
    (v_prod_id, v_var_id, 'BLT-COT-2601A', 'DL-2609-IVR1', 'B2C_OPEN_BOLT', 250, 185, 'ACTIVE'),
    (v_prod_id, v_var_id, 'BLT-COT-2601B', 'DL-2609-IVR1', 'B2C_OPEN_BOLT', 250, 240, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 2: Handloom Mulmul Cotton Lawn (95 GSM)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_cotton, 'cotton', 'fine-combed-mulmul-cotton-chalk',
    'Fine Combed Mulmul Voile — Soft Chalk',
    'Featherweight 80s count combed mulmul voile with an airy, skin-cooling finish. Ideal for layered summer ensembles, heirloom kurta linings, and hand-block or chikankari embroidery bases.',
    'Open Balanced Plain Voile', 95, false, 'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)', 112, 108, '3.0–4.0% first soak relaxation', '0% Mechanical Stretch',
    'West Bengal Weaving Cluster, India', 'natural_plant',
    '[{"fiber":"Combed Cotton","percent":100}]'::jsonb, 'Sheer / Requires Lining for Single Layer',
    'Hand wash cold with mild pH-neutral soap, dry flat in shade',
    '52081120', 'Ivory & Alabaster', 49000, 5.00,
    '/paper_pattern.jpg', '/cat_cotton.jpg', '/paper_pattern.jpg',
    ARRAY['Layered summer kurtas', 'Dupattas & scarves', 'Breathable garment linings'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-COT-MUL-095-CHK', 'Soft Chalk', 490.00, 34, ARRAY['/paper_pattern.jpg', '/cat_cotton.jpg'], 110)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-COT-2602A', 'DL-2610-CHK2', 'B2C_OPEN_BOLT', 300, 195, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 3: Unbleached Flax Tailor's Linen (220 GSM)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url, drape_video_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_linen, 'linen', 'undyed-flax-tailoring-linen-oatmeal',
    'Undyed Pure Flax Tailoring Linen — Natural Oatmeal',
    'Mid-heavy 44 Lea pure flax linen woven from long-fiber European wet-spun yarn on precision rapier looms in India. Enzyme-washed for softened drape without losing crisp architectural crease memory.',
    'Balanced 1/1 Flax Plain Weave', 220, true, 'active'::public.product_status,
    '58 in / 148 cm (142 cm usable)', 148, 142, '3.0–4.5% pre-wash recommended', '0% Mechanical Stretch',
    'spun from European Flax, woven in Karnataka, India', 'natural_plant',
    '[{"fiber":"Pure Flax Linen","percent":100}]'::jsonb, 'Opaque',
    'Cold gentle wash or dry clean; steam press damp on reverse',
    '53091110', 'Ecru & Undyed', 118000, 5.00,
    '/cat_linen.jpg', '/cat_linen.jpg', '/vintage_loom.jpg', '/videos/Camera_panning_across_linen_textile_20260918163551.mp4',
    ARRAY['Unlined summer blazers', 'Wide-leg pleated trousers', 'Structured resort co-ords'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-LIN-FLX-220-OAT', 'Natural Oatmeal', 1180.00, 38, ARRAY['/cat_linen.jpg', '/vintage_loom.jpg'], 325)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, remnant_discount_pct, sell_as_whole_piece_only, status)
  VALUES
    (v_prod_id, v_var_id, 'BLT-LIN-2601A', 'DL-2611-OAT1', 'B2C_OPEN_BOLT', 240, 165, 0, false, 'ACTIVE'),
    (v_prod_id, v_var_id, 'BLT-LIN-2601B', 'DL-2611-OAT1', 'B2C_OPEN_BOLT', 240, 220, 0, false, 'ACTIVE'),
    (v_prod_id, v_var_id, 'REM-LIN-2601R', 'DL-2611-OAT1', 'B2C_REMNANT',   240, 7,   30, true, 'REMNANT_LISTED')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 4: Handkerchief 60 Lea Pure Linen (145 GSM)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_linen, 'linen', '60-lea-shirting-linen-botanical-pine',
    '60 Lea Fine Shirting Linen — Botanical Pine',
    'Fine 60 Lea shirting-weight pure flax linen vat-dyed in deep botanical pine for high colorfastness. Breathable open-cell structure that softens beautifully with every wash.',
    'Fine 60 Lea Plain Weave', 145, true, 'active'::public.product_status,
    '58 in / 148 cm (143 cm usable)', 148, 143, '3.0–4.0% relaxation shrinkage', '0% Mechanical Stretch',
    'Kolhapur Linen Mill Cluster, Maharashtra, India', 'natural_plant',
    '[{"fiber":"Pure Flax Linen","percent":100}]'::jsonb, 'Opaque in Dark Shade',
    'Wash cold separately on first wash, line dry in shade, steam press while slightly damp',
    '53091910', 'Forest & Botanical Pine', 105000, 5.00,
    '/vintage_loom.jpg', '/cat_linen.jpg', '/cat_linen.jpg',
    ARRAY['Relaxed collar shirts', 'Resort dresses', 'Lightweight kurtas'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-LIN-60L-145-PIN', 'Botanical Pine', 1050.00, 29, ARRAY['/vintage_loom.jpg', '/cat_linen.jpg'], 215)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-LIN-2604A', 'DL-2611-PIN4', 'B2C_OPEN_BOLT', 250, 190, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 5: Heavyweight Herringbone Wool Tweed (480 GSM — Honest Non-GI Wool Tweed!)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_tweed, 'tweed', 'heavyweight-herringbone-pure-wool-tweed-peat',
    'Heavyweight Herringbone Pure Wool Tweed — Warm Peat',
    'Dense 480 GSM carded pure virgin wool woven in a classic broken herringbone twill. Rich multi-tone yarn depth built for structured winter overcoats, Safari jackets, and heritage tailoring.',
    '2/2 Broken Herringbone Twill', 480, true, 'active'::public.product_status,
    '59 in / 150 cm (144 cm usable)', 150, 144, '1.5–2.0% steam sponge shrinkage', 'Natural Mechanical Give',
    'Amritsar Woollen Mill Cluster, Punjab, India', 'natural_animal',
    '[{"fiber":"Pure Virgin Wool","percent":100}]'::jsonb, 'Fully Opaque / Heavy Coating',
    'Professional dry clean only; steam press with wool press cloth',
    '51111900', 'Umber & Peat', 189000, 5.00,
    '/cat_tweed.jpg', '/cat_tweed.jpg', '/architectural_weight.jpg',
    ARRAY['Winter overcoats', 'Structured blazers & waistcoats', 'Tailored outer jackets'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-TWD-HRB-480-PET', 'Warm Peat', 1890.00, 26, ARRAY['/cat_tweed.jpg', '/architectural_weight.jpg'], 720)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, remnant_discount_pct, sell_as_whole_piece_only, status)
  VALUES
    (v_prod_id, v_var_id, 'BLT-TWD-2601A', 'DL-2610-PET1', 'B2C_OPEN_BOLT', 220, 175, 0, false, 'ACTIVE'),
    (v_prod_id, v_var_id, 'REM-TWD-2601R', 'DL-2610-PET1', 'B2C_REMNANT',   220, 6,   35, true, 'REMNANT_LISTED')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 6: Worsted Merino Suiting Twill (285 GSM)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_wool, 'wool', 'worsted-merino-wool-suiting-charcoal',
    'Worsted Merino Wool Suiting — Deep Loom Charcoal',
    'All-season 285 GSM combed worsted Merino wool in a clean 2/2 serge twill. Resilient crease recovery, natural breathability, and smooth drape for two-piece suits and tailored trousers.',
    '2/2 Worsted Serge Twill', 285, true, 'active'::public.product_status,
    '59 in / 150 cm (145 cm usable)', 150, 145, '1.5–2.0% steam relaxation', 'Natural Twist Recovery',
    'Ludhiana & Bikaner Worsted Mill Partner, India (Australian Merino Tops)', 'natural_animal',
    '[{"fiber":"Worsted Merino Wool","percent":100}]'::jsonb, 'Fully Opaque',
    'Professional dry clean only; press with damp clapper & press cloth',
    '51121910', 'Charcoal & Ink', 165000, 5.00,
    '/cat_wool.jpg', '/cat_wool.jpg', '/tailoring_shears.jpg',
    ARRAY['Two-piece business & ceremonial suits', 'Pleated trousers', 'Bandhgala jackets'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-WOL-WST-285-CHR', 'Deep Loom Charcoal', 1650.00, 31, ARRAY['/cat_wool.jpg', '/tailoring_shears.jpg'], 428)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-WOL-2601A', 'DL-2611-CHR1', 'B2C_OPEN_BOLT', 260, 198, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 7: Fluid Cellulosic Modal Satin (135 GSM — Plainly Labeled Regenerated Cellulose!)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_viscose, 'viscose', 'fluid-wood-pulp-modal-satin-champagne',
    'Fluid Beechwood Modal Satin — Warm Champagne (Cellulosic)',
    'Regenerated beechwood-cellulose modal woven in a 5-harness satin for fluid bias drape, cool skin touch, and low static. Plainly disclosed as 100% regenerated cellulosic modal—never mislabeled as mulberry silk.',
    '5-Harness Lustrous Satin', 135, true, 'active'::public.product_status,
    '56 in / 142 cm (138 cm usable)', 142, 138, '3.0–4.0% gentle hand wash', 'Fluid Bias Mechanical Give',
    'Surat Cellulosic Mill Cluster, Gujarat, India', 'regenerated_cellulose',
    '[{"fiber":"Regenerated Modal Viscose","percent":100}]'::jsonb, 'Opaque',
    'Gentle cold hand wash in mesh bag or dry clean; low steam on reverse',
    '54082210', 'Ivory & Alabaster', 79000, 5.00,
    '/liquid_drape.jpg', '/cat_viscose.jpg', '/liquid_drape.jpg',
    ARRAY['Bias-cut slip dresses', 'Draped evening blouses', 'Saree & lehenga linings'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-VIS-MOD-135-CHM', 'Warm Champagne', 790.00, 36, ARRAY['/liquid_drape.jpg', '/cat_viscose.jpg'], 192)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, remnant_discount_pct, sell_as_whole_piece_only, status)
  VALUES
    (v_prod_id, v_var_id, 'BLT-VIS-2601A', 'DL-2611-CHM1', 'B2C_OPEN_BOLT', 250, 180, 0, false, 'ACTIVE'),
    (v_prod_id, v_var_id, 'REM-VIS-2601R', 'DL-2611-CHM1', 'B2C_REMNANT',   250, 5,   25, true, 'REMNANT_LISTED')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 8: Dense Pure Cotton Pile Velvet (360 GSM)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_velvet, 'velvet', 'dense-cotton-pile-velvet-deep-emerald',
    'Dense Pure Cotton Pile Velvet — Deep Botanical Pine',
    'Upright W-weave 100% cotton pile velvet offering deep matte-plush light absorption and stable locked tufts that will not fray excessively along princess seams. Note directional nap when laying pattern pieces.',
    'W-Locked Cut Pile Velvet', 360, false, 'active'::public.product_status,
    '54 in / 137 cm (132 cm usable)', 137, 132, '2.0% dry clean recommended', '0% Mechanical Stretch',
    'Panipat & Surat Pile Weaving Cluster, India', 'natural_plant',
    '[{"fiber":"Pure Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Dry clean only; steam upright without pressing flat on pile',
    '58012500', 'Forest & Botanical Pine', 129000, 5.00,
    '/cat_velvet.jpg', '/cat_velvet.jpg', '/hero_dark_silk.jpg',
    ARRAY['Ceremonial sherwanis & bandhgalas', 'Winter evening jackets', 'Bridal lehengas & blouses'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-VEL-COT-360-PIN', 'Deep Botanical Pine', 1290.00, 22, ARRAY['/cat_velvet.jpg', '/hero_dark_silk.jpg'], 495)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-VEL-2601A', 'DL-2610-PIN1', 'B2C_OPEN_BOLT', 200, 160, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 9: 8-Wale Pure Cotton Corduroy (320 GSM — Plain Tailor Title!)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_corduroy, 'corduroy', 'wide-8-wale-pure-cotton-corduroy-umber',
    'Wide 8-Wale Pure Cotton Corduroy — Raw Umber',
    'Supple 8-wale (8 cords per inch) 100% cotton corduroy with a soft enzyme-washed backing. Cut all garment panels with the pile nap running in one consistent direction.',
    '8-Wale Cut-Weft Pile Corduroy', 320, false, 'active'::public.product_status,
    '57 in / 145 cm (140 cm usable)', 145, 140, '3.0% cold wash shrinkage', '0% Mechanical Stretch',
    'Bhiwandi Weaving Cluster, Maharashtra, India', 'natural_plant',
    '[{"fiber":"Pure Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Machine wash cold inside-out, line dry, steam from reverse side',
    '58012210', 'Umber & Peat', 88000, 5.00,
    '/cat_corduroy.jpg', '/cat_corduroy.jpg', '/architectural_weight.jpg',
    ARRAY['Pleated autumn trousers', 'Chore coats & overshirts', 'Structured skirts'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-CRD-8WL-320-UMB', 'Raw Umber', 880.00, 28, ARRAY['/cat_corduroy.jpg'], 465)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-CRD-2601A', 'DL-2610-UMB1', 'B2C_OPEN_BOLT', 240, 185, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 10: Double-Brushed Pure Cotton Flannel (210 GSM — Plain Tailor Title!)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_flannel, 'flannel', 'double-brushed-pure-cotton-flannel-sandstone',
    'Double-Brushed Pure Cotton Flannel — Warm Sandstone',
    '2/2 cotton twill mechanically napped on both faces to trap warmth without synthetic fleece bulk. Soft against bare skin and tightly spun to resist pilling.',
    '2/2 Double-Napped Twill Flannel', 210, false, 'active'::public.product_status,
    '58 in / 147 cm (142 cm usable)', 147, 142, '3.5–4.5% pre-wash before cutting', '0% Mechanical Stretch',
    'Erode Mill Cluster, Tamil Nadu, India', 'natural_plant',
    '[{"fiber":"Pure Cotton","percent":100}]'::jsonb, 'Opaque',
    'Machine wash cold gentle cycle, tumble dry low or line dry',
    '52093200', 'Ecru & Undyed', 74000, 5.00,
    '/cat_flannel.jpg', '/cat_flannel.jpg', '/paper_pattern.jpg',
    ARRAY['Winter overshirts', 'Relaxed loungewear & pyjamas', 'Soft jacket linings'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-FLN-COT-210-SND', 'Warm Sandstone', 740.00, 30, ARRAY['/cat_flannel.jpg'], 310)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-FLN-2601A', 'DL-2611-SND1', 'B2C_OPEN_BOLT', 240, 192, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 11: Compact Organic Cotton Cavalry Twill (275 GSM)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_twill, 'twill', 'compact-cotton-chino-twill-limestone',
    'Compact 3/1 Cotton Chino Twill — Warm Limestone',
    'High-density 3/1 right-hand cotton twill built for clean trouser creases, trench coats, and durable everyday tailoring. Smooth mercerized surface that resists knee-bagging.',
    '3/1 Right-Hand Steep Twill', 275, false, 'active'::public.product_status,
    '58 in / 148 cm (143 cm usable)', 148, 143, '2.5–3.0% cold wash relaxation', '0% Mechanical Stretch',
    'Coimbatore Mill Cluster, Tamil Nadu, India', 'natural_plant',
    '[{"fiber":"Combed Cotton","percent":100}]'::jsonb, 'Fully Opaque',
    'Machine wash 30°C, line dry, warm steam iron',
    '52093210', 'Ecru & Undyed', 82000, 5.00,
    '/cat_twill.jpg', '/cat_twill.jpg', '/tailoring_shears.jpg',
    ARRAY['Tailored chinos & trousers', 'Light trench coats', 'Utility jackets'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-TWL-COT-275-LIM', 'Warm Limestone', 820.00, 35, ARRAY['/cat_twill.jpg'], 407)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-TWL-2601A', 'DL-2611-LIM1', 'B2C_OPEN_BOLT', 250, 195, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;

  -- SKU 12: Matte Microfiber Suede — Plainly Disclosed Synthetic (330 GSM!)
  INSERT INTO public.products (
    category_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_cat_suede, 'suede', 'matte-microfiber-apparel-suede-taupe',
    'Matte Microfiber Apparel Suede — Stone Taupe (Synthetic)',
    'Cruelty-free 330 GSM brushed microfiber suede engineered for structured bomber jackets, clean-edge vests, and durable accessories. Plainly disclosed as 92% polyester microfiber / 8% elastane—never marketed as natural hide or zero-synthetic.',
    'Brushed Warp-Knit Microfiber Suede', 330, false, 'active'::public.product_status,
    '58 in / 147 cm (142 cm usable)', 147, 142, '< 1.0% minimal shrinkage', '8% Comfort Cross-Grain Recovery',
    'Surat Technical Textile Cluster, Gujarat, India', 'synthetic',
    '[{"fiber":"Polyester Microfiber","percent":92},{"fiber":"Elastane","percent":8}]'::jsonb, 'Fully Opaque',
    'Cold gentle machine wash, do not wring, cool iron on reverse with press cloth',
    '60019200', 'Umber & Peat', 92000, 5.00,
    '/cat_suede.jpg', '/cat_suede.jpg', '/architectural_weight.jpg',
    ARRAY['Structured bomber & biker jackets', 'Clean-cut vests & skirts', 'Upholstery & structured bags'], true
  )
  ON CONFLICT (slug) DO UPDATE SET price_paise = EXCLUDED.price_paise, status = 'active'::public.product_status, category_slug = EXCLUDED.category_slug
  RETURNING id INTO v_prod_id;

  INSERT INTO public.product_variants (product_id, sku, color, price, stock_quantity, images, weight_grams)
  VALUES (v_prod_id, 'FAB-SUD-MCF-330-TPE', 'Stone Taupe', 920.00, 24, ARRAY['/cat_suede.jpg'], 485)
  ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price RETURNING id INTO v_var_id;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod_id, v_var_id, 'BLT-SUD-2601A', 'DL-2611-TPE1', 'B2C_OPEN_BOLT', 220, 170, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
