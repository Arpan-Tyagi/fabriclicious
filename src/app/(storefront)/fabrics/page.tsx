import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { CatalogClient } from "@/components/CatalogClient";
import { CategoryEditorial } from "@/components/CategoryEditorial";
import { CATEGORY_EDITORIAL_DATA } from "@/data/categoryEditorial";

export const metadata: Metadata = {
  title: "Buy Retail Fabrics Online by the Meter (15% Off 10m+) | Fabriclicious",
  description:
    "Shop pure linen, cotton, viscose, silk, wool, tweed, velvet, corduroy, flannel, suede, and fleece from 0.5m. Get 15% off on 10m+ retail orders. For 20m+ fresh & surplus wholesale rolls, visit Mithila Enterprises.",
  alternates: {
    canonical: "/fabrics",
  },
};

export const revalidate = 86400;

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function FabricsPage({ searchParams }: Props) {
  const resolvedParams = await searchParams;
  const categoryParam = typeof resolvedParams.category === 'string' ? resolvedParams.category : undefined;
  
  const supabase = await createClient();
  
  // Fetch published products and their default variant image
  const { data: products, error } = await supabase
    .from("products")
    .select(`
      id, title, slug, base_price_per_meter, gsm, weave, drape,
      variants:product_variants (
        id, color_name, color_hex, images
      )
    `)
    .eq("is_published", true);

  if (error) {
    console.error("Error fetching catalog:", error);
  }

  // Format data for the client
  let formattedProducts = (products || []).map(p => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    price: p.base_price_per_meter,
    gsm: p.gsm,
    weave: p.weave,
    drape: p.drape,
    image: p.variants?.[0]?.images?.[0] || "/placeholder-fabric.jpg",
    colors: p.variants?.map((v: any) => v.color_hex) || []
  }));

  let currentEditorial = null;

  if (categoryParam) {
    const lowerCat = categoryParam.toLowerCase();
    
    if (CATEGORY_EDITORIAL_DATA[lowerCat]) {
      currentEditorial = CATEGORY_EDITORIAL_DATA[lowerCat];
    } else {
      // Fallback for unrecognized categories
      currentEditorial = {
        title: categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1) + ".",
        description: `Explore our premium selection of ${lowerCat} textiles.`,
        usage: "Various applications depending on weave and weight.",
        whenToBuy: "Year-round staple.",
        feel: "Varies by specific composition.",
        buyingGuide: "Contact our team for specific recommendations."
      };
    }
    
    // Filter products using word boundaries to reduce false positives
    const catRegex = new RegExp(`\\b${lowerCat}\\b`, 'i');
    formattedProducts = formattedProducts.filter(p => 
      catRegex.test(p.title) || catRegex.test(p.slug)
    );
  }

  return (
    <div className="w-full">
      {currentEditorial ? (
        <CategoryEditorial data={currentEditorial} />
      ) : (
        <div className="px-6 md:px-10 pb-24 pt-32">
          <div className="mb-24 md:w-2/3">
            <h1 className="font-serif text-6xl md:text-8xl tracking-tighter mb-8 text-umber">
              The Archive.
            </h1>
            <p className="font-sans text-umber/60 max-w-xl text-lg leading-relaxed mb-6">
              Retail continuous cuts from 0.5m with <strong>15% OFF on 10m+ orders</strong>. Filter by weight, weave, and drape to find your exact fabric.
            </p>
            <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl bg-limestone border border-hemp text-xs font-sans text-umber">
              <span><strong>0.5–9.9m:</strong> Standard Retail</span>
              <span className="text-hemp">•</span>
              <span className="text-loam font-semibold"><strong>10m+:</strong> 15% OFF Auto</span>
              <span className="text-hemp">•</span>
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 font-medium hover:text-loam"
              >
                20m+ Fresh &amp; Surplus Rolls at Mithila Enterprises ↗
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="px-6 md:px-10 pb-24 mt-12">
        <CatalogClient initialProducts={formattedProducts} />
      </div>
    </div>
  );
}
