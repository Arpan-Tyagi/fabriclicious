import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { requireCustomer } from "@/lib/dal/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  SUPPLIER_GSTIN,
  SUPPLIER_LEGAL_NAME,
  SUPPLIER_REGISTERED_ADDRESS,
  VERBATIM_RULE46_EXPORT_LUT_ENDORSEMENT,
} from "@/lib/services/gstInvoice";
import { formatMoneyFromPaise } from "@/lib/domain/orderPricing";

export const metadata: Metadata = {
  title: "CGST Rule 46 Tax Invoice",
  robots: { index: false, follow: false },
};

export default async function TaxInvoiceDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  let session;
  try {
    session = await requireCustomer();
  } catch {
    redirect("/login?redirect=/account");
  }

  const { orderId } = await params;
  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) notFound();
  if (session.role !== "admin" && order.user_id !== session.id) {
    notFound();
  }

  const items = Array.isArray(order.order_items)
    ? (order.order_items as Array<Record<string, unknown>>)
    : [];
  const isExport = Boolean(order.is_export_lut);

  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white border border-[#7A7165] p-8 md:p-12 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#CBC4B5] pb-6">
          <div className="space-y-2">
            <BrandLogo
              variant="horizontal"
              showTagline
              imgClassName="h-9 w-9 shrink-0 object-contain"
            />
            <p className="font-mono text-xs uppercase tracking-widest text-[#59534B] pt-1">
              {isExport
                ? "Commercial Export Invoice (Form GST RFD-11 LUT)"
                : "Tax Invoice (CGST Rule 46 — GST 2.0)"}
            </p>
            <h1 className="font-serif text-2xl mt-1">{SUPPLIER_LEGAL_NAME}</h1>
            <p className="text-xs text-[#544E46] mt-1 max-w-md">
              {SUPPLIER_REGISTERED_ADDRESS}
            </p>
            <p className="font-mono text-xs font-semibold mt-1">
              GSTIN: {SUPPLIER_GSTIN} • State Code: 07 (Delhi)
            </p>
          </div>

          <div className="font-mono text-xs text-right space-y-1 tabular-nums">
            <p className="font-semibold text-sm">
              Invoice No: {String(order.invoice_number || "FL/26-27/PENDING")}
            </p>
            <p>Order Ref: {String(order.order_number || order.id)}</p>
            <p>
              Date: {String(order.created_at || "").slice(0, 10)}
            </p>
            <p>Reverse Charge: No</p>
          </div>
        </div>

        {isExport && (
          <div className="p-3.5 bg-[#DDD8CD] border border-[#7A7165] font-mono text-[11px] leading-relaxed">
            {VERBATIM_RULE46_EXPORT_LUT_ENDORSEMENT}
          </div>
        )}

        <div className="text-xs space-y-1">
          <p className="font-mono uppercase text-[#59534B]">Billed &amp; Shipped To</p>
          <p className="font-semibold text-sm">{String(order.customer_name || "")}</p>
          <p className="text-[#544E46]">
            Place of Supply: {String(order.destination_country || "IN")} (State Code{" "}
            {String(order.destination_state_code || "07")})
          </p>
          {order.buyer_gstin && (
            <p className="font-mono">Buyer GSTIN / Tax ID: {String(order.buyer_gstin)}</p>
          )}
        </div>

        <table className="w-full text-xs border-collapse border border-[#CBC4B5]">
          <thead className="bg-[#DDD8CD] font-mono">
            <tr>
              <th className="p-2.5 text-left border border-[#CBC4B5]">Description</th>
              <th className="p-2.5 text-left border border-[#CBC4B5]">HSN</th>
              <th className="p-2.5 text-right border border-[#CBC4B5]">Qty</th>
              <th className="p-2.5 text-right border border-[#CBC4B5]">Taxable</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {items.map((it) => (
              <tr key={String(it.id)}>
                <td className="p-2.5 border border-[#CBC4B5] font-sans">
                  {String(it.title_snapshot || "Fabric")}
                  {it.roll_code ? ` (Bolt ${String(it.roll_code)} / Lot ${String(it.dye_lot || "")})` : ""}
                </td>
                <td className="p-2.5 border border-[#CBC4B5]">
                  {String(it.hsn_code || "52081200")}
                </td>
                <td className="p-2.5 text-right border border-[#CBC4B5]">
                  {it.is_swatch
                    ? "1 PCS"
                    : `${(Number(it.length_dm || 10) / 10).toFixed(1)} MTR`}
                </td>
                <td className="p-2.5 text-right border border-[#CBC4B5]">
                  {formatMoneyFromPaise(Number(it.line_total_paise || 0), "INR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-1.5 font-mono text-xs tabular-nums">
          <div className="flex justify-between">
            <span>Gross Subtotal:</span>
            <span>{formatMoneyFromPaise(Number(order.subtotal_paise || 0), "INR")}</span>
          </div>
          {Number(order.trade_discount_paise || 0) > 0 && (
            <div className="flex justify-between text-[#4A5240]">
              <span>10m+ Trade Discount (15%):</span>
              <span>-{formatMoneyFromPaise(Number(order.trade_discount_paise), "INR")}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Freight &amp; Packaging:</span>
            <span>{formatMoneyFromPaise(Number(order.shipping_paise || 0), "INR")}</span>
          </div>
          {!isExport ? (
            <>
              <div className="flex justify-between">
                <span>CGST (2.5%):</span>
                <span>{formatMoneyFromPaise(Number(order.cgst_paise || 0), "INR")}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (2.5%):</span>
                <span>{formatMoneyFromPaise(Number(order.sgst_paise || 0), "INR")}</span>
              </div>
              <div className="flex justify-between">
                <span>IGST (5.0%):</span>
                <span>{formatMoneyFromPaise(Number(order.igst_paise || 0), "INR")}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-[#4A5240]">
              <span>IGST (0% Export LUT):</span>
              <span>₹0.00</span>
            </div>
          )}
          {Number(order.swatch_credit_paise || 0) > 0 && (
            <div className="flex justify-between text-[#4A5240]">
              <span>Swatch Credit Applied:</span>
              <span>-{formatMoneyFromPaise(Number(order.swatch_credit_paise), "INR")}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-sm border-t border-[#7A7165] pt-2">
            <span>Net Paid:</span>
            <span>₹{Number(order.total_amount || 0).toFixed(2)}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-[#CBC4B5] flex items-center justify-between text-xs">
          <Link href="/account" className="font-mono underline text-[#5C4D3E]">
            &larr; Back to Account
          </Link>
          <span className="font-mono text-[#59534B]">
            Use browser Print (Ctrl/Cmd+P) to save PDF
          </span>
        </div>
      </div>
    </div>
  );
}
