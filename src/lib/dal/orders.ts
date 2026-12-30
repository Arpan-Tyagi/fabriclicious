import "server-only";
import crypto from "node:crypto";
import Razorpay from "razorpay";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { env } from "@/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOptionalSession, requireCustomer } from "@/lib/dal/auth";
import {
  calculateOrderQuote,
  DEFAULT_USD_INR_EFFECTIVE_RATE,
  type PricingLineInput,
  type SupportedCurrency,
} from "@/lib/domain/orderPricing";
import {
  calculateParcelVolumetricProfile,
  getCustomsRegimeDisclosure,
  type PackagingMode,
} from "@/lib/domain/textileLogistics";

export const CheckoutLineSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().optional(),
  boltId: z.string().uuid().optional(),
  lengthDm: z.number().int().min(1).max(199),
  isSwatch: z.boolean(),
  isRemnant: z.boolean().optional().default(false),
});

export const CreateCheckoutOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email().max(180),
  customerPhone: z.string().trim().min(7).max(22),
  addressLine1: z.string().trim().min(4).max(220),
  addressLine2: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().min(2).max(90),
  stateName: z.string().trim().min(2).max(90),
  stateCode: z.string().trim().min(2).max(4).default("07"),
  postalCode: z.string().trim().min(3).max(16),
  countryCode: z.string().trim().length(2).default("IN"),
  buyerGstin: z.string().trim().max(20).optional().default(""),
  packagingMode: z
    .enum(["standard_boxed_core", "couture_open_width_tube"])
    .default("standard_boxed_core"),
  currency: z.enum(["INR", "USD"]).default("INR"),
  useWalletSwatchCredit: z.boolean().default(true),
  swatchVoucherCode: z.string().trim().max(32).optional().default(""),
  customsAcknowledged: z.boolean().default(false),
  items: z.array(CheckoutLineSchema).min(1).max(30),
});

export type CreateCheckoutOrderInput = z.infer<typeof CreateCheckoutOrderSchema>;

function isRealRazorpayKeyConfigured(): boolean {
  const keyId = env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  const keySecret = env.RAZORPAY_KEY_SECRET || "";
  return (
    keyId.startsWith("rzp_") &&
    !keyId.includes("dummy") &&
    !keyId.includes("placeholder") &&
    keySecret.length >= 16 &&
    !keySecret.includes("dummy") &&
    !keySecret.includes("placeholder")
  );
}

function getRazorpayClient(): Razorpay {
  return new Razorpay({
    key_id: env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

async function mintServerFxQuote(
  currency: SupportedCurrency
): Promise<{ fxQuoteId: string | null; effectiveInrPerUsd: number }> {
  const admin = createAdminClient();
  const { data: rateRow } = await admin
    .from("fx_rates")
    .select("inr_per_unit, intl_checkout_buffer_bps")
    .eq("currency", "USD")
    .maybeSingle();

  const mid = rateRow ? Number(rateRow.inr_per_unit) : 86.5;
  const bps = rateRow ? Number(rateRow.intl_checkout_buffer_bps || 250) : 250;
  const effectiveInrPerUsd = Number((mid * (1 + bps / 10000)).toFixed(4)) || DEFAULT_USD_INR_EFFECTIVE_RATE;

  if (currency === "INR") {
    return { fxQuoteId: null, effectiveInrPerUsd };
  }

  const expiresAt = new Date(Date.now() + 15 * 60_000).toISOString();
  const { data: quoteRow } = await admin
    .from("fx_quotes")
    .insert({
      target_currency: currency,
      effective_inr_per_unit: effectiveInrPerUsd,
      expires_at: expiresAt,
    })
    .select("id")
    .single();

  return {
    fxQuoteId: quoteRow?.id || null,
    effectiveInrPerUsd,
  };
}

export async function createCheckoutReservationAndOrder(
  rawInput: CreateCheckoutOrderInput
) {
  const input = CreateCheckoutOrderSchema.parse(rawInput);
  const session = await getOptionalSession();
  const admin = createAdminClient();

  const countryCode = input.countryCode.toUpperCase();
  if (countryCode === "IN" && !/^[1-9][0-9]{5}$/.test(input.postalCode)) {
    throw new Error("Please enter a valid 6-digit Indian PIN code.");
  }

  // 1. Authoritative server-side lookup of product prices, widths, GSM, HSN, and remnant bolts
  const productIds = Array.from(new Set(input.items.map((i) => i.productId)));
  const { data: dbProducts, error: prodErr } = await admin
    .from("products")
    .select("*, product_variants(*), fabric_bolts(*)")
    .in("id", productIds)
    .eq("status", "active");

  if (prodErr || !dbProducts || dbProducts.length === 0) {
    throw new Error("One or more fabrics in your bag are no longer active.");
  }

  const prodMap = new Map<string, Record<string, unknown>>(
    (dbProducts as Array<Record<string, unknown>>).map((p) => [String(p.id), p])
  );

  const pricingLines: PricingLineInput[] = [];
  const logisticsLines: Array<{
    gsm: number;
    widthCm: number;
    lengthDm: number;
    isSwatch: boolean;
  }> = [];

  for (let idx = 0; idx < input.items.length; idx++) {
    const reqItem = input.items[idx];
    const prod = prodMap.get(reqItem.productId);
    if (!prod) {
      throw new Error("Requested fabric SKU was not found.");
    }
    const variants = Array.isArray(prod.product_variants)
      ? (prod.product_variants as Array<Record<string, unknown>>)
      : [];
    const firstVar = variants[0] || {};
    const pricePerMeterPaise = prod.price_paise
      ? Number(prod.price_paise)
      : Math.round(Number(firstVar.price || 850) * 100);

    let remnantDiscountPct = 0;
    let lengthDm = reqItem.isSwatch ? 1 : reqItem.lengthDm;

    if (reqItem.isRemnant) {
      const bolts = Array.isArray(prod.fabric_bolts)
        ? (prod.fabric_bolts as Array<Record<string, unknown>>)
        : [];
      const targetBolt = bolts.find((b) => String(b.id) === reqItem.boltId);
      if (
        !targetBolt ||
        targetBolt.channel_pool !== "B2C_REMNANT" ||
        targetBolt.status !== "REMNANT_LISTED"
      ) {
        throw new Error(
          `Remnant piece for ${String(prod.title)} is no longer available.`
        );
      }
      lengthDm = Number(targetBolt.remaining_dm);
      remnantDiscountPct = Number(targetBolt.remnant_discount_pct || 25);
    }

    pricingLines.push({
      id: `${reqItem.productId}-${idx}`,
      productId: reqItem.productId,
      title: String(prod.title),
      pricePerMeterPaise,
      lengthDm,
      isSwatch: reqItem.isSwatch,
      isRemnant: Boolean(reqItem.isRemnant),
      remnantDiscountPct,
      hsnCode: String(prod.hsn_code || "52081200"),
    });

    logisticsLines.push({
      gsm: Number(prod.gsm || 180),
      widthCm: Number(prod.total_width_cm || 148),
      lengthDm,
      isSwatch: reqItem.isSwatch,
    });
  }

  // 2. Lookup available Swatch Credit (Voucher or Signed-In Wallet)
  let availableSwatchCreditPaise = 0;
  const cleanVoucher = input.swatchVoucherCode.trim().toUpperCase();
  if (cleanVoucher) {
    const { data: voucher } = await admin
      .from("swatch_credit_vouchers")
      .select("amount_paise, customer_email, status, expires_at")
      .eq("code", cleanVoucher)
      .maybeSingle();

    if (
      !voucher ||
      voucher.status !== "ACTIVE" ||
      new Date(voucher.expires_at).getTime() <= Date.now()
    ) {
      throw new Error("Swatch credit voucher is invalid, expired, or already redeemed.");
    }
    if (
      voucher.customer_email.toLowerCase() !==
      input.customerEmail.toLowerCase()
    ) {
      throw new Error(
        "Swatch voucher must be redeemed with the same email address used on the swatch order."
      );
    }
    availableSwatchCreditPaise = Number(voucher.amount_paise);
  } else if (session && input.useWalletSwatchCredit) {
    const { data: wallet } = await admin
      .from("swatch_credit_wallets")
      .select("balance_paise")
      .eq("user_id", session.id)
      .maybeSingle();
    availableSwatchCreditPaise = Number(wallet?.balance_paise || 0);
  }

  // 3. Mint FX Quote + Compute Authoritative Order Quote & Volumetric Parcel Profile
  const { fxQuoteId, effectiveInrPerUsd } = await mintServerFxQuote(
    input.currency
  );

  const quote = calculateOrderQuote({
    items: pricingLines,
    destinationCountry: countryCode,
    destinationStateCode: input.stateCode,
    packagingMode: input.packagingMode as PackagingMode,
    availableSwatchCreditPaise,
    currency: input.currency,
    effectiveInrPerUsd,
  });

  const customs = getCustomsRegimeDisclosure({
    countryCode,
    goodsSubtotalPaise: quote.taxableGoodsPaise,
    buyerTaxId: input.buyerGstin,
  });

  if (customs.blockedForDirectRetail) {
    throw new Error(customs.blockReason);
  }
  if (customs.requiresBuyerAck && !input.customsAcknowledged) {
    throw new Error(
      "Please acknowledge the international customs & import VAT disclosure before continuing."
    );
  }

  const parcel = calculateParcelVolumetricProfile(
    logisticsLines,
    input.packagingMode as PackagingMode
  );

  // 4. Create pending order record
  const orderNumber = `FAB-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  const shippingAddressJson = {
    fullName: input.customerName,
    email: input.customerEmail,
    phone: input.customerPhone,
    line1: input.addressLine1,
    line2: input.addressLine2 || "",
    city: input.city,
    state: input.stateName,
    stateCode: input.stateCode,
     ...(countryCode === "IN"
      ? { pinCode: input.postalCode }
      : { postalCode: input.postalCode }),
    country: countryCode,
  };

  const { data: createdOrder, error: orderInsertErr } = await admin
    .from("orders")
    .insert({
      user_id: session?.id || null,
      order_number: orderNumber,
      status: "pending",
      customer_name: input.customerName,
      customer_email: input.customerEmail,
      customer_phone: input.customerPhone,
      buyer_gstin: input.buyerGstin || null,
      destination_country: countryCode,
      destination_state_code: input.stateCode,
      currency: input.currency,
      fx_quote_id: fxQuoteId,
      subtotal: Number((quote.grossSubtotalPaise / 100).toFixed(2)),
      discount_applied: Number(
        ((quote.tradeDiscountPaise + quote.appliedSwatchCreditPaise) / 100).toFixed(2)
      ),
      shipping_amount: Number((quote.shippingPaise / 100).toFixed(2)),
      tax_amount: Number((quote.totalTaxPaise / 100).toFixed(2)),
      total_amount: Number((quote.netPayablePaise / 100).toFixed(2)),
      subtotal_paise: quote.grossSubtotalPaise,
      trade_discount_paise: quote.tradeDiscountPaise,
      swatch_credit_paise: quote.appliedSwatchCreditPaise,
      shipping_paise: quote.shippingPaise,
      cgst_paise: quote.cgstPaise,
      sgst_paise: quote.sgstPaise,
      igst_paise: quote.igstPaise,
      payable_minor_units: quote.payableMinorUnits,
      is_export_lut: quote.isExportLut,
      packaging_mode: input.packagingMode,
      billable_weight_grams: parcel.billableGrams,
      shipping_address: shippingAddressJson,
      is_paid: false,
    })
    .select("id, order_number")
    .single();

  if (orderInsertErr || !createdOrder) {
    throw new Error(
      `Unable to initialize order: ${orderInsertErr?.message || "Unknown database error"}`
    );
  }

  // Insert order_items
  const orderItemsRows = input.items.map((reqItem, idx) => {
    const priced = quote.lines.find(
      (l) => l.id === `${reqItem.productId}-${idx}`
    )!;
    const prod = prodMap.get(reqItem.productId)!;
    const variants = Array.isArray(prod.product_variants)
      ? (prod.product_variants as Array<Record<string, unknown>>)
      : [];
    const firstVar = variants[0];

    return {
      order_id: createdOrder.id,
      product_id: reqItem.productId,
      variant_id: firstVar ? String(firstVar.id) : null,
      bolt_id: reqItem.boltId || null,
      quantity: reqItem.isSwatch ? 1 : priced.lengthDm,
      length_dm: priced.lengthDm,
      is_swatch: reqItem.isSwatch,
      is_remnant: Boolean(reqItem.isRemnant),
      unit_price: Number((priced.taxablePaise / 100).toFixed(2)),
      unit_price_paise: priced.taxablePaise,
      line_total_paise: priced.taxablePaise,
      title_snapshot: priced.title,
      hsn_code: priced.hsnCode,
      status: "pending",
    };
  });

  const { error: itemsErr } = await admin
    .from("order_items")
    .insert(orderItemsRows);
  if (itemsErr) {
    await admin.from("orders").delete().eq("id", createdOrder.id);
    throw new Error(`Unable to record line items: ${itemsErr.message}`);
  }

  // 5. Acquire 15-Minute EPQ-Safe Soft-Hold Reservations & Swatch Credit Lock
  const cutReservationItems = input.items
    .filter((i) => !i.isSwatch)
    .map((i) => ({
      product_id: i.productId,
      bolt_id: i.boltId || "",
      length_dm: i.lengthDm,
      is_remnant: Boolean(i.isRemnant),
    }));

  let reservedBolts: Array<{
    product_id: string;
    bolt_id: string;
    roll_code: string;
    dye_lot: string;
    length_dm: number;
  }> = [];

  if (cutReservationItems.length > 0 || quote.appliedSwatchCreditPaise > 0) {
    const { data: resData, error: resErr } = await admin.rpc(
      "reserve_b2c_cart_bolts",
      {
        p_order_id: createdOrder.id,
        p_user_id: session?.id || null,
        p_items: cutReservationItems,
        p_swatch_credit_paise: quote.appliedSwatchCreditPaise,
        p_voucher_code: cleanVoucher || null,
        p_customer_email: input.customerEmail,
        p_ttl_minutes: 15,
      }
    );

    if (resErr) {
      await admin.from("orders").delete().eq("id", createdOrder.id);
      if (resErr.message.includes("INSUFFICIENT_CONTINUOUS_BOLT")) {
        throw new Error(
          "One of your requested cuts exceeds the longest single unbroken bolt currently on our cutting table. Reduce the cut length or check live bolt availability."
        );
      }
      throw new Error(resErr.message);
    }
    reservedBolts = (resData || []) as typeof reservedBolts;
  }

  // 6. Create Razorpay Order with Manual Capture (payment_capture: false -> Authorize -> Allocate -> Capture!)
  let razorpayOrderId = `order_sim_${createdOrder.id.replace(/-/g, "").slice(0, 14)}`;
  let isSimulatedGateway = true;

  if (quote.payableMinorUnits > 0) {
    if (isRealRazorpayKeyConfigured()) {
      const rzp = getRazorpayClient();
      const rzpOrder = await rzp.orders.create({
        amount: quote.payableMinorUnits,
        currency: input.currency,
        receipt: createdOrder.order_number,
        payment_capture: false, // Manual capture prevents 2.36%-5.54% MDR loss on expired holds!
        notes: {
          internal_order_id: createdOrder.id,
          order_number: createdOrder.order_number,
          fx_quote_id: fxQuoteId || "INR_CANONICAL",
        },
      });
      razorpayOrderId = rzpOrder.id;
      isSimulatedGateway = false;
    } else if (process.env.NODE_ENV === "production") {
      await admin.rpc("release_reserved_bolts", { p_order_id: createdOrder.id });
      await admin.from("orders").delete().eq("id", createdOrder.id);
      throw new Error(
        "Live payment gateway credentials are required in production. Please contact our Okhla cutting desk on WhatsApp (+91 98185 55220)."
      );
    }
  }

  await admin
    .from("orders")
    .update({ razorpay_order_id: razorpayOrderId })
    .eq("id", createdOrder.id);

  return {
    orderId: createdOrder.id,
    orderNumber: createdOrder.order_number,
    razorpayOrderId,
    razorpayKeyId: env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    isSimulatedGateway,
    amountMinorUnits: quote.payableMinorUnits,
    currency: input.currency,
    quote,
    parcel,
    customs,
    reservedBolts,
    softHoldExpiresAtIso: new Date(Date.now() + 15 * 60_000).toISOString(),
  };
}

export async function authorizeCommitAndCaptureOrder(params: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const admin = createAdminClient();
  const { data: order, error: ordErr } = await admin
    .from("orders")
    .select("*")
    .eq("id", params.orderId)
    .single();

  if (ordErr || !order) {
    throw new Error("Order record not found.");
  }

  const storedRzpOrderId = String(order.razorpay_order_id || "");
  if (!storedRzpOrderId || params.razorpayOrderId !== storedRzpOrderId) {
    throw new Error("Payment order binding mismatch.");
  }

  const isSimulated = storedRzpOrderId.startsWith("order_sim_");
  if (
    isSimulated &&
    process.env.NODE_ENV === "production" &&
    Number(order.payable_minor_units || 0) > 0
  ) {
    throw new Error("Simulated payments are disabled in production.");
  }

  let preVerifiedPaymentStatus: string | null = null;
  if (!isSimulated) {
    const expected = crypto
      .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
      .update(`${storedRzpOrderId}|${params.razorpayPaymentId}`, "utf8")
      .digest();
    const provided = Buffer.from(params.razorpaySignature || "", "hex");
    if (
      expected.length !== provided.length ||
      !crypto.timingSafeEqual(expected, provided)
    ) {
      throw new Error("Payment cryptographic signature verification failed.");
    }

    const rzp = getRazorpayClient();
    const payment = await rzp.payments.fetch(params.razorpayPaymentId);
    if (
      String(payment.order_id || "") !== storedRzpOrderId ||
      Number(payment.amount || 0) !== Number(order.payable_minor_units || 0) ||
      String(payment.currency || "") !== String(order.currency || "INR") ||
      (payment.status !== "authorized" && payment.status !== "captured")
    ) {
      throw new Error("Gateway payment amount, currency, or order binding verification failed.");
    }
    preVerifiedPaymentStatus = payment.status;
  }

  const now = new Date();
  const fyStart = now.getUTCMonth() >= 3 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  const dynamicFyCode = `${String(fyStart % 100).padStart(2, "0")}-${String((fyStart + 1) % 100).padStart(2, "0")}`;

  // Commit held bolts atomically BEFORE capturing funds!
  const { data: commitResult, error: commitErr } = await admin.rpc(
    "commit_reserved_bolts",
    {
      p_order_id: params.orderId,
      p_razorpay_payment_id: params.razorpayPaymentId,
      p_fy_code: dynamicFyCode,
    }
  );

  if (commitErr) {
    // Do NOT capture payment -> network authorization voids automatically at 0% MDR loss!
    await admin.rpc("release_reserved_bolts", { p_order_id: params.orderId });
    throw new Error(
      "Your 15-minute bolt hold expired before payment completed and that roll was claimed. Your payment authorization was NOT captured and will void automatically with zero fee."
    );
  }

  // Now capture the exact authorized amount on Razorpay
  if (
    !isSimulated &&
    Number(order.payable_minor_units || 0) > 0 &&
    preVerifiedPaymentStatus !== "captured"
  ) {
    try {
      const rzp = getRazorpayClient();
      await rzp.payments.capture(
        params.razorpayPaymentId,
        Number(order.payable_minor_units),
        String(order.currency || "INR")
      );
    } catch (capErr) {
      const rzp = getRazorpayClient();
      const payment = await rzp.payments.fetch(params.razorpayPaymentId);
      if (
        payment.status !== "captured" ||
        String(payment.order_id || "") !== storedRzpOrderId
      ) {
        throw capErr;
      }
    }
  }

  // Bust Next.js 16 stock caches immediately so no subsequent buyer sees stale bolt stock
  const affectedIds = Array.isArray(commitResult?.affected_product_ids)
    ? (commitResult.affected_product_ids as string[])
    : [];
  for (const pid of affectedIds) {
    revalidateTag(`fabric-${pid}`, { expire: 0 });
  }
  revalidateTag("catalog-availability", { expire: 0 });
  revalidateTag("remnants", { expire: 0 });

  return {
    orderId: params.orderId,
    orderNumber: String(order.order_number || commitResult?.invoice_number),
    invoiceNumber: String(commitResult?.invoice_number || ""),
    swatchVoucherCode: commitResult?.swatch_voucher_code
      ? String(commitResult.swatch_voucher_code)
      : null,
  };
}

export async function getCustomerAccountDashboard() {
  const session = await requireCustomer();
  const admin = createAdminClient();

  const [
    { data: orders },
    { data: wallet },
    { data: ledger },
    { data: vouchers },
  ] = await Promise.all([
    admin
      .from("orders")
      .select("*, order_items(*), cut_slips(*)")
      .eq("user_id", session.id)
      .order("created_at", { ascending: false }),
    admin
      .from("swatch_credit_wallets")
      .select("*")
      .eq("user_id", session.id)
      .maybeSingle(),
    admin
      .from("swatch_credit_ledger")
      .select("*")
      .eq("user_id", session.id)
      .order("created_at", { ascending: false })
      .limit(20),
    session.email
      ? admin
          .from("swatch_credit_vouchers")
          .select("*")
          .eq("customer_email", session.email.toLowerCase())
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  return {
    session,
    orders: orders || [],
    wallet: wallet || { balance_paise: 0, held_paise: 0 },
    ledger: ledger || [],
    vouchers: vouchers || [],
  };
}

export async function cancelCustomerOrderBeforeCut(orderId: string) {
  const session = await requireCustomer();
  const admin = createAdminClient();

  const { data, error } = await admin.rpc("cancel_order_before_cut", {
    p_order_id: orderId,
    p_actor_user_id: session.id,
    p_is_admin: session.role === "admin",
  });

  if (error) {
    if (error.message.includes("CUT_BOUNDARY_CROSSED")) {
      throw new Error(
        "This order has already entered physical cutting on our Okhla table and can no longer be self-cancelled."
      );
    }
    throw new Error(error.message);
  }

  const affected = Array.isArray(data?.affected_product_ids)
    ? (data.affected_product_ids as string[])
    : [];
  for (const pid of affected) {
    revalidateTag(`fabric-${pid}`, { expire: 0 });
  }
  revalidateTag("catalog-availability", { expire: 0 });
  revalidateTag("remnants", { expire: 0 });

  return data;
}
