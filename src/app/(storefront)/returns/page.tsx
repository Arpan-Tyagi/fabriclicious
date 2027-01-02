import type { Metadata } from "next";
import Link from "next/link";
import { EditorialFaq } from "@/components/EditorialFaq";

export const metadata: Metadata = {
  title: "Cut-Goods Cancellation & 14-Day Defect Return Policy",
  description:
    "Plain-English pre-cut cancellation rules and 14-day weave/dye-lot defect replacement or Section 34 GST refund guarantee.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPolicyPage() {
  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="space-y-3 border-b border-[#CBC4B5] pb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Plain-English Cut-Goods Policy
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl tracking-tight">
            Cancellations, Returns &amp; 14-Day Quality Guarantee
          </h1>
          <p className="text-sm text-[#544E46] leading-relaxed">
            Because fractional yardage is severed from a continuous master bolt
            specifically to your pattern length, our return rules depend cleanly
            on one physical milestone: whether shears have touched your reserved
            bolt (Before Cutting vs. Cut in Progress).
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 space-y-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[#4A5240] font-semibold">
              Stage 01 • Before Cutting (PENDING_CUT)
            </span>
            <h2 className="font-serif text-2xl">
              100% Free Pre-Cut Cancellation
            </h2>
            <p className="text-xs text-[#544E46] leading-relaxed">
              Any continuous cut order or swatch tray can be cancelled in full
              with <strong>zero restocking fee</strong> at any point before your
              cut slip transitions to Cut in Progress on our Okhla cutting
              table. Your reserved decimeters return atomically to the source
              bolt and a 100% refund (plus restored Swatch Wallet credit) is
              initiated immediately.
            </p>
          </section>

          <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 space-y-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[#6E5443] font-semibold">
              Stage 02 • After Cutting (PHYSICALLY_CUT)
            </span>
            <h2 className="font-serif text-2xl">
              Why Custom Cuts Require Sampling First
            </h2>
            <p className="text-xs text-[#544E46] leading-relaxed">
              Once a 1.7m or 3.5m piece is cut from a master bolt, it cannot be
              rejoined to the roll. Change-of-mind returns are therefore not
              accepted on custom-cut yardage or 10×10 cm swatches. To eliminate
              guesswork before cutting, order a{" "}
              <Link href="/swatches" className="underline text-[#1C1A18]">
                100% credited daylight swatch
              </Link>{" "}
              or request a{" "}
              <Link href="/contact" className="underline text-[#1C1A18]">
                free 15-second WhatsApp bolt video
              </Link>
              .
            </p>
          </section>
        </div>

        <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-4">
          <h2 className="font-serif text-2xl">
            14-Day Mill Defect, GSM &amp; Dye-Lot Guarantee
          </h2>
          <p className="text-xs text-[#544E46] leading-relaxed">
            Inspect your fabric before pre-washing, cutting, or fusing
            interfacing. Report any issue within <strong>14 calendar days</strong>{" "}
            of delivery via{" "}
            <Link href="/contact" className="underline text-[#1C1A18]">
              /contact
            </Link>{" "}
            or WhatsApp (<strong>+91 98185 55220</strong>) with daylight photos
            if your parcel arrives with:
          </p>
          <ul className="list-disc pl-5 text-xs text-[#544E46] space-y-1.5">
            <li>Unflagged slub breaks, weaving holes, or mill oil/dye stains;</li>
            <li>
              Measured length shorter than invoiced, or GSM / usable panna width
              outside our stated ±5% tolerance;
            </li>
            <li>
              Two discontinuous pieces sent without written approval, or a dye
              lot mismatched from your confirmed order item.
            </li>
          </ul>
          <p className="text-xs text-[#1C1A18] font-medium pt-1">
            Remedy: We arrange free reverse courier pickup and either dispatch a
            verified unbroken replacement cut or issue a 100% refund backed by a
            statutory Section 34 GST Credit Note within 5 business days.
          </p>
        </section>

        <EditorialFaq
          eyebrow="Returns & Refunds"
          heading="Cancellation & Defect FAQs"
          items={[
            {
              question: "Can I cancel my order after placing it?",
              defaultOpen: true,
              answer: (
                <p>
                  Yes — you can cancel for a <strong>100% full refund</strong>{" "}
                  with zero fee any time before your order moves to{" "}
                  <strong>Cut in Progress</strong> on our Okhla cutting table.
                </p>
              ),
            },
            {
              question: "Why can't I return custom-cut fabric for change of mind?",
              answer: (
                <p>
                  Fractional lengths (like 1.7m or 3.4m) are physically cut from
                  a continuous master bolt specifically for your order and
                  cannot be rejoined. Order a{" "}
                  <Link href="/swatches" className="underline text-[#1C1A18] hover:text-pine">
                    100% credited 10×10 cm swatch
                  </Link>{" "}
                  first whenever shade or hand-feel is critical.
                </p>
              ),
            },
            {
              question: "How long does a verified defect refund take?",
              answer: (
                <p>
                  Once inspected photos confirm a mill defect, wrong dye lot, or
                  GSM/width variance beyond ±5%, we arrange free reverse pickup
                  and issue your replacement or statutory{" "}
                  <strong>Section 34 GST Credit Note refund</strong> within 5
                  business days.
                </p>
              ),
            },
            {
              question: "Are my swatch credits restored if I cancel pre-cut?",
              answer: (
                <p>
                  Yes. Any redeemed Swatch Wallet credit is automatically
                  restored to your account balance alongside your original
                  payment refund when a pre-cut order is cancelled.
                </p>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
