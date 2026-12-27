"use client";

import Link from "next/link";
import { AtelierHeroSection } from "@/components/AtelierHeroSection";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { CursorTarget } from "@/components/CursorTarget";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useGSAP(() => {
    if (!containerRef.current) return;

    // Cinematic Intro Sequence
    const tl = gsap.timeline();
    
    tl.fromTo(".hero-text-line", 
      { y: 100, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.5, stagger: 0.1, ease: "power4.out", delay: 0.2 }
    )
    .fromTo(".hero-image",
      { scale: 1.1, opacity: 0, filter: "blur(20px)" },
      { scale: 1, opacity: 1, filter: "blur(0px)", duration: 2, ease: "power3.out" },
      "-=1"
    );

    // Scroll pinned section
    ScrollTrigger.create({
      trigger: ".manifesto-section",
      start: "top top",
      end: "+=150%",
      pin: true,
      animation: gsap.fromTo(".manifesto-text", 
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, stagger: 0.2, ease: "power2.out" }
      ),
      scrub: 1,
    });

  }, { scope: containerRef });

  return (
    <main ref={containerRef} className="bg-linen text-umber min-h-screen selection:bg-loam selection:text-linen">
      
      <AtelierHeroSection />

      {/* Manifesto Pinned Section */}
      <section className="manifesto-section h-screen bg-limestone flex flex-col items-center justify-center p-6 md:p-24 relative overflow-hidden">
        <div className="max-w-4xl text-center">
          <span className="manifesto-text font-mono text-xs uppercase tracking-[0.3em] text-loam block mb-8 md:mb-12">
            OUR PROMISE
          </span>
          <h2 className="font-serif text-3xl md:text-5xl leading-tight tracking-tight mb-8">
            <span className="manifesto-text inline-block">A great outfit starts with honest fabric, long before you start cutting.</span>
          </h2>
          <div className="space-y-6 font-sans text-sm md:text-base text-umber/80 leading-relaxed text-left max-w-3xl mx-auto">
            <p className="manifesto-text">
              Every good tailor knows that clothes look better and last longer when the cloth is pure and strong. Our natural fibers come from the best places on earth: pure flax linen from Northern France, soft wool from New Zealand, and smooth silk from Italy. We never mix in cheap plastic polyester, so your clothes feel cool, breathe easily, and stay in great shape.
            </p>
            <p className="manifesto-text">
              Buying fabric online can feel scary when you cannot touch it in person. At Fabriclicious, we make it simple and clear. We give you the exact fabric weight in grams (GSM), tell you how it feels, and explain what clothes it works best for. Whether you need cool summer linen or flowing silk, you know exactly what will arrive at your door.
            </p>
            <p className="manifesto-text">
              We treat every fabric roll with care. We let our rolls rest flat so the cloth is never stretched or pulled out of shape. When your project needs 3.5 meters, our cutters measure and cut precisely 3.5 unbroken continuous meters straight along the weave, ready for your sewing table.
            </p>
          </div>
        </div>
      </section>

      {/* Our Range of Fabrics */}
      <section className="py-24 md:py-32 px-6 md:px-10">
        <div className="mb-12 md:mb-16 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-loam block mb-2 font-medium">
              The Curated Archive // 11 Natural Textile Disciplines
            </span>
            <h2 className="font-serif text-4xl md:text-6xl tracking-tight text-umber">Our Range of Fabrics</h2>
          </div>
          <Link
            href="/fabrics"
            className="group inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-umber hover:text-loam transition-colors pb-1 border-b border-hemp w-fit"
          >
            <span>Explore Continuous Yardage</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
        
        <div className="flex overflow-x-auto snap-x snap-mandatory md:grid md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8 pb-10 hide-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {[
            { name: "Normandy Dry-Retted Flax", slug: "linen", weight: "160–240 GSM", image: "/cat_linen.jpg", category: "Linen", description: "Dry, cooling hand-feel with natural slub yarn variation; softens gradually with laundering.", silhouette: "Unlined blazers, wide-leg trousers, relaxed summer shirting." },
            { name: "Giza Long-Staple Twill", slug: "cotton", weight: "130–220 GSM", image: "/cat_cotton.jpg", category: "Cotton", description: "Combed, mercerized long-staple yarns with a compact weave and a subtle natural luster.", silhouette: "Bespoke dress shirting, tailored trench accents, pleated dresses." },
            { name: "Lenzing Fluid Twill", slug: "viscose", weight: "140–190 GSM", image: "/cat_viscose.jpg", category: "Viscose", description: "Heavy, cooling liquid drape that mimics silk filament fall without synthetic static cling.", silhouette: "Bias-cut slip dresses, draped cowl necklines, resort robes." },
            { name: "Emerized Cotton Loam", slug: "flannel", weight: "180–230 GSM", image: "/cat_flannel.jpg", category: "Flannel", description: "Double-brushed surface producing a velvet-like nap that traps thermal warmth without bulk.", silhouette: "Overshirts, tailored loungewear, lined winter trousers." },
            { name: "Architectural Wale Cotton", slug: "corduroy", weight: "280–380 GSM", image: "/cat_corduroy.jpg", category: "Corduroy", description: "Cut-pile rounded ribs that absorb raking light; dense, durable, and naturally wind-resistant.", silhouette: "Tailored workwear jackets, A-line skirts, winter trousers." },
            { name: "Cavalry Worsted Wool", slug: "twill", weight: "260–340 GSM", image: "/cat_twill.jpg", category: "Twill", description: "Pronounced double-diagonal twill lines offering natural wrinkle recovery and sharp press retention.", silhouette: "Military-style coats, sharp pencil skirts, formal suiting." },
            { name: "Micro-Filament Matte Cloth", slug: "suede", weight: "300–420 GSM", image: "/cat_suede.jpg", category: "Suede", description: "Fine, velvety surface mimicking brushed calfskin; substantial weight with fluid flexibility.", silhouette: "Wrap trench coats, modular overshirts, structured capelets." },
            { name: "Cotton-Silk High-Pile", slug: "velvet", weight: "320–460 GSM", image: "/cat_velvet.jpg", category: "Velvet", description: "Deep, light-absorbing pile with multi-directional luster and saturated dye depth.", silhouette: "Formal dinner jackets, winter evening capes, structural gowns." },
            { name: "Super 120s Worsted Suiting", slug: "wool", weight: "220–310 GSM", image: "/cat_wool.jpg", category: "Wool", description: "Lightweight, four-season virgin wool with natural crimp bounce and sharp crease memory.", silhouette: "Classic two-piece suits, pleated trousers, structured vests." },
            { name: "Boiled Pure Wool Knit", slug: "fleece", weight: "340–480 GSM", image: "/cat_fleece.jpg", category: "Fleece", description: "Controlled-shrinkage felted wool; raw edges will not fray; naturally water-repellent.", silhouette: "Unlined cocoon coats, modern car coats, sculptural jackets." },
            { name: "Donegal Flecked Cheviot", slug: "tweed", weight: "380–520 GSM", image: "/cat_tweed.jpg", category: "Tweed", description: "Rustic woolen yarns woven with multi-colored flecks; substantial, wind-breaking body.", silhouette: "Heavy winter overcoats, hacking jackets, tailored capes." }
          ].map((cat, idx) => (
            <CursorTarget
              as="div"
              mode="hover"
              text="VIEW"
              key={cat.slug}
              className={`snap-center shrink-0 w-[82vw] sm:w-[70vw] md:w-auto ${
                idx === 0 || idx === 7 ? 'md:col-span-2 md:row-span-2' : ''
              }`}
            >
              <Link
                href={`/category/${cat.slug}`}
                className={`group relative block w-full h-[65vh] md:h-[58vh] overflow-hidden rounded-2xl bg-limestone border border-hemp transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_20px_45px_-12px_rgba(28,26,24,0.12)] hover:border-loam flex flex-col justify-end ${
                  idx === 0 || idx === 7 ? 'md:h-[86vh]' : ''
                }`}
              >
                {/* Background Image Container with seamless zoom on group-hover */}
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu group-hover:scale-105"
                  />
                  {/* Subtle tonal gradient to ensure text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-umber/50 via-umber/10 to-transparent pointer-events-none" />
                </div>

                {/* Bottom Information Panel - Always flush against bottom, expanding smoothly upwards without detaching */}
                <div className="relative z-10 w-full p-5 sm:p-6 bg-limestone/90 backdrop-blur-xl border-t border-hemp/70 transition-colors duration-500 group-hover:bg-limestone/95">
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-umber/75 font-medium">
                      {cat.category}
                    </p>
                    <p className="font-mono text-[9.5px] uppercase tracking-widest text-bark">
                      {cat.weight}
                    </p>
                  </div>

                  <h3 className="font-serif text-2xl md:text-3xl text-umber leading-tight mb-1 transition-transform duration-500 group-hover:translate-x-1">
                    {cat.name}
                  </h3>

                  {/* Expandable Sartorial Dossier */}
                  <div className="grid grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
                    <div className="overflow-hidden min-h-0 space-y-2.5 border-t border-hemp/60 pt-3 mt-2">
                      <p className="font-sans text-xs leading-relaxed text-umber/85">
                        {cat.description}
                      </p>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-loam leading-relaxed">
                        <span className="font-semibold text-umber">Silhouette //</span> {cat.silhouette}
                      </p>
                      <div className="pt-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-loam font-medium border-t border-hemp/30">
                        <span>Inspect Continuous Bolts</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </CursorTarget>
          ))}
        </div>
        <div className="flex justify-center gap-2 mt-4 md:hidden">
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-umber' : 'bg-hemp'}`} />
          ))}
        </div>
      </section>

      {/* The Tactile Swatch Guarantee */}
      <section className="py-24 px-6 md:px-10 bg-umber text-linen">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-serif text-3xl md:text-5xl tracking-tight mb-8">Never Guess a Drape. Inspect the Fiber First.</h2>
          <div className="bg-loam/20 p-6 rounded-xl border border-linen/20 mb-12">
            <p className="font-sans text-sm md:text-base leading-relaxed text-linen/90">
              To eliminate the uncertainty of purchasing high-end fabrics online, Fabriclicious provides 10&times;10 cm specimen swatches for a nominal fee of $4.00. When you place a subsequent order of 2.0 meters or more of any sampled fabric, your sampling investment is automatically credited to your order.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div>
              <span className="text-mint font-mono text-sm block mb-2">01. Order Curated Specimens</span>
              <p className="font-sans text-sm text-linen/80">Select up to five swatches in a protective portfolio.</p>
            </div>
            <div>
              <span className="text-mint font-mono text-sm block mb-2">02. Inspect at Home</span>
              <p className="font-sans text-sm text-linen/80">Test the hand-feel, stretch along the true bias, examine the dye in natural daylight, and evaluate drape over a dress form.</p>
            </div>
            <div>
              <span className="text-mint font-mono text-sm block mb-2">03. 100% Credit on Yardage</span>
              <p className="font-sans text-sm text-linen/80">Check out with continuous meterage, and your credit applies automatically.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Retail vs. Wholesale 3-Tier Buying Model */}
      <section className="py-20 px-6 md:px-10 bg-linen border-y border-hemp/60">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-loam">
              Fabriclicious × Mithila Enterprises
            </span>
            <h2 className="font-serif text-3xl md:text-5xl tracking-tight text-umber">
              Choose Your Best Fabric Deal
            </h2>
            <p className="font-sans text-sm md:text-base text-umber/70 leading-relaxed">
              Fabriclicious is the online retail store of <strong className="text-umber font-medium">Mithila Enterprises</strong> (Est. 1984). Order exact retail cuts here—or switch to wholesale when buying 20m+ fresh rolls and surplus lots.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-limestone border border-hemp rounded-3xl p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-umber/60">
                  Retail • Fabriclicious
                </span>
                <h3 className="font-serif text-3xl text-umber">0.5m – 9.9m</h3>
                <p className="font-sans text-sm text-umber/75 leading-relaxed">
                  Exact continuous cuts from a single dye lot in 0.1m steps. Ideal for home sewers, shirts, kurtas, trousers, and custom outfits.
                </p>
              </div>
              <Link
                href="/fabrics"
                className="inline-flex items-center justify-center border border-umber text-umber px-6 py-3 rounded-full font-mono text-xs uppercase tracking-widest hover:bg-umber hover:text-linen transition-colors"
              >
                Shop Retail Fabrics
              </Link>
            </div>

            <div className="bg-loam text-linen border border-loam rounded-3xl p-8 flex flex-col justify-between space-y-6 shadow-xl">
              <div className="space-y-3">
                <span className="inline-block font-mono text-[10px] uppercase tracking-widest bg-linen/15 text-linen px-3 py-1 rounded-full">
                  Best Retail Deal • Save 15%
                </span>
                <h3 className="font-serif text-3xl text-linen">10m – 19.9m</h3>
                <p className="font-sans text-sm text-linen/85 leading-relaxed">
                  Get <strong>15% OFF automatically</strong> when your combined cart hits 10 meters or more—plus GST invoicing and credited swatches.
                </p>
              </div>
              <Link
                href="/fabrics"
                className="inline-flex items-center justify-center bg-linen text-umber px-6 py-3 rounded-full font-mono text-xs uppercase tracking-widest hover:bg-limestone transition-colors font-semibold"
              >
                Shop 10m+ &amp; Save 15%
              </Link>
            </div>

            <div className="bg-umber text-linen border border-umber rounded-3xl p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-mint">
                  Wholesale • Mithila Enterprises
                </span>
                <h3 className="font-serif text-3xl text-linen">20m+ &amp; Surplus</h3>
                <p className="font-sans text-sm text-linen/80 leading-relaxed">
                  Buying full rolls or bulk fabric? Visit our parent company, <strong>Mithila Enterprises</strong>, for <strong>fresh fabric rolls and surplus lots</strong> at wholesale prices.
                </p>
              </div>
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border border-linen/40 text-linen px-6 py-3 rounded-full font-mono text-xs uppercase tracking-widest hover:border-linen hover:bg-linen/10 transition-colors"
              >
                Visit Mithila Enterprises ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The Master Weaver FAQ Module */}
      <section className="py-24 px-6 md:px-10 bg-limestone">
        <div className="max-w-3xl mx-auto space-y-12">
          <div>
            <h3 className="font-serif text-2xl mb-3">Do I get a discount when buying 10 meters or more?</h3>
            <p className="font-sans text-sm text-umber/80 leading-relaxed">
              Yes! On Fabriclicious, you automatically receive <strong>15% OFF</strong> whenever your combined cart contains <strong>10 meters or more</strong> of fabric (excluding swatches). Ideal for small boutiques, wedding outfits, and family collections.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-2xl mb-3">How are Fabriclicious and Mithila Enterprises related? Where do I buy 20m+ wholesale rolls?</h3>
            <p className="font-sans text-sm text-umber/80 leading-relaxed">
              Fabriclicious is the online retail fabric store of <strong>Mithila Enterprises</strong> (Est. 1984). Fabriclicious handles continuous retail cuts up to 19.9m. If you need <strong>20m or more, full fresh fabric rolls, or discounted surplus fabric lots at wholesale prices</strong>, visit our parent company website at{" "}
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-loam font-medium underline underline-offset-2 hover:text-umber"
              >
                mithilaenterprises.co.in
              </a>
              .
            </p>
          </div>
          <div>
            <h3 className="font-serif text-2xl mb-3">What is the minimum cut length for fabrics at Fabriclicious?</h3>
            <p className="font-sans text-sm text-umber/80 leading-relaxed">
              The minimum cut length at Fabriclicious is exactly 0.5 meters (50 centimeters). Above 0.5 meters, continuous yardage can be ordered in precision increments of 0.1 meters (10 centimeters), allowing you to acquire only the yardage your garment marker demands without unnecessary waste.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-2xl mb-3">How does Fabriclicious ensure continuous yardage without roll breaks?</h3>
            <p className="font-sans text-sm text-umber/80 leading-relaxed">
              Every continuous order is allocated from a single physical warehouse roll using atomic inventory locking. We never splice or combine fragmented remnants; your order is guaranteed to arrive as a single, unbroken length from one matching dye lot.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-2xl mb-3">What does fabric GSM mean and how do I choose the correct weight?</h3>
            <p className="font-sans text-sm text-umber/80 leading-relaxed">
              GSM stands for Grams per Square Meter, measuring the physical density of the cloth. Lightweight fabrics (80–150 GSM) suit fluid blouses and bias dresses; medium weights (160–250 GSM) suit tailored shirts and trousers; heavy weights (260–500+ GSM) provide the structure required for blazers and coats.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Journal Preview */}
      <section className="py-32 px-6 md:px-10 bg-linen">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-loam mb-4 block">Mithila Enterprises Journal</span>
              <h2 className="font-serif text-4xl md:text-5xl tracking-tight text-umber">Sartorial Masterclasses</h2>
            </div>
            <Link href="/journal" className="font-mono text-xs uppercase tracking-widest text-umber hover:text-loam transition-colors border-b border-umber pb-1 hover:border-loam">
              Explore Full Archive →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Link href="/journal/mastering-true-bias" className="group block bg-limestone rounded-2xl p-8 border border-hemp hover:border-loam/50 transition-colors">
              <span className="font-mono text-[10px] uppercase tracking-wider text-loam bg-loam/10 px-3 py-1 rounded-full border border-loam/30 mb-4 inline-block">Craftsmanship</span>
              <h3 className="font-serif text-3xl text-umber group-hover:text-loam transition-colors mb-4">Mastering the True Bias: Cutting Silk Charmeuse</h3>
              <p className="font-sans text-sm text-umber/70 leading-relaxed mb-6">A practical guide to calculating diagonal grainline ease, preventing seam puckering, and calibrating needle tension.</p>
              <span className="font-mono text-[10px] uppercase tracking-widest text-umber group-hover:text-loam transition-colors">Read Masterclass →</span>
            </Link>
            <Link href="/journal/belgian-flax-linen-tailoring-guide" className="group block bg-limestone rounded-2xl p-8 border border-hemp hover:border-loam/50 transition-colors">
              <span className="font-mono text-[10px] uppercase tracking-wider text-loam bg-loam/10 px-3 py-1 rounded-full border border-loam/30 mb-4 inline-block">Tailoring Masterclass</span>
              <h3 className="font-serif text-3xl text-umber group-hover:text-loam transition-colors mb-4">Bespoke Linen Construction: Pressing Protocols</h3>
              <p className="font-sans text-sm text-umber/70 leading-relaxed mb-6">Why high-GSM Belgian flax linen demands traditional haircloth interfacing and steam molding.</p>
              <span className="font-mono text-[10px] uppercase tracking-widest text-umber group-hover:text-loam transition-colors">Read Masterclass →</span>
            </Link>
          </div>
        </div>
      </section>
      
    </main>
  );
}
