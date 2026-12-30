-- ============================================================================
-- Migration 0057: Remove placeholder products, keep only the 2 uploaded products
-- ============================================================================

DO $$
BEGIN
  DELETE FROM public.fabric_bolts
  WHERE product_id NOT IN (
    SELECT id FROM public.products
    WHERE slug IN (
      'patchwork-print-cotton-twill-ochre-olive-sky',
      'floral-print-brushed-cotton-flannel-obsidian-rose'
    )
  );

  DELETE FROM public.product_variants
  WHERE product_id NOT IN (
    SELECT id FROM public.products
    WHERE slug IN (
      'patchwork-print-cotton-twill-ochre-olive-sky',
      'floral-print-brushed-cotton-flannel-obsidian-rose'
    )
  );

  DELETE FROM public.products
  WHERE slug NOT IN (
    'patchwork-print-cotton-twill-ochre-olive-sky',
    'floral-print-brushed-cotton-flannel-obsidian-rose'
  );
END $$;
