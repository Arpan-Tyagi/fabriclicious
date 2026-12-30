import type { Metadata } from "next";
import { getOptionalSession } from "@/lib/dal/auth";
import { getEffectiveUsdInrRate } from "@/lib/dal/catalog";
import { createAdminClient } from "@/lib/supabase/admin";
import { CheckoutClient } from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — Single-Bolt Reservation",
  description:
    "Complete your continuous single-bolt fabric or swatch order with 15-minute soft-hold bolt reservation, GST 2.0 / Export LUT invoicing, and Razorpay protection.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const [session, effectiveInrPerUsd] = await Promise.all([
    getOptionalSession(),
    getEffectiveUsdInrRate(),
  ]);

  let walletBalancePaise = 0;
  if (session) {
    try {
      const admin = createAdminClient();
      const { data: wallet } = await admin
        .from("swatch_credit_wallets")
        .select("balance_paise")
        .eq("user_id", session.id)
        .maybeSingle();
      walletBalancePaise = Number(wallet?.balance_paise || 0);
    } catch {
      walletBalancePaise = 0;
    }
  }

  return (
    <CheckoutClient
      initialCustomer={{
        name: session?.fullName || "",
        email: session?.email || "",
        phone: session?.phone || "",
        isAuthenticated: Boolean(session),
      }}
      walletBalancePaise={walletBalancePaise}
      serverEffectiveInrPerUsd={effectiveInrPerUsd}
    />
  );
}
