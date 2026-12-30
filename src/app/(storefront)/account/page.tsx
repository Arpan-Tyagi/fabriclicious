import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomerAccountDashboard } from "@/lib/dal/orders";
import { formatMoneyFromPaise } from "@/lib/domain/orderPricing";
import { signOutAction } from "../login/actions";

export const metadata: Metadata = {
  title: "Maker Account — Orders, Cut Slips & Swatch Wallet",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  let dashboard;
  try {
    dashboard = await getCustomerAccountDashboard();
  } catch {
    redirect("/login?redirect=/account");
  }

  const { session, orders, wallet, vouchers } = dashboard;
  const walletBalancePaise = Number(wallet?.balance_paise || 0);

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1F1D1A] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Account Identity & Swatch Wallet Header */}
        <section className="bg-[#FCFAF6] border border-[#DFDAD0] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs uppercase tracking-widest text-[#69645B]">
                Maker Account
              </span>
              <span className="font-mono text-xs px-2.5 py-0.5 bg-[#EFECE4] text-[#1F1D1A] border border-[#DFDAD0] tabular-nums">
                {session.customerCode}
              </span>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl tracking-tight">
              {session.fullName ||
                (session.email ? session.email.split("@")[0] : "Valued Maker")}
            </h1>
            <p className="text-xs text-[#524E47] font-mono">
              {session.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="bg-[#E5ECE8] border border-[#2D4239]/30 px-5 py-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#2C5A43]">
                100% Swatch Credit Wallet
              </p>
              <p className="font-mono text-2xl font-semibold text-[#1F1D1A] tabular-nums">
                {formatMoneyFromPaise(walletBalancePaise, "INR")}
              </p>
              <p className="text-[11px] text-[#524E47]">
                Auto-applies on &ge; 2.0m fabric orders
              </p>
            </div>

            <form action={signOutAction}>
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 border border-[#8B8478] text-xs font-mono uppercase tracking-wider text-[#1F1D1A] hover:bg-[#EFECE4] transition-colors"
              >
                Sign Out
              </button>
            </form>
          </div>
        </section>

        {/* Active Swatch Vouchers */}
        {vouchers.length > 0 && (
          <section className="bg-[#FCFAF6] border border-[#DFDAD0] p-6 space-y-3">
            <h2 className="font-serif text-xl">Swatch Credit Vouchers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {vouchers.map((v: Record<string, unknown>) => (
                <div
                  key={String(v.code)}
                  className="p-3.5 bg-[#EFECE4] border border-[#DFDAD0] flex items-center justify-between font-mono text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#1F1D1A]">
                      {String(v.code)}
                    </p>
                    <p className="text-[11px] text-[#69645B]">
                      Status: {String(v.status)}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[#2C5A43]">
                    {formatMoneyFromPaise(Number(v.amount_paise || 0), "INR")}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Order History, Bolt/Dye-Lot Codes & Rule 46 Invoices */}
        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#DFDAD0] pb-3">
            <h2 className="font-serif text-2xl md:text-3xl">
              Orders, Bolt Cut Slips &amp; Tax Invoices
            </h2>
            <Link
              href="/fabrics"
              className="text-xs font-mono uppercase tracking-wider underline text-[#2D4239]"
            >
              Browse Bolts &rarr;
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="bg-[#FCFAF6] border border-[#DFDAD0] p-10 text-center space-y-4">
              <p className="font-serif text-xl">
                You have not placed a continuous cut or swatch order yet.
              </p>
              <p className="text-xs text-[#524E47] max-w-md mx-auto">
                Start with a 5-swatch daylight portfolio (₹599 — 100% credited
                back on your first 2.0m+ order) or order continuous cuts from
                0.5m.
              </p>
              <div className="flex justify-center gap-3">
                <Link
                  href="/swatches"
                  className="min-h-[44px] px-5 py-2.5 bg-[#2D4239] text-[#F7F5F0] text-xs font-mono uppercase tracking-wider inline-flex items-center"
                >
                  Order Swatches
                </Link>
                <Link
                  href="/fabrics"
                  className="min-h-[44px] px-5 py-2.5 border border-[#8B8478] text-xs font-mono uppercase tracking-wider inline-flex items-center"
                >
                  Shop Fabrics
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order: Record<string, unknown>) => {
                const orderItems = Array.isArray(order.order_items)
                  ? (order.order_items as Array<Record<string, unknown>>)
                  : [];
                const cutSlips = Array.isArray(order.cut_slips)
                  ? (order.cut_slips as Array<Record<string, unknown>>)
                  : [];

                return (
                  <article
                    key={String(order.id)}
                    className="bg-[#FCFAF6] border border-[#DFDAD0] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFDAD0] pb-3">
                      <div>
                        <p className="font-mono text-xs text-[#69645B] tabular-nums">
                          {String(order.order_number || order.id)} •{" "}
                          {order.invoice_number
                            ? `Invoice ${String(order.invoice_number)}`
                            : "Pending Payment"}
                        </p>
                        <p className="font-mono text-base font-semibold tabular-nums mt-0.5">
                          Total: ₹{Number(order.total_amount || 0).toFixed(2)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-[#EFECE4] border border-[#DFDAD0] font-mono text-xs uppercase">
                          {String(
                            order.tracking_status || order.status || "pending"
                          )}
                        </span>
                        {Boolean(order.is_paid) && (
                          <Link
                            href={`/account/invoices/${String(order.id)}`}
                            className="min-h-[38px] px-3.5 py-2 bg-[#2D4239] text-[#F7F5F0] font-mono text-xs uppercase tracking-wider inline-flex items-center"
                          >
                            Rule 46 Invoice
                          </Link>
                        )}
                      </div>
                    </div>

                    <ul className="space-y-2 text-sm">
                      {orderItems.map((item) => (
                        <li
                          key={String(item.id)}
                          className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
                        >
                          <span className="font-sans text-sm text-[#1F1D1A]">
                            {String(item.title_snapshot || "Fabric Cut")}
                          </span>
                          <span className="text-[#524E47] tabular-nums">
                            {item.is_swatch
                              ? "10×10 cm Swatch"
                              : `${(Number(item.length_dm || 10) / 10).toFixed(1)}m • Bolt ${String(item.roll_code || "Assigned")} • Lot ${String(item.dye_lot || "Verified")}`}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {cutSlips.length > 0 && (
                      <div className="pt-2 border-t border-[#DFDAD0] text-[11px] font-mono text-[#69645B]">
                        Cut-Table Status:{" "}
                        {cutSlips
                          .map(
                            (cs) =>
                              `${String(cs.roll_code)} (${String(cs.status)})`
                          )
                          .join(" • ")}{" "}
                        — Cancellations before PHYSICALLY_CUT return cleanly to
                        the bolt.
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
