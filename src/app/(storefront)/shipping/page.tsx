import type { Metadata } from "next";
import Link from "next/link";
import { EditorialFaq } from "@/components/EditorialFaq";

export const metadata: Metadata = {
  title: "Shipping Rates, 85 cm Boxed-Core Packaging & 2026 Customs",
  description:
    "Transparent domestic India and DHL Express international fabric shipping rates, 84–85 cm double-fold boxed kraft-core packaging, and 2026 US/EU/UK/UAE customs disclosures.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="space-y-3 border-b border-[#CBC4B5] pb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Okhla Dispatch Studio • New Delhi 110019
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl tracking-tight">
            Shipping Rates, Archival Packaging &amp; Cross-Border Customs
          </h1>
          <p className="text-sm text-[#544E46] leading-relaxed">
            Every swatch portfolio and continuous fabric cut is inspected under
            5500K daylight and dispatched from our Okhla Estate Marg warehouse
            within <strong>24 hours for swatches</strong> and{" "}
            <strong>24–48 business hours for continuous yardage</strong>.
          </p>
        </header>

        {/* Transparent Rate Table */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl">
            1. Transparent Domestic &amp; International Shipping Rates
          </h2>
          <div className="overflow-x-auto border border-[#CBC4B5] bg-[#EAE6DD]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#DDD8CD] font-mono">
                <tr>
                  <th className="p-3 border-b border-[#CBC4B5]">Service Tier</th>
                  <th className="p-3 border-b border-[#CBC4B5]">Order Value</th>
                  <th className="p-3 border-b border-[#CBC4B5]">Shipping Fee</th>
                  <th className="p-3 border-b border-[#CBC4B5]">Estimated Transit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBC4B5] font-mono tabular-nums">
                <tr>
                  <td className="p-3 font-sans font-medium">India — Swatches Only</td>
                  <td className="p-3">Under ₹1,999</td>
                  <td className="p-3">₹49.00</td>
                  <td className="p-3">2–4 business days</td>
                </tr>
                <tr>
                  <td className="p-3 font-sans font-medium">India — Continuous Yardage</td>
                  <td className="p-3">Under ₹1,999</td>
                  <td className="p-3">₹149.00</td>
                  <td className="p-3">1–2 days NCR • 2–4 days Metros • 4–6 days ROI</td>
                </tr>
                <tr className="bg-[#D9D2C4]/50">
                  <td className="p-3 font-sans font-semibold text-[#4A5240]">India — Free Insured Express</td>
                  <td className="p-3">&ge; ₹1,999.00</td>
                  <td className="p-3 font-semibold text-[#4A5240]">FREE (₹0)</td>
                  <td className="p-3">2–4 business days</td>
                </tr>
                <tr>
                  <td className="p-3 font-sans font-medium">International — DHL Express (PLT)</td>
                  <td className="p-3">Under $250 USD</td>
                  <td className="p-3">$28.00 USD</td>
                  <td className="p-3">4–7 business days worldwide</td>
                </tr>
                <tr className="bg-[#D9D2C4]/50">
                  <td className="p-3 font-sans font-semibold text-[#4A5240]">International — Free DHL Express</td>
                  <td className="p-3">&ge; $250.00 USD</td>
                  <td className="p-3 font-semibold text-[#4A5240]">FREE ($0)</td>
                  <td className="p-3">4–7 business days worldwide</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 84-85 cm Double-Fold Boxed Core Packaging Standard */}
        <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-4">
          <h2 className="font-serif text-2xl">
            2. Why Cuts Over 3.0m Ship on 84–85 cm Double-Fold Boxed Kraft Cores
          </h2>
          <p className="text-sm text-[#544E46] leading-relaxed">
            Rolling 148–150 cm wide apparel cloth open-width produces 155–157 cm
            cylindrical tubes that trigger DHL Express&apos;s January 2026{" "}
            <strong>&gt; 100 cm Oversize Piece</strong> and{" "}
            <strong>Cylindrical Non-Conveyable</strong> surcharges while
            inflating volumetric weight.
          </p>
          <ul className="list-disc pl-5 text-xs text-[#544E46] space-y-2 leading-relaxed">
            <li>
              <strong>0.5m – 3.0m Cuts:</strong> Tissue-interleaved inside a
              rigid 35×26×5–7 cm corrugated archival box so selvedges never
              crush.
            </li>
            <li>
              <strong>3.1m – 19.9m Cuts (Included Standard):</strong> Cleanly
              book-folded once along the center grain onto an{" "}
              <strong>84–85 cm kraft core</strong> encased inside a square
              corrugated outer carton (longest side strictly &le; 100 cm),
              reducing volumetric weight by 29%–35% with zero carrier oversize
              penalty.
            </li>
            <li>
              <strong>Optional Couture Open-Width Boxed Tube (+₹2,500):</strong>{" "}
              Selectable at checkout for delicate bias-cut silks or high-pile
              velvets that must travel full 155 cm open-width.
            </li>
          </ul>
        </section>

        {/* 2026 Global Customs & De Minimis Matrix */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl">
            3. 2026 International Customs, De Minimis &amp; Export LUT Rules
          </h2>
          <p className="text-xs text-[#544E46] leading-relaxed">
            All international orders export from New Delhi zero-rated for Indian
            tax (<strong>0% IGST under Form GST RFD-11 LUT</strong>) with
            DHL Paperless Trade (PLT) commercial invoices and 8-digit ITC-HS
            codes. Destination import duties and VAT apply as follows:
          </p>

          <div className="overflow-x-auto border border-[#CBC4B5] bg-[#EAE6DD]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#DDD8CD] font-mono">
                <tr>
                  <th className="p-3 border-b border-[#CBC4B5]">Destination</th>
                  <th className="p-3 border-b border-[#CBC4B5]">2026 Customs &amp; VAT Regime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBC4B5] text-[#544E46]">
                <tr>
                  <td className="p-3 font-mono font-semibold text-[#1C1A18]">United States</td>
                  <td className="p-3">
                    The $800 Section 321 de minimis exemption was suspended on
                    August 29, 2025. All commercial textile parcels are assessed
                    applicable US HTS Chapter 50–60 import duty and DHL
                    clearance fees prior to delivery.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-semibold text-[#1C1A18]">European Union</td>
                  <td className="p-3">
                    The €150 duty relief was abolished on July 1, 2026 (Council
                    Regulation (EU) 2026/382). Consignments &le; €150 carry a €3
                    flat customs duty per tariff-classification item plus
                    member-state import VAT; invoices include mandatory EU
                    3-PID identifiers.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-semibold text-[#1C1A18]">United Kingdom</td>
                  <td className="p-3">
                    Direct B2C retail orders &gt; £135 (or UK VAT-registered B2B
                    orders supplying a valid GB VAT ID) clear import VAT and
                    textile duty at the UK border via DHL Express. Orders under
                    £135 require seller NETP VAT collection and are paused until
                    UK VAT registration activates.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-semibold text-[#1C1A18]">UAE (Dubai)</td>
                  <td className="p-3">
                    Under Dubai Customs Notice 16/2026 (August 3, 2026),
                    e-commerce parcels up to AED 1,000 CIF qualify for Dubai
                    customs duty relief; 5% UAE import VAT and standard
                    declaration fees apply.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-semibold text-[#1C1A18]">Australia &amp; Canada</td>
                  <td className="p-3">
                    Australia: A$1,000 import threshold. Canada: CAD 20 courier
                    de minimis threshold (Canadian GST/HST and textile duty
                    collected by DHL prior to delivery).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <div className="bg-[#DDD8CD] border border-[#CBC4B5] p-5 text-xs flex flex-wrap items-center justify-between gap-4">
          <span>
            Need <strong>20m+ wholesale rolls</strong>, sea/air freight quotes,
            or FOB Delhi export documentation?
          </span>
          <a
            href="https://mithilaenterprises.co.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono uppercase tracking-wider underline text-[#1C1A18]"
          >
            Mithila Enterprises Trade Desk &rarr;
          </a>
        </div>

        <EditorialFaq
          eyebrow="Shipping & Customs"
          heading="Packaging & Delivery FAQs"
          items={[
            {
              question: "When does my fabric order leave the Okhla warehouse?",
              defaultOpen: true,
              answer: (
                <p>
                  Swatches-only orders ship within <strong>24 business hours</strong>{" "}
                  (flat ₹49). Continuous single-bolt yardage orders are
                  inspected, sheared, and dispatched within{" "}
                  <strong>24–48 business hours</strong>.
                </p>
              ),
            },
            {
              question: "How do I qualify for free insured shipping?",
              answer: (
                <p>
                  Domestic India orders of <strong>₹1,999 or more</strong> ship
                  free. International DHL Express orders of{" "}
                  <strong>$250 USD or more</strong> ship free worldwide.
                </p>
              ),
            },
            {
              question: "Will double-folding over 3.0m crease my fabric?",
              answer: (
                <p>
                  No. Cuts above 3.0m are softly book-folded once along the
                  center grain onto an <strong>84–85 cm kraft core</strong>{" "}
                  inside a square carton (&le; 100 cm) to prevent hard creases
                  and avoid DHL Express oversize fees. Delicate silks/velvets
                  can upgrade to an open-width boxed tube (+₹2,500) at checkout.
                </p>
              ),
            },
            {
              question: "Are international customs duties included at checkout?",
              answer: (
                <p>
                  Exports ship at <strong>0% Indian IGST under Form RFD-11 LUT</strong>{" "}
                  with 8-digit ITC-HS codes. Destination import VAT or customs
                  duties (under 2026 US, EU, UK, and UAE rules) are collected by
                  DHL Express on arrival.
                </p>
              ),
            },
          ]}
        />

        <p className="text-xs text-[#59534B]">
          Questions before ordering?{" "}
          <Link href="/contact" className="underline text-[#1C1A18]">
            Contact our Okhla cutting desk
          </Link>{" "}
          or review our{" "}
          <Link href="/returns" className="underline text-[#1C1A18]">
            Cut-Goods Return Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
