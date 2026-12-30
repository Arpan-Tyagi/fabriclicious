import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Carrier Tracking & NDR Webhook (/api/webhooks/carrier-updates)
 * Intentionally avoids Shiprocket's blocked URL substrings ('shiprocket', 'kartrocket', 'sr', 'kr').
 */
export async function POST(req: NextRequest) {
  const expectedKey = process.env.CARRIER_WEBHOOK_API_KEY || "";
  if (!expectedKey) {
    return NextResponse.json(
      { error: "CARRIER_WEBHOOK_API_KEY not configured (fail-closed)" },
      { status: 503 }
    );
  }
  const providedKey = req.headers.get("x-api-key") || "";
  const a = Buffer.from(expectedKey, "utf8");
  const b = Buffer.from(providedKey, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const awb = String(body.awb || body.awb_code || "");
  const currentStatus = String(
    body.current_status || body.shipment_status || "IN_TRANSIT"
  );
  const orderNumber = String(body.order_id || "");

  if (!awb && !orderNumber) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const admin = createAdminClient();
  const query = admin.from("orders").select("id, order_number, customer_phone");
  const { data: order } = awb
    ? await query.eq("awb_code", awb).maybeSingle()
    : await query.eq("order_number", orderNumber).maybeSingle();

  if (order) {
    const isDelivered = /delivered/i.test(currentStatus);
    const isNdr = /ndr|undelivered|delivery.?failed|rto/i.test(currentStatus);

    await admin
      .from("orders")
      .update({
        tracking_status: currentStatus,
        ...(awb ? { awb_code: awb } : {}),
        ...(isDelivered ? { status: "delivered" } : {}),
      })
      .eq("id", order.id);

    if (isNdr && order.customer_phone) {
      await admin.from("notification_deliveries").upsert(
        {
          business_key: `ndr-alert/${order.id}/${awb || "no-awb"}`,
          order_id: order.id,
          channel: "whatsapp_utility",
          recipient: String(order.customer_phone),
          template_name: "fabriclicious_ndr_action",
          payload: {
            text: `Delivery attempt notification for Fabriclicious order ${String(order.order_number)} (AWB ${awb}). Reply to confirm your delivery instructions so your parcel does not return to Delhi.`,
            variables: [String(order.order_number), awb || "Pending"],
          },
        },
        { onConflict: "business_key" }
      );
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
