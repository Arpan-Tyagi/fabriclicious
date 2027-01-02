import type { Metadata } from "next";
import Link from "next/link";
import { EditorialFaq } from "@/components/EditorialFaq";
import { MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Delhi Cutting Studio & Mithila Heritage (Est. 1984)",
  description:
    "Grounded in four decades of Delhi textile trading (Mithila Enterprises, Est. 1984, Okhla & Gandhi Nagar). Calibrated GSM, honest fiber disclosure, and unbroken single-bolt retail cuts.",
  alternates: { canonical: "/about" },
};

export default function AboutStudioPage() {
  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-14 md:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1200px] mx-auto space-y-16">
        {/* Asymmetric Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border-b border-[#CBC4B5] pb-14">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
              New Delhi Cutting Studio • Backed by Mithila Enterprises (Est. 1984)
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.06]">
              Four decades of Delhi textile trading, opened to individual makers
              by the tenth of a meter.
            </h1>
            <p className="text-base text-[#544E46] leading-relaxed max-w-2xl">
              Since 1984, our parent trading house{" "}
              <a
                href="https://mithilaenterprises.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#1C1A18]"
              >
                Mithila Enterprises
              </a>{" "}
              has supplied sealed bolts across Gandhi Nagar and Okhla to garment
              workshops and export houses. We built{" "}
              <strong>Fabriclicious</strong> so independent tailors, home
              sewists, and small studios can order{" "}
              <strong>0.5m to 19.9m continuous single-bolt cuts</strong> with
              the exact technical honesty previously reserved for mill trade
              buyers.
            </p>
          </div>

          <div className="lg:col-span-5 aspect-[4/3] bg-[#DDD8CD] border border-[#CBC4B5] overflow-hidden">
            { }
            <img
              src="/vintage_loom.webp"
              alt="Sunlit Okhla, New Delhi cutting table with unrolled linen and indigo cotton twill bolts, forged steel shears, and stacked dye-lot swatches"
              width={1200}
              height={900}
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* 4 Radical Honesty Pillars */}
        <section className="space-y-6">
          <h2 className="font-serif text-3xl">
            Our Four Cutting-Table Commitments
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 border border-[#CBC4B5] bg-[#EAE6DD] divide-y md:divide-y-0 md:divide-x divide-[#CBC4B5]">
            <div className="p-7 space-y-2.5">
              <span className="font-mono text-xs text-[#59534B]">
                01 / EXACT FIBER DISCLOSURE
              </span>
              <h3 className="font-serif text-2xl">
                Nothing disguised, nothing exaggerated.
              </h3>
              <p className="text-sm text-[#544E46] leading-relaxed">
                Every bolt lists true fiber percentages summing to 100%, actual
                mill or weaving-cluster origin, and 8-digit HSN tariff codes.
                Pure flax, combed cotton, and virgin wool are labeled natural;
                beechwood modal viscose and specialty microfiber suedes are
                disclosed plainly—never passed off as mulberry silk or false
                European imports.
              </p>
            </div>

            <div className="p-7 space-y-2.5">
              <span className="font-mono text-xs text-[#59534B]">
                02 / CALIBRATED GSM &amp; USABLE PANNA
              </span>
              <h3 className="font-serif text-2xl">
                Both total roll width and stitchable width printed.
              </h3>
              <p className="text-sm text-[#544E46] leading-relaxed">
                Every roll arriving at Okhla is weighed on a circular GSM cutter
                scale (±5% tolerance) and measured inside the selvedge
                pin-holes so your pattern marker never comes up 4 centimeters
                short.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border border-[#CBC4B5] bg-[#EAE6DD] divide-y md:divide-y-0 md:divide-x divide-[#CBC4B5]">
            <div className="p-7 space-y-2.5">
              <span className="font-mono text-xs text-[#59534B]">
                03 / ONE UNBROKEN BOLT &amp; DYE LOT
              </span>
              <h3 className="font-serif text-2xl">
                Never two spliced offcuts in one garment.
              </h3>
              <p className="text-sm text-[#544E46] leading-relaxed">
                Our database locks one exact physical bolt and dye lot for 15
                minutes during checkout before payment capture. When a bolt
                drops under 0.8m, it moves automatically to{" "}
                <Link href="/remnants" className="underline text-[#1C1A18]">
                  /remnants
                </Link>{" "}
                at 25%–35% off.
              </p>
            </div>

            <div className="p-7 space-y-2.5">
              <span className="font-mono text-xs text-[#59534B]">
                04 / CLEAR B2C VS. B2B VOLUME TIERS
              </span>
              <h3 className="font-serif text-2xl">
                0.5m–19.9m here • 20m+ at Mithila Enterprises.
              </h3>
              <p className="text-sm text-[#544E46] leading-relaxed">
                Order 0.5m–9.9m at standard retail, unlock an automatic{" "}
                <strong>15% discount on 10.0m–19.9m</strong> combined bags, or
                step directly to{" "}
                <a
                  href="https://mithilaenterprises.co.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#1C1A18]"
                >
                  mithilaenterprises.co.in
                </a>{" "}
                for 20m+ sealed wholesale rolls and export surplus lots.
              </p>
            </div>
          </div>
        </section>

        {/* Verified Delhi Locations & Direct WhatsApp */}
        <section className="bg-[#1C1A18] text-[#E6E2D8] p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[#CBC4B5]">
              Verified Physical Presence • GSTIN 07AGUPM2548P1ZH
            </p>
            <h2 className="font-serif text-3xl">
              Okhla Estate Marg Warehouse &amp; Gandhi Nagar Office
            </h2>
            <p className="text-sm text-[#CBC4B5] leading-relaxed">
              <strong>Cutting &amp; Dispatch Warehouse:</strong> TA-106, Okhla
              Estate Marg, Tughlakabad Extension, Alaknanda, New Delhi - 110019
              <br />
              <strong>Registered Office:</strong> X-3458/7, Street-1, Raghubar
              Pura-2, Gandhi Nagar, Delhi - 110031
              <br />
              <strong>Direct Contact:</strong> +91 98185 55220 •
              mithlaenterprises11@gmail.com (Mon–Sat, 10:30 AM – 7:00 PM IST)
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <a
              href="https://wa.me/919818555220"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-5 py-3 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-wider hover:bg-[#1C1A18] transition-colors inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Studio
            </a>
            <Link
              href="/fabrics"
              className="min-h-[46px] px-5 py-3 border border-[#7A7165] text-[#E6E2D8] font-mono text-xs uppercase tracking-wider hover:bg-[#282522] transition-colors inline-flex items-center"
            >
              Browse Bolts
            </Link>
          </div>
        </section>

        <EditorialFaq
          eyebrow="About Our Studio"
          heading="Lineage & Ordering FAQs"
          items={[
            {
              question: "How are Fabriclicious and Mithila Enterprises related?",
              defaultOpen: true,
              answer: (
                <p>
                  Fabriclicious is the retail cutting studio of{" "}
                  <strong>Mithila Enterprises (Est. 1984, New Delhi)</strong>.
                  Buy 0.5m–19.9m single-bolt cuts here (with automatic{" "}
                  <strong>15% off on 10.0m+</strong>), or visit{" "}
                  <a
                    href="https://mithilaenterprises.co.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#1C1A18] hover:text-pine"
                  >
                    mithilaenterprises.co.in
                  </a>{" "}
                  for 20m+ fresh sealed rolls and export surplus wholesale lots.
                </p>
              ),
            },
            {
              question: "Can I see a bolt in daylight before ordering meters?",
              answer: (
                <p>
                  Yes. Request a free 15-second natural daylight video on{" "}
                  <a
                    href="https://wa.me/919818555220"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#1C1A18] hover:text-pine"
                  >
                    WhatsApp (+91 98185 55220)
                  </a>
                  , or order a{" "}
                  <Link href="/swatches" className="underline text-[#1C1A18] hover:text-pine">
                    10×10 cm daylight swatch
                  </Link>{" "}
                  (100% credited on orders of 2.0m+).
                </p>
              ),
            },
            {
              question: "Do you provide proper GST invoices for boutiques?",
              answer: (
                <p>
                  Yes — every domestic order generates a sequential CGST Rule 46
                  tax invoice (flat 5% GST on unstitched Chapters 50–60 fabrics)
                  supporting full boutique input-tax credit, downloadable right
                  from your account.
                </p>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
