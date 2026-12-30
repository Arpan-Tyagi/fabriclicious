import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, FileText, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Order Confirmed — Single-Bolt Cut Reserved",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; invoice?: string; voucher?: string }>;
}) {
  const params = await searchParams;
  const orderNumber = params.order || "FAB-2026-CONFIRMED";
  const invoiceNumber = params.invoice || "FL/26-27/00001";
  const swatchVoucher = params.voucher || null;

  return (
    <div className="min-h-[78svh] bg-[#E6E2D8] text-[#1C1A18] py-16 px-6">
      <div className="max-w-2xl mx-auto bg-[#EAE6DD] border border-[#CBC4B5] p-8 md:p-12 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#D9D2C4] text-[#4A5240] font-mono text-xs uppercase tracking-wider">
          <CheckCircle2 className="w-4 h-4" /> Single-Bolt Cut Committed
        </div>

        <h1 className="font-serif text-3xl md:text-4xl tracking-tight">
          Thank you. Your fabric is queued on our Okhla cutting table.
        </h1>

        <p className="text-sm text-[#544E46] leading-relaxed">
          Every continuous cut is relaxed before measuring, inspected under
          5500K daylight for weave and dye-lot continuity, and packed from our
          Okhla Estate Marg studio within 24–48 business hours.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#DDD8CD] border border-[#CBC4B5] p-5 font-mono text-xs">
          <div>
            <span className="block text-[10px] uppercase text-[#59534B]">
              Order Reference
            </span>
            <span className="text-sm font-medium text-[#1C1A18] tabular-nums">
              {orderNumber}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-[#59534B]">
              CGST Rule 46 Tax Invoice
            </span>
            <span className="text-sm font-medium text-[#1C1A18] tabular-nums">
              {invoiceNumber}
            </span>
          </div>
        </div>

        {swatchVoucher && (
          <div className="bg-[#D9D2C4] border border-[#5C4D3E]/30 p-5 space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-wider text-[#4A5240] font-semibold">
              100% Swatch Credit Voucher Unlocked
            </p>
            <p className="font-mono text-lg text-[#1C1A18] font-semibold">
              {swatchVoucher}
            </p>
            <p className="text-xs text-[#544E46]">
              Redeem this code at checkout on any continuous fabric order of
              2.0 meters or more within 180 days (also saved automatically to
              your Swatch Wallet if signed in).
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/account"
            className="min-h-[44px] px-6 py-3 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-wider hover:bg-[#1C1A18] transition-colors inline-flex items-center gap-2"
          >
            <FileText className="w-3.5 h-3.5" /> View Order &amp; Cut Slip
          </Link>
          <a
            href={`https://wa.me/919818555220?text=${encodeURIComponent(
              `Hello Fabriclicious Okhla Cutting Desk — checking on my confirmed order ${orderNumber}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-6 py-3 border border-[#7A7165] text-[#1C1A18] font-mono text-xs uppercase tracking-wider hover:border-[#1C1A18] transition-colors inline-flex items-center gap-2"
          >
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Cutting Desk
          </a>
        </div>
      </div>
    </div>
  );
}
