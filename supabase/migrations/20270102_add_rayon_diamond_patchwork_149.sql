-- ============================================================================
-- Migration: Add Diamond Patchwork Print Viscose Rayon — Multicolour (₹149/m)
-- Includes 5 watermark-free images (Scale, Macro, Soft Drape, Shirt, Co-ord Suit).
-- ============================================================================

DO $$
DECLARE
  v_viscose UUID;
  v_subcat UUID;
  v_prod UUID;
  v_var UUID;
BEGIN
  SELECT id INTO v_viscose FROM public.categories WHERE slug = 'viscose' LIMIT 1;
  SELECT id INTO v_subcat FROM public.categories WHERE slug = 'rayon-viscose' LIMIT 1;

  INSERT INTO public.products (
    category_id, subcategory_id, category_slug, slug, title, description, weave, gsm, is_featured, status,
    width, total_width_cm, usable_width_cm, shrinkage_pct, stretch, origin,
    fiber_class, composition, opacity, care_instructions, hsn_code, color_family,
    price_paise, gst_rate, hero_image_url, macro_weave_url, drape_image_url,
    best_suited_for, compliance_gate_passed
  ) VALUES (
    v_viscose,
    v_subcat,
    'viscose',
    'diamond-patchwork-viscose-rayon-multicolor',
    'Diamond Patchwork Print Viscose Rayon — Multicolour',
    'Fluid 100% viscose rayon printed in a vibrant diagonal diamond patchwork of sky-blue daisies, tangerine florets, olive lattice checks, magenta blooms, and navy paisleys. Soft, breathable, cool-touch drape suited for camp-collar resort shirts, wide-leg co-ord sets, summer dresses, and flowy kurtas. Note: listed 135 GSM and 112 cm / 108 cm usable width are reference specs — confirm exact roll values on the mill sheet upon dispatch.',
    'Plain Fluid Rayon Weave',
    135,
    true,
    'active'::public.product_status,
    '44 in / 112 cm (108 cm usable)',
    112,
    108,
    '3.0–4.0% cold gentle wash',
    '0% Fluid Woven',
    'New Delhi / Partner Mill, India',
    'regenerated_cellulosic',
    '[{"fiber":"Viscose Rayon","percent":100}]'::jsonb,
    'Opaque',
    'Cold gentle wash inside out with mild detergent; line dry in shade; warm steam iron on reverse while slightly damp',
    '55161490',
    'Multicolour Patchwork',
    14900,
    5.00,
    '/images/products/diamond-patchwork-viscose-rayon-multicolor/scale-ruler.webp',
    '/images/products/diamond-patchwork-viscose-rayon-multicolor/macro-weave.webp',
    '/images/products/diamond-patchwork-viscose-rayon-multicolor/soft-drape.webp',
    ARRAY['Camp-collar resort shirts', 'Wide-leg co-ord sets', 'Summer dresses', 'Flowy kurtas'],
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
    'FAB-VSC-135-DPR',
    'Multicolour Diamond Patchwork',
    149.00,
    30,
    ARRAY[
      '/images/products/diamond-patchwork-viscose-rayon-multicolor/scale-ruler.webp',
      '/images/products/diamond-patchwork-viscose-rayon-multicolor/macro-weave.webp',
      '/images/products/diamond-patchwork-viscose-rayon-multicolor/soft-drape.webp',
      '/images/products/diamond-patchwork-viscose-rayon-multicolor/use-shirt.webp',
      '/images/products/diamond-patchwork-viscose-rayon-multicolor/use-suit.webp'
    ],
    160
  )
  ON CONFLICT (sku) DO UPDATE SET color = EXCLUDED.color, price = EXCLUDED.price, images = EXCLUDED.images
  RETURNING id INTO v_var;

  INSERT INTO public.fabric_bolts (product_id, variant_id, roll_code, dye_lot, channel_pool, initial_dm, remaining_dm, status)
  VALUES (v_prod, v_var, 'BLT-VSC-2616A', 'DL-2612-DPR1', 'B2C_OPEN_BOLT', 300, 300, 'ACTIVE')
  ON CONFLICT (roll_code) DO NOTHING;
END $$;
