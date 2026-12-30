import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — Fractional Yardage & Swatch Credits",
  description:
    "Commercial terms governing continuous single-bolt fabric cuts (0.5m–19.9m), 15-minute soft holds, swatch credit redemption, and GST/Export LUT billing.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1F1D1A] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-[#DFDAD0] pb-6">
          <p className="font-mono text-xs uppercase tracking-widest text-[#69645B]">
            Mithila Enterprises • Retail Division Terms
          </p>
          <h1 className="font-serif text-4xl tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm text-[#524E47] leading-relaxed">
            These terms govern retail purchases on{" "}
            <strong>fabriclicious.com</strong>, operated by Mithila Enterprises
            (GSTIN 07AGUPM2548P1ZH, Reg. Office: X-3458/7, Street-1, Raghubar
            Pura-2, Gandhi Nagar, Delhi - 110031).
          </p>
        </header>

        <section className="bg-[#FCFAF6] border border-[#DFDAD0] p-6 space-y-4 text-sm text-[#524E47] leading-relaxed">
          <h2 className="font-serif text-xl text-[#1F1D1A]">
            1. Retail Cut Window (0.5m – 19.9m) &amp; Wholesale Handoff (20m+)
          </h2>
          <p>
            Fabriclicious sells continuous single-bolt retail cuts between 0.5m
            and 19.9m in 0.1m increments (with an automatic 15% discount on
            combined 10.0m–19.9m orders), 10×10 cm daylight swatches, and
            fixed-length &lt; 0.8m remnants. Orders of 20.0m or more are
            fulfilled under wholesale terms at{" "}
            <a
              href="https://mithilaenterprises.co.in"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#1F1D1A]"
            >
              mithilaenterprises.co.in
            </a>
            .
          </p>

          <h2 className="font-serif text-xl text-[#1F1D1A] pt-2">
            2. Textile Tolerances &amp; Swatch Credits
          </h2>
          <p>
            Natural and cellulosic woven textiles carry an industry-standard
            ±5% GSM and ±2% width variance across ambient humidity shifts. Paid
            swatch orders (₹149 single / ₹599 5-swatch box) earn 100% store
            credit valid for 180 days on fabric orders of 2.0 meters or more;
            swatch credits have no cash surrender value.
          </p>

          <h2 className="font-serif text-xl text-[#1F1D1A] pt-2">
            3. Cancellations, Defects &amp; Governing Law
          </h2>
          <p>
            Pre-cut cancellations and 14-day defect claims follow our{" "}
            <Link href="/returns" className="underline text-[#1F1D1A]">
              Cut-Goods Return Policy
            </Link>
            . International buyers are responsible for destination import VAT,
            duties, and carrier clearance fees as disclosed at checkout and on{" "}
            <Link href="/shipping" className="underline text-[#1F1D1A]">
              /shipping
            </Link>
            . All disputes are subject to the exclusive jurisdiction of the
            courts of New Delhi, India.
          </p>
        </section>
      </div>
    </div>
  );
}
