import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import Razorpay from "razorpay";
import { env } from "@/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { drainPendingNotificationOutbox } from "@/lib/services/OmnichannelDispatcher";
import { getIndianFinancialYearShort } from "@/lib/services/gstInvoice";

const RETRY_DELAYS_SEC = [5, 30, 120, 300, 1800]; // 5s -> 30s -> 2m -> 5m -> 30m -> refund_dlq

export async function POST(req: NextRequest) {
  const cronSecret =
    process.env.CRON_SECRET || process.env.CARRIER_WEBHOOK_API_KEY || "";
  if (!cronSecret) {
    return NextResponse.json(
      { error: "Reconcile secret not configured (fail-closed)" },
      { status: 503 }
    );
  }
  const providedKey = req.headers.get("x-api-key") || "";
  const a = Buffer.from(cronSecret, "utf8");
  const b = Buffer.from(providedKey, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  // 1. Expire stale >15-min HELD inventory reservations
  await admin
    .from("inventory_reservations")
    .update({ status: "EXPIRED" })
    .eq("status", "HELD")
    .lte("expires_at", new Date().toISOString());

  // 2. Reconcile stale pending orders (>15 min) against Razorpay Payments API
  const cutoffIso = new Date(Date.now() - 15 * 60_000).toISOString();
  const { data: staleOrders } = await admin
    .from("orders")
    .select("id, razorpay_order_id, payable_minor_units, currency")
    .eq("is_paid", false)
    .eq("status", "pending")
    .not("razorpay_order_id", "is", null)
    .lte("created_at", cutoffIso)
    .limit(15);

  let reconciled = 0;
  const rzp = new Razorpay({
    key_id: env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "dummy",
    key_secret: env.RAZORPAY_KEY_SECRET || "dummy",
  });

  if (
    staleOrders &&
    staleOrders.length > 0 &&
    (env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "").startsWith("rzp_")
  ) {
    for (const ord of staleOrders) {
      const rzpOrdId = String(ord.razorpay_order_id || "");
      if (!rzpOrdId || rzpOrdId.startsWith("order_sim_")) continue;
      try {
        const paymentsResp = (await rzp.orders.fetchPayments(rzpOrdId)) as {
          items?: Array<{ id: string; status: string; amount: number; currency: string }>;
        };
        const paidOrAuth = paymentsResp.items?.find(
          (p) =>
            (p.status === "authorized" || p.status === "captured") &&
            Number(p.amount) === Number(ord.payable_minor_units || p.amount) &&
            String(p.currency) === String(ord.currency || p.currency)
        );
        if (paidOrAuth) {
          const { error: commitErr } = await admin.rpc("commit_reserved_bolts", {
            p_order_id: ord.id,
            p_razorpay_payment_id: paidOrAuth.id,
            p_fy_code: getIndianFinancialYearShort(),
          });
          if (!commitErr) {
            if (paidOrAuth.status === "authorized") {
              await rzp.payments.capture(
                paidOrAuth.id,
                paidOrAuth.amount,
                paidOrAuth.currency
              );
            }
            revalidateTag("catalog-availability", { expire: 0 });
            revalidateTag("remnants", { expire: 0 });
            reconciled++;
          } else {
            await admin.rpc("release_reserved_bolts", { p_order_id: ord.id });
          }
        } else {
          await admin.rpc("release_reserved_bolts", { p_order_id: ord.id });
        }
      } catch {
        // Leave for next cycle
      }
    }
  }

  // 3. Process pending refund_jobs & escalate exhausted jobs to refund_dlq (RBI T+5 SLA)
  const { data: refundJobs } = await admin
    .from("refund_jobs")
    .select("*")
    .eq("status", "PENDING")
    .lte("next_attempt_at", new Date().toISOString())
    .limit(10);

  let refundsProcessed = 0;
  if (refundJobs && refundJobs.length > 0) {
    for (const job of refundJobs) {
      try {
        await rzp.payments.refund(job.provider_payment_id, {
          amount: Number(job.amount_minor_units),
          speed: "optimum",
          notes: { idempotency_key: job.idempotency_key },
        });
        await admin
          .from("refund_jobs")
          .update({ status: "SUCCEEDED" })
          .eq("id", job.id);
        refundsProcessed++;
      } catch (err) {
        const nextAttempt = Number(job.attempts || 0) + 1;
        const errMsg = err instanceof Error ? err.message : "Refund API error";
        if (nextAttempt >= RETRY_DELAYS_SEC.length) {
          await admin
            .from("refund_jobs")
            .update({
              attempts: nextAttempt,
              status: "ESCALATED_DLQ",
              last_error: errMsg,
            })
            .eq("id", job.id);
          await admin.from("refund_dlq").upsert(
            {
              refund_job_id: job.id,
              order_id: job.order_id,
              provider_payment_id: job.provider_payment_id,
              amount_minor_units: job.amount_minor_units,
              currency: job.currency,
              terminal_error: errMsg,
            },
            { onConflict: "refund_job_id" }
          );
        } else {
          const delaySec = RETRY_DELAYS_SEC[nextAttempt - 1] || 300;
          await admin
            .from("refund_jobs")
            .update({
              attempts: nextAttempt,
              next_attempt_at: new Date(
                Date.now() + delaySec * 1000
              ).toISOString(),
              last_error: errMsg,
            })
            .eq("id", job.id);
        }
      }
    }
  }

  // 4. Drain notification_deliveries outbox
  const outbox = await drainPendingNotificationOutbox(15);

  return NextResponse.json({
    ok: true,
    reconciled,
    refundsProcessed,
    notificationsSent: outbox.processed,
  });
}
