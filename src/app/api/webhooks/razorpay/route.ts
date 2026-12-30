import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import Razorpay from "razorpay";
import { env } from "@/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { drainPendingNotificationOutbox } from "@/lib/services/OmnichannelDispatcher";
import { getIndianFinancialYearShort } from "@/lib/services/gstInvoice";

function verifyTimingSafeHmac(
  rawBody: string,
  signatureHex: string,
  secret?: string
): boolean {
  if (!secret || !signatureHex || !/^[0-9a-fA-F]{64}$/.test(signatureHex)) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest();
  const provided = Buffer.from(signatureHex, "hex");
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(expected, provided);
}

function getRazorpayClient(): Razorpay {
  return new Razorpay({
    key_id: env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "dummy_key_id",
    key_secret: env.RAZORPAY_KEY_SECRET || "dummy_key_secret",
  });
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  const primarySecret =
    env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET;
  const previousSecret =
    env.RAZORPAY_WEBHOOK_SECRET_PREVIOUS ||
    process.env.RAZORPAY_WEBHOOK_SECRET_PREVIOUS;

  if (!primarySecret) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET not configured" },
      { status: 503 }
    );
  }

  const validPrimary = verifyTimingSafeHmac(rawBody, signature, primarySecret);
  const validPrevious = previousSecret
    ? verifyTimingSafeHmac(rawBody, signature, previousSecret)
    : false;

  if (!validPrimary && !validPrevious) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const eventType = String(payload.event || "unknown");
  const eventId =
    req.headers.get("x-razorpay-event-id") ||
    `${eventType}:${crypto.createHash("sha256").update(rawBody).digest("hex").slice(0, 24)}`;

  const admin = createAdminClient();

  // Atomic idempotency check via composite PK (provider, event_id)
  const { data: existing } = await admin
    .from("webhook_events")
    .select("event_id")
    .eq("provider", "razorpay")
    .eq("event_id", eventId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { received: true, duplicate: true },
      { status: 200 }
    );
  }

  const { error: insertEventErr } = await admin.from("webhook_events").insert({
    provider: "razorpay",
    event_id: eventId.slice(0, 200),
    event_type: eventType.slice(0, 100),
    payload,
  });

  if (insertEventErr) {
    // Concurrent duplicate delivery hit PK constraint -> safe HTTP 200
    if (insertEventErr.code === "23505") {
      return NextResponse.json(
        { received: true, duplicate: true },
        { status: 200 }
      );
    }
    return NextResponse.json({ error: "Event persistence failed" }, { status: 500 });
  }

  const payloadObj = (payload.payload || {}) as Record<string, unknown>;
  const paymentEntity = (
    (payloadObj.payment as { entity?: Record<string, unknown> } | undefined)
      ?.entity || {}
  );
  const orderEntity = (
    (payloadObj.order as { entity?: Record<string, unknown> } | undefined)
      ?.entity || {}
  );
  const refundEntity = (
    (payloadObj.refund as { entity?: Record<string, unknown> } | undefined)
      ?.entity || {}
  );

  const notes = (paymentEntity.notes || orderEntity.notes || {}) as Record<
    string,
    string | undefined
  >;
  const internalOrderId = notes.internal_order_id || notes.orderId;
  const rzpOrderId = String(
    paymentEntity.order_id || orderEntity.id || ""
  );

  let orderRecord: Record<string, unknown> | null = null;
  if (internalOrderId) {
    const { data } = await admin
      .from("orders")
      .select("*")
      .eq("id", internalOrderId)
      .maybeSingle();
    orderRecord = data as Record<string, unknown> | null;
  } else if (rzpOrderId) {
    const { data } = await admin
      .from("orders")
      .select("*")
      .eq("razorpay_order_id", rzpOrderId)
      .maybeSingle();
    orderRecord = data as Record<string, unknown> | null;
  }

  // Stray/sandbox event for an unrecognized external order -> return HTTP 200 so Razorpay never auto-disables webhook!
  if (!orderRecord) {
    return NextResponse.json(
      { received: true, ignored: "unrecognized_order" },
      { status: 200 }
    );
  }

  if (
    rzpOrderId &&
    orderRecord.razorpay_order_id &&
    String(orderRecord.razorpay_order_id) !== rzpOrderId
  ) {
    await admin
      .from("webhook_events")
      .update({
        processed_at: new Date().toISOString(),
        outcome: "razorpay_order_id_binding_mismatch_blocked",
      })
      .eq("provider", "razorpay")
      .eq("event_id", eventId);
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const orderId = String(orderRecord.id);

  if (
    eventType === "payment.authorized" ||
    eventType === "order.paid" ||
    eventType === "payment.captured"
  ) {
    const paymentId = String(paymentEntity.id || "");
    const paymentAmount = Number(paymentEntity.amount || 0);
    const paymentCurrency = String(paymentEntity.currency || "INR");
    const expectedMinor = Number(orderRecord.payable_minor_units || 0);
    const expectedCurrency = String(orderRecord.currency || "INR");

    if (
      expectedMinor > 0 &&
      (paymentAmount !== expectedMinor || paymentCurrency !== expectedCurrency)
    ) {
      await admin
        .from("webhook_events")
        .update({
          processed_at: new Date().toISOString(),
          outcome: "amount_or_currency_mismatch_blocked",
        })
        .eq("provider", "razorpay")
        .eq("event_id", eventId);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const { data: commitData, error: commitErr } = await admin.rpc(
      "commit_reserved_bolts",
      {
        p_order_id: orderId,
        p_razorpay_payment_id: paymentId,
        p_fy_code: getIndianFinancialYearShort(),
      }
    );

    if (commitErr) {
      const isBusinessDepletion =
        /LATE_AUTHORIZATION_|INSUFFICIENT_|ORDER_NOT_FOUND/.test(
          commitErr.message || ""
        );
      if (!isBusinessDepletion) {
        // Transient DB failure -> remove dedupe lock and return 500 so Razorpay retries cleanly!
        await admin
          .from("webhook_events")
          .delete()
          .eq("provider", "razorpay")
          .eq("event_id", eventId);
        return NextResponse.json(
          { error: "Transient commit error, retry scheduled" },
          { status: 500 }
        );
      }

      // If event was payment.authorized (Manual Capture), do NOT capture -> 0% MDR void!
      await admin.rpc("release_reserved_bolts", { p_order_id: orderId });

      // Fallback: only if payment was ALREADY force-captured (e.g. direct bank transfer), enqueue durable refund_job
      if (eventType === "payment.captured" || paymentEntity.status === "captured") {
        await admin
          .from("refund_jobs")
          .upsert(
            {
              idempotency_key: `refund:${paymentId}`,
              order_id: orderId,
              provider_payment_id: paymentId,
              amount_minor_units: paymentAmount,
              currency: paymentCurrency,
              reason: commitErr.message,
              status: "PENDING",
            },
            { onConflict: "idempotency_key" }
          );
      }

      return NextResponse.json(
        { received: true, voided_unallocated: true },
        { status: 200 }
      );
    }

    // Manual Capture step: if payment is strictly 'authorized', capture immediately now that bolt cut is committed!
    if (
      eventType === "payment.authorized" &&
      paymentEntity.status === "authorized" &&
      paymentId &&
      paymentAmount > 0
    ) {
      try {
        const rzp = getRazorpayClient();
        await rzp.payments.capture(paymentId, paymentAmount, paymentCurrency);
      } catch {
        // Reconciler will re-verify capture if transient gateway glitch occurs
      }
    }

    const affected = Array.isArray(commitData?.affected_product_ids)
      ? (commitData.affected_product_ids as string[])
      : [];
    for (const pid of affected) {
      revalidateTag(`fabric-${pid}`, { expire: 0 });
    }
    revalidateTag("catalog-availability", { expire: 0 });
    revalidateTag("remnants", { expire: 0 });

    await Promise.race([
      drainPendingNotificationOutbox(3),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]).catch(() => {});
  } else if (eventType === "payment.failed") {
    await admin.rpc("release_reserved_bolts", { p_order_id: orderId });
  } else if (eventType === "refund.failed") {
    const paymentId = String(refundEntity.payment_id || "");
    const amount = Number(refundEntity.amount || 0);
    const currency = String(refundEntity.currency || "INR");
    if (paymentId && amount > 0) {
      const { data: job } = await admin
        .from("refund_jobs")
        .upsert(
          {
            idempotency_key: `refund:${paymentId}`,
            order_id: orderId,
            provider_payment_id: paymentId,
            amount_minor_units: amount,
            currency,
            reason: "razorpay_refund_failed_webhook",
            status: "ESCALATED_DLQ",
          },
          { onConflict: "idempotency_key" }
        )
        .select("id")
        .single();

      if (job?.id) {
        await admin.from("refund_dlq").upsert(
          {
            refund_job_id: job.id,
            order_id: orderId,
            provider_payment_id: paymentId,
            amount_minor_units: amount,
            currency,
            terminal_error: "Webhook reported refund.failed — requires T+5 manual Ops settlement",
          },
          { onConflict: "refund_job_id" }
        );
      }
    }
  }

  await admin
    .from("webhook_events")
    .update({ processed_at: new Date().toISOString(), outcome: "ok" })
    .eq("provider", "razorpay")
    .eq("event_id", eventId);

  return NextResponse.json({ received: true }, { status: 200 });
}
