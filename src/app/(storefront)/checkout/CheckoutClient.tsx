"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, PackageCheck, AlertCircle, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { usePreferencesStore } from "@/store/preferencesStore";
import {
  formatLengthFromDm,
  formatMoneyFromPaise,
  SWATCH_MIN_ELIGIBLE_CUT_DM,
} from "@/lib/domain/orderPricing";
import {
  calculateParcelVolumetricProfile,
  getCustomsRegimeDisclosure,
  type PackagingMode,
} from "@/lib/domain/textileLogistics";
import { trackBeginCheckout, trackPurchase } from "@/lib/analytics";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const INDIAN_STATES: Array<{ code: string; name: string }> = [
  { code: "07", name: "Delhi (NCT)" },
  { code: "27", name: "Maharashtra" },
  { code: "29", name: "Karnataka" },
  { code: "33", name: "Tamil Nadu" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "06", name: "Haryana" },
  { code: "24", name: "Gujarat" },
  { code: "19", name: "West Bengal" },
  { code: "36", name: "Telangana" },
  { code: "08", name: "Rajasthan" },
  { code: "03", name: "Punjab" },
  { code: "32", name: "Kerala" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "10", name: "Bihar" },
  { code: "21", name: "Odisha" },
  { code: "18", name: "Assam" },
  { code: "30", name: "Goa" },
  { code: "04", name: "Chandigarh" },
];

const COUNTRIES: Array<{ code: string; name: string }> = [
  { code: "IN", name: "India (Domestic Express — 5% GST)" },
  { code: "US", name: "United States (DHL Express — Export LUT 0% Indian Tax)" },
  { code: "AE", name: "United Arab Emirates (DHL Express — Export LUT)" },
  { code: "GB", name: "United Kingdom (DHL Express — Export LUT)" },
  { code: "DE", name: "Germany / EU (DHL Express — Export LUT)" },
  { code: "FR", name: "France / EU (DHL Express — Export LUT)" },
  { code: "IT", name: "Italy / EU (DHL Express — Export LUT)" },
  { code: "NL", name: "Netherlands / EU (DHL Express — Export LUT)" },
  { code: "AU", name: "Australia (DHL Express — Export LUT)" },
  { code: "CA", name: "Canada (DHL Express — Export LUT)" },
  { code: "SG", name: "Singapore (DHL Express — Export LUT)" },
];

interface CheckoutClientProps {
  initialCustomer: {
    name: string;
    email: string;
    phone: string;
    isAuthenticated: boolean;
  };
  walletBalancePaise: number;
  serverEffectiveInrPerUsd: number;
}

export function CheckoutClient({
  initialCustomer,
  walletBalancePaise,
  serverEffectiveInrPerUsd,
}: CheckoutClientProps) {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const { currency, lengthUnit, setCurrency } = usePreferencesStore();

  const [customerName, setCustomerName] = useState(initialCustomer.name);
  const [customerEmail, setCustomerEmail] = useState(initialCustomer.email);
  const [customerPhone, setCustomerPhone] = useState(initialCustomer.phone);
  const [countryCode, setCountryCode] = useState("IN");
  const [stateCode, setStateCode] = useState("07");
  const [customRegionName, setCustomRegionName] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [buyerGstin, setBuyerGstin] = useState("");
  const [packagingMode, setPackagingMode] =
    useState<PackagingMode>("standard_boxed_core");
  const [useWalletCredit, setUseWalletCredit] = useState(true);
  const [swatchVoucherCode, setSwatchVoucherCode] = useState("");
  const [customsAcknowledged, setCustomsAcknowledged] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (items.length > 0) {
      trackBeginCheckout(
        items.map((item) => ({
          item_id: item.variantId,
          item_name: item.title,
          item_variant: item.isSwatch ? "Swatch" : item.colorName,
          price: item.pricePerMeter,
          quantity: item.isSwatch ? 1 : item.lengthMeters,
        })),
        items.reduce(
          (s, i) =>
            s + (i.isSwatch ? 149 : (i.pricePerMeter * i.lengthDm) / 10),
          0
        )
      );
    }
  }, [items]);

  const selectedIndianState = useMemo(
    () => INDIAN_STATES.find((s) => s.code === stateCode) || INDIAN_STATES[0],
    [stateCode]
  );

  const quote = useMemo(() => {
    return useCartStore.getState().getQuote({
      destinationCountry: countryCode,
      destinationStateCode: stateCode,
      packagingMode,
      availableSwatchCreditPaise: useWalletCredit ? walletBalancePaise : 0,
      currency,
      effectiveInrPerUsd: serverEffectiveInrPerUsd,
    });
  }, [
    items,
    countryCode,
    stateCode,
    packagingMode,
    useWalletCredit,
    walletBalancePaise,
    currency,
    serverEffectiveInrPerUsd,
  ]);

  const parcelProfile = useMemo(
    () =>
      calculateParcelVolumetricProfile(
        items.map((i) => ({
          gsm: i.gsm || 180,
          widthCm: i.widthCm || 148,
          lengthDm: i.lengthDm,
          isSwatch: i.isSwatch,
        })),
        packagingMode
      ),
    [items, packagingMode]
  );

  const customs = useMemo(
    () =>
      getCustomsRegimeDisclosure({
        countryCode,
        goodsSubtotalPaise: quote.taxableGoodsPaise,
        buyerTaxId: buyerGstin,
      }),
    [countryCode, quote.taxableGoodsPaise, buyerGstin]
  );

  if (items.length === 0) {
    return (
      <div className="min-h-[70svh] bg-[#E6E2D8] py-20 px-6">
        <div className="max-w-xl mx-auto bg-[#EAE6DD] border border-[#CBC4B5] p-10 text-center space-y-5">
          <p className="font-mono text-xs uppercase tracking-widest text-[#59534B]">
            Cutting Table Bag Empty
          </p>
          <h1 className="font-serif text-3xl text-[#1C1A18]">
            No fabrics or swatches reserved yet
          </h1>
          <p className="text-sm text-[#544E46] leading-relaxed">
            Explore calibrated continuous bolts starting at 0.5 meters or order
            daylight-verified 10×10 cm swatches (100% credited on 2.0m+ fabric
            orders).
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/fabrics"
              className="px-6 py-3 bg-[#5C4D3E] text-[#E6E2D8] text-xs font-mono uppercase tracking-wider hover:bg-[#1C1A18] transition-colors"
            >
              Browse Fabric Archive
            </Link>
            <Link
              href="/swatches"
              className="px-6 py-3 border border-[#7A7165] text-[#1C1A18] text-xs font-mono uppercase tracking-wider hover:border-[#1C1A18] transition-colors"
            >
              Order Swatches
            </Link>
          </div>
        </div>
      </div>
    );
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (customs.blockedForDirectRetail) {
      setErrorMessage(customs.blockReason || "Order blocked by destination VAT rule.");
      return;
    }

    setIsSubmitting(true);
    try {
      const reserveResp = await fetch("/api/checkout/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          addressLine1,
          addressLine2,
          city,
          stateName:
            countryCode === "IN"
              ? selectedIndianState.name
              : customRegionName || countryCode,
          stateCode: countryCode === "IN" ? stateCode : "96",
          postalCode,
          countryCode,
          buyerGstin,
          packagingMode,
          currency,
          useWalletSwatchCredit: useWalletCredit,
          swatchVoucherCode,
          customsAcknowledged,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            boltId: i.boltId,
            lengthDm: i.lengthDm,
            isSwatch: i.isSwatch,
            isRemnant: Boolean(i.isRemnant),
          })),
        }),
      });

      const reserveData = await reserveResp.json();
      if (!reserveResp.ok) {
        throw new Error(reserveData.error || "Unable to reserve bolts.");
      }

      const completeVerification = async (paymentPayload: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const verifyResp = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: reserveData.orderId,
            razorpayOrderId: paymentPayload.razorpay_order_id,
            razorpayPaymentId: paymentPayload.razorpay_payment_id,
            razorpaySignature: paymentPayload.razorpay_signature,
          }),
        });
        const verifyData = await verifyResp.json();
        if (!verifyResp.ok) {
          throw new Error(verifyData.error || "Payment verification failed.");
        }

        trackPurchase(
          verifyData.orderNumber,
          items.map((item) => ({
            item_id: item.variantId,
            item_name: item.title,
            item_variant: item.isSwatch ? "Swatch" : item.colorName,
            price: item.pricePerMeter,
            quantity: item.isSwatch ? 1 : item.lengthMeters,
          })),
          quote.netPayablePaise / 100
        );

        clearCart();
        const qs = new URLSearchParams({
          order: verifyData.orderNumber,
          invoice: verifyData.invoiceNumber || "",
          ...(verifyData.swatchVoucherCode
            ? { voucher: verifyData.swatchVoucherCode }
            : {}),
        });
        router.push(`/checkout/success?${qs.toString()}`);
      };

      if (reserveData.isSimulatedGateway || !window.Razorpay) {
        await completeVerification({
          razorpay_order_id: reserveData.razorpayOrderId,
          razorpay_payment_id: `pay_sim_${Date.now()}`,
          razorpay_signature: "simulated_manual_capture",
        });
        return;
      }

      const rzp = new window.Razorpay({
        key: reserveData.razorpayKeyId,
        amount: reserveData.amountMinorUnits,
        currency: reserveData.currency,
        name: "Fabriclicious",
        description: `Single-Bolt Reservation ${reserveData.orderNumber}`,
        order_id: reserveData.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#5C4D3E" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await completeVerification(response);
          } catch (err) {
            setErrorMessage(
              err instanceof Error ? err.message : "Payment commit failed."
            );
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Checkout encountered an error."
      );
      setIsSubmitting(false);
    }
  }

  const fmt = (paise: number) =>
    formatMoneyFromPaise(paise, currency, serverEffectiveInrPerUsd);

  return (
    <div className="min-h-screen bg-[#E6E2D8] text-[#1C1A18] py-10 md:py-16 px-4 sm:px-6 lg:px-8">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />

      <div className="max-w-[1280px] mx-auto">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#CBC4B5] pb-5">
          <div>
            <Link
              href="/fabrics"
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#544E46] hover:text-[#1C1A18]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Continue Browsing Bolts
            </Link>
            <h1 className="font-serif text-3xl md:text-4xl tracking-tight mt-2">
              Single-Bolt Reservation &amp; Checkout
            </h1>
          </div>

          <div className="flex items-center gap-2 bg-[#DDD8CD] p-1 border border-[#7A7165]/50">
            <button
              type="button"
              onClick={() => setCurrency("INR")}
              className={`min-h-[38px] px-3 text-xs font-mono transition-colors ${
                currency === "INR"
                  ? "bg-[#5C4D3E] text-[#E6E2D8]"
                  : "text-[#1C1A18] hover:bg-[#EAE6DD]"
              }`}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`min-h-[38px] px-3 text-xs font-mono transition-colors ${
                currency === "USD"
                  ? "bg-[#5C4D3E] text-[#E6E2D8]"
                  : "text-[#1C1A18] hover:bg-[#EAE6DD]"
              }`}
            >
              $ USD
            </button>
          </div>
        </div>

        <form
          onSubmit={handleCheckoutSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          {/* Left Column: Customer, Destination, Packaging & Customs */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#CBC4B5] pb-3">
                <h2 className="font-serif text-xl">1. Contact &amp; Dispatch Details</h2>
                {!initialCustomer.isAuthenticated && (
                  <Link
                    href="/login?redirect=/checkout"
                    className="text-xs font-mono underline text-[#5C4D3E]"
                  >
                    Have an account? Sign in
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="checkout-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    Email (Invoice &amp; Swatch Credit) *
                  </label>
                  <input
                    id="checkout-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="maker@studio.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    id="checkout-phone"
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98185 55220"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>
              </div>
            </section>

            <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-5">
              <h2 className="font-serif text-xl border-b border-[#CBC4B5] pb-3">
                2. Delivery Address &amp; Statutory Tax Jurisdiction
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-country"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    Destination Country *
                  </label>
                  <select
                    id="checkout-country"
                    value={countryCode}
                    onChange={(e) => {
                      const next = e.target.value;
                      setCountryCode(next);
                      setCustomsAcknowledged(false);
                      if (next !== "IN") setCurrency("USD");
                      else setCurrency("INR");
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-line1"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    Street Address &amp; Building *
                  </label>
                  <input
                    id="checkout-line1"
                    name="address-line1"
                    type="text"
                    autoComplete="address-line1"
                    required
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="House / Studio No., Street, Locality"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-line2"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    Landmark / Suite (Optional)
                  </label>
                  <input
                    id="checkout-line2"
                    name="address-line2"
                    type="text"
                    autoComplete="address-line2"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    name="address-level2"
                    type="text"
                    autoComplete="address-level2"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>

                {countryCode === "IN" ? (
                  <div>
                    <label
                      htmlFor="checkout-state"
                      className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                    >
                      Indian State (Place of Supply) *
                    </label>
                    <select
                      id="checkout-state"
                      value={stateCode}
                      onChange={(e) => setStateCode(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st.code} value={st.code}>
                          {st.name} (Code {st.code})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="checkout-region"
                      className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                    >
                      State / Province / Emirate *
                    </label>
                    <input
                      id="checkout-region"
                      type="text"
                      required
                      value={customRegionName}
                      onChange={(e) => setCustomRegionName(e.target.value)}
                      placeholder="e.g. New York / Bavaria / Dubai"
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-postal"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    {countryCode === "IN" ? "6-Digit PIN Code *" : "Postal / ZIP Code *"}
                  </label>
                  <input
                    id="checkout-postal"
                    name="postal-code"
                    type="text"
                    autoComplete="postal-code"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder={countryCode === "IN" ? "110019" : "10013"}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm font-mono text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-gstin"
                    className="block text-xs font-mono uppercase tracking-wider text-[#544E46] mb-1.5"
                  >
                    {countryCode === "IN"
                      ? "Buyer GSTIN (Optional for B2B Input Credit)"
                      : countryCode === "GB"
                        ? "UK VAT ID (Optional GB B2B)"
                        : "Tax / EORI ID (Optional)"}
                  </label>
                  <input
                    id="checkout-gstin"
                    type="text"
                    value={buyerGstin}
                    onChange={(e) => setBuyerGstin(e.target.value.toUpperCase())}
                    placeholder={
                      countryCode === "IN" ? "07AAAAA0000A1Z5" : "Optional Tax ID"
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#7A7165] text-sm font-mono text-[#1C1A18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5C4D3E]"
                  />
                </div>
              </div>

              {/* 2026 Destination Customs & De Minimis Disclosure */}
              <div className="bg-[#DDD8CD] border border-[#CBC4B5] p-4 space-y-2.5">
                <p className="font-mono text-xs font-medium text-[#1C1A18]">
                  {customs.headline}
                </p>
                <p className="text-xs text-[#544E46] leading-relaxed">
                  {customs.regulatoryNotice}
                </p>
                <p className="font-mono text-[11px] text-[#59534B]">
                  Estimated Transit: {customs.estimatedTransitBusinessDays}
                </p>

                {customs.blockedForDirectRetail && (
                  <p className="text-xs font-medium text-[#8C332B] bg-white border border-[#8C332B]/40 p-3">
                    {customs.blockReason}
                  </p>
                )}

                {customs.requiresBuyerAck && !customs.blockedForDirectRetail && (
                  <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={customsAcknowledged}
                      onChange={(e) => setCustomsAcknowledged(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#5C4D3E]"
                    />
                    <span className="text-xs text-[#1C1A18]">
                      I understand this export shipment is zero-rated for Indian
                      GST under Form RFD-11 LUT and that destination import
                      duties/VAT and carrier clearance charges are payable at
                      import.
                    </span>
                  </label>
                )}
              </div>
            </section>

            {/* Archival Packaging & Volumetric Transparency */}
            <section className="bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#CBC4B5] pb-3">
                <PackageCheck className="w-4 h-4 text-[#5C4D3E]" />
                <h2 className="font-serif text-xl">
                  3. Archival Packaging &amp; Parcel Weight Model
                </h2>
              </div>

              {quote.totalCutDm > 30 ? (
                <div className="space-y-3">
                  <label className="flex items-start gap-3 p-3.5 border border-[#7A7165] bg-white cursor-pointer">
                    <input
                      type="radio"
                      name="packagingMode"
                      checked={packagingMode === "standard_boxed_core"}
                      onChange={() => setPackagingMode("standard_boxed_core")}
                      className="mt-1 accent-[#5C4D3E]"
                    />
                    <div className="text-xs space-y-1">
                      <p className="font-medium text-[#1C1A18]">
                        Standard 84–85 cm Double-Fold Book-Rolled Boxed Kraft Core (Included)
                      </p>
                      <p className="text-[#544E46]">
                        Cloth is book-folded once along the center grain onto a
                        rigid kraft core inside a square outer carton (&le; 100 cm),
                        preventing hard cross-folds while avoiding DHL &gt; 100 cm
                        Oversize &amp; cylindrical surcharges.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 border border-[#CBC4B5] bg-white cursor-pointer">
                    <input
                      type="radio"
                      name="packagingMode"
                      checked={packagingMode === "couture_open_width_tube"}
                      onChange={() => setPackagingMode("couture_open_width_tube")}
                      className="mt-1 accent-[#5C4D3E]"
                    />
                    <div className="text-xs space-y-1">
                      <p className="font-medium text-[#1C1A18]">
                        Couture Open-Width Boxed Tube (+{fmt(250000)} Carrier Oversize Fee)
                      </p>
                      <p className="text-[#544E46]">
                        Full 155 cm uncreased open-width core recommended only for
                        delicate bias silks or heavy pile velvets.
                      </p>
                    </div>
                  </label>
                </div>
              ) : (
                <p className="text-xs text-[#544E46]">
                  Orders up to 3.0 meters ship in our{" "}
                  <strong>{parcelProfile.packagingLabel}</strong> with acid-free
                  tissue interleaving.
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 font-mono text-xs bg-[#DDD8CD] p-3 border border-[#CBC4B5]">
                <div>
                  <span className="block text-[10px] uppercase text-[#59534B]">
                    Net Cloth Wt
                  </span>
                  <span className="tabular-nums font-medium">
                    {parcelProfile.netFabricKg.toFixed(2)} kg
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#59534B]">
                    Carton Dim
                  </span>
                  <span className="tabular-nums font-medium">
                    {parcelProfile.lengthCm}×{parcelProfile.widthCm}×
                    {parcelProfile.heightCm} cm
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#59534B]">
                    Volumetric
                  </span>
                  <span className="tabular-nums font-medium">
                    {parcelProfile.volumetricKg.toFixed(2)} kg
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#59534B]">
                    Billable Slab
                  </span>
                  <span className="tabular-nums font-medium">
                    {parcelProfile.billableKg.toFixed(1)} kg
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Order Summary, Swatch Credit & Manual-Capture CTA */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-[#EAE6DD] border border-[#CBC4B5] p-6 md:p-8 space-y-6">
            <div className="border-b border-[#CBC4B5] pb-4">
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#59534B]">
                15-Minute Single-Bolt Soft Hold
              </p>
              <h2 className="font-serif text-2xl mt-1">Cutting Table Summary</h2>
            </div>

            <ul className="divide-y divide-[#CBC4B5] max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="py-3 flex items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#1C1A18]">{item.title}</p>
                    <p className="font-mono text-xs text-[#59534B] tabular-nums">
                      {item.isSwatch
                        ? "10×10 cm Daylight Swatch (100% Credited)"
                        : item.isRemnant
                          ? `${formatLengthFromDm(item.lengthDm, lengthUnit)} Fixed Remnant (${item.rollCode || "Whole Piece"})`
                          : `${formatLengthFromDm(item.lengthDm, lengthUnit)} Continuous Cut`}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#1C1A18] shrink-0">
                    {item.isSwatch
                      ? "Bundled"
                      : fmt(
                          Math.round(
                            ((item.pricePerMeterPaise * item.lengthDm) / 10) *
                              (item.isRemnant && item.remnantDiscountPct
                                ? (100 - item.remnantDiscountPct) / 100
                                : 1)
                          )
                        )}
                  </span>
                </li>
              ))}
            </ul>

            {/* Swatch Credit Wallet / Voucher Redemption */}
            <div className="border-t border-b border-[#CBC4B5] py-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[#544E46]">
                  Swatch Fee Credit (&ge; 2.0m Cut)
                </span>
                <span className="font-mono text-[11px] text-[#4A5240]">
                  {quote.qualifiesForSwatchCredit
                    ? "Eligible"
                    : `Add ${formatLengthFromDm(quote.remainingDmForSwatchCredit, lengthUnit)} to unlock`}
                </span>
              </div>

              {walletBalancePaise > 0 && (
                <label className="flex items-center justify-between text-xs bg-[#D9D2C4] p-2.5 border border-[#5C4D3E]/30 cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={useWalletCredit}
                      disabled={!quote.qualifiesForSwatchCredit}
                      onChange={(e) => setUseWalletCredit(e.target.checked)}
                      className="accent-[#5C4D3E]"
                    />
                    Apply Account Swatch Wallet
                  </span>
                  <span className="font-mono tabular-nums font-medium">
                    {fmt(walletBalancePaise)}
                  </span>
                </label>
              )}

              <div>
                <label
                  htmlFor="swatch-voucher"
                  className="sr-only"
                >
                  Guest Swatch Credit Voucher Code
                </label>
                <input
                  id="swatch-voucher"
                  type="text"
                  disabled={quote.totalCutDm < SWATCH_MIN_ELIGIBLE_CUT_DM}
                  value={swatchVoucherCode}
                  onChange={(e) =>
                    setSwatchVoucherCode(e.target.value.toUpperCase())
                  }
                  placeholder={
                    quote.qualifiesForSwatchCredit
                      ? "Have a guest swatch voucher? (e.g. SW-8F2A...)"
                      : "Swatch voucher unlocks at 2.0m+ cut fabric"
                  }
                  className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#7A7165] text-xs font-mono disabled:bg-[#DDD8CD] disabled:text-[#59534B]"
                />
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="space-y-2 text-xs font-mono tabular-nums">
              <div className="flex justify-between text-[#544E46]">
                <span>Gross Goods Value</span>
                <span>{fmt(quote.grossSubtotalPaise)}</span>
              </div>

              {quote.tradeDiscountPaise > 0 && (
                <div className="flex justify-between text-[#4A5240] font-medium">
                  <span>10m+ Retail Volume Tier (15% Off)</span>
                  <span>-{fmt(quote.tradeDiscountPaise)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#544E46]">
                <span>
                  {countryCode === "IN"
                    ? "Insured Express Shipping"
                    : "DHL Express International"}
                </span>
                <span>
                  {quote.shippingPaise === 0 ? "FREE" : fmt(quote.shippingPaise)}
                </span>
              </div>

              {quote.supplyClassification === "INTRA_STATE_DELHI" && (
                <>
                  <div className="flex justify-between text-[#544E46]">
                    <span>CGST (2.5% — Delhi State 07)</span>
                    <span>{fmt(quote.cgstPaise)}</span>
                  </div>
                  <div className="flex justify-between text-[#544E46]">
                    <span>SGST (2.5% — Delhi State 07)</span>
                    <span>{fmt(quote.sgstPaise)}</span>
                  </div>
                </>
              )}

              {quote.supplyClassification === "INTER_STATE_INDIA" && (
                <div className="flex justify-between text-[#544E46]">
                  <span>IGST (5.0% — Uniform Textile GST 2.0)</span>
                  <span>{fmt(quote.igstPaise)}</span>
                </div>
              )}

              {quote.supplyClassification === "EXPORT_LUT_ZERO_RATED" && (
                <div className="flex justify-between text-[#4A5240]">
                  <span>Export Under Form RFD-11 LUT (IGST 0%)</span>
                  <span>{fmt(0)}</span>
                </div>
              )}

              {quote.appliedSwatchCreditPaise > 0 && (
                <div className="flex justify-between text-[#4A5240] font-medium">
                  <span>100% Swatch Fee Credit Applied</span>
                  <span>-{fmt(quote.appliedSwatchCreditPaise)}</span>
                </div>
              )}

              <div className="border-t border-[#CBC4B5] pt-3 mt-2 flex justify-between items-baseline text-base text-[#1C1A18] font-semibold">
                <span className="font-serif">Net Payable</span>
                <span>{fmt(quote.netPayablePaise)}</span>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 bg-[#8C332B]/10 border border-[#8C332B] text-xs text-[#8C332B]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || Boolean(customs.blockedForDirectRetail)}
              className="w-full min-h-[50px] px-6 py-3.5 bg-[#5C4D3E] text-[#E6E2D8] font-mono text-xs uppercase tracking-widest hover:bg-[#1C1A18] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              {isSubmitting
                ? "Reserving Single Bolt..."
                : `Reserve Bolt & Pay ${fmt(quote.netPayablePaise)}`}
            </button>

            <div className="space-y-2 text-[11px] text-[#59534B] leading-relaxed">
              <p className="flex items-center gap-1.5 font-mono text-[#4A5240]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                Zero-Fee Hold Guarantee: Funds are captured only after your single
                unbroken bolt &amp; dye lot are locked.
              </p>
              <p>
                Backed by Mithila Enterprises (Est. 1984, Okhla &amp; Gandhi
                Nagar, New Delhi • GSTIN 07AGUPM2548P1ZH). Need 20m+ wholesale
                rolls?{" "}
                <a
                  href="https://mithilaenterprises.co.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#1C1A18]"
                >
                  Visit mithilaenterprises.co.in
                </a>
                .
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
