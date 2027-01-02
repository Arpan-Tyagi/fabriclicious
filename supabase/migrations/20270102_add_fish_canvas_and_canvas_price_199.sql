-- ============================================================================
-- Migration: Add Woodblock Fish Print Cotton Canvas (₹199/m) and update
--            previous 2 Cotton Canvas products from ₹189/m to ₹199/m.
-- ============================================================================

-- 1. Correct previous 2 Cotton Canvas prices (₹189 -> ₹199)
UPDATE public.products
SET price_paise = 19900
WHERE slug IN (
  'olive-gingham-check-cotton-canvas',
  'sunflower-print-cotton-canvas-charcoal-ochre'
);

UPDATE public.product_variants
SET price = 199.00
WHERE sku IN (
  'FAB-CNV-220-OGC',
  'FAB-CNV-220-SFC'
);

-- 2. Insert Woodblock Fish Print Cotton Canvas — Charcoal & Ecru (₹199/m)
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
    'woodblock-fish-cotton-canvas-charcoal-ecru',
    'Woodblock Fish Print Cotton Canvas — Charcoal & Ecru',
    'Structured 100% cotton canvas printed in a crisp vertical repeat of ecru woodblock fish motifs over a deep charcoal-black ground. Firm, opaque plain weave holds tailored edges cleanly for chore jackets and overshirts, piped cushion covers, sleeveless kurta co-ord sets, and structured totes. Individual fish motifs measure roughly 2.0–2.4 cm tall against the 1–32 cm scale ruler. Note: listed 220 GSM and 112 cm / 108 cm usable width are reference specs — confirm exact roll values on the mill sheet upon dispatch.',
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
    'Charcoal & Ecru Fish',
    19900,
    5.00,
    '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/scale-ruler.webp',
    '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/macro-weave.webp',
    '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/soft-drape.webp',
    ARRAY['Chore jackets & overshirts', 'Piped cushion covers', 'Kurta co-ord sets', 'Structured totes'],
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
    'FAB-CNV-220-WFC',
    'Charcoal Black & Warm Ecru',
    199.00,
    30,
    ARRAY[
      '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/scale-ruler.webp',
      '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/macro-weave.webp',
      '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/soft-drape.webp',
      '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/use-shirt.webp',
      '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/use-decor.webp',
      '/images/products/woodblock-fish-cotton-canvas-charcoal-ecru/use-dress.webp'
    ],
    245
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-CNV-2613A', 'DL-2612-WFC1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
